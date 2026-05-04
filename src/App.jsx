import { useMemo, useState } from 'react'
import SHA256 from 'crypto-js/sha256'
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Coins,
  Hammer,
  Link2,
  Pickaxe,
  Plus,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import './App.css'

const MINING_REWARD = 25
const DIFFICULTY = 3

const starterWallets = [
  { id: 'AARAV-01', name: 'Aarav', accent: '#21a67a' },
  { id: 'MAYA-02', name: 'Maya', accent: '#4b7bec' },
  { id: 'ZARA-03', name: 'Zara', accent: '#f29f05' },
  { id: 'NODE-VAULT', name: 'Treasury', accent: '#d24d57' },
]

function calculateHash(block) {
  return SHA256(
    `${block.index}|${block.timestamp}|${block.previousHash}|${JSON.stringify(
      block.transactions,
    )}|${block.nonce}`,
  ).toString()
}

function createGenesisBlock() {
  const block = {
    index: 0,
    timestamp: '2026-05-04T00:00:00.000Z',
    previousHash: '0'.repeat(64),
    transactions: [
      { from: 'SYSTEM', to: 'AARAV-01', amount: 100, memo: 'Genesis grant' },
      { from: 'SYSTEM', to: 'MAYA-02', amount: 70, memo: 'Genesis grant' },
      { from: 'SYSTEM', to: 'ZARA-03', amount: 40, memo: 'Genesis grant' },
    ],
    nonce: 0,
  }
  block.hash = calculateHash(block)
  return block
}

function mineBlock({ index, previousHash, transactions }) {
  const block = {
    index,
    timestamp: new Date().toISOString(),
    previousHash,
    transactions,
    nonce: 0,
  }

  const target = '0'.repeat(DIFFICULTY)
  while (!block.hash?.startsWith(target)) {
    block.hash = calculateHash(block)
    block.nonce += 1
  }

  return { ...block, nonce: block.nonce - 1 }
}

function validateChain(chain) {
  for (let index = 1; index < chain.length; index += 1) {
    const block = chain[index]
    const previousBlock = chain[index - 1]

    if (block.hash !== calculateHash(block)) {
      return {
        ok: false,
        message: `Block #${block.index} data no longer matches its hash.`,
      }
    }

    if (block.previousHash !== previousBlock.hash) {
      return {
        ok: false,
        message: `Block #${block.index} is disconnected from block #${previousBlock.index}.`,
      }
    }
  }

  return { ok: true, message: 'Every block hash and previous-hash link is valid.' }
}

function getBalances(chain) {
  const balances = Object.fromEntries(starterWallets.map((wallet) => [wallet.id, 0]))

  chain.forEach((block) => {
    block.transactions.forEach((transaction) => {
      if (transaction.from !== 'SYSTEM') {
        balances[transaction.from] = (balances[transaction.from] || 0) - transaction.amount
      }
      balances[transaction.to] = (balances[transaction.to] || 0) + transaction.amount
    })
  })

  return balances
}

const initialChain = [createGenesisBlock()]

function App() {
  const [chain, setChain] = useState(initialChain)
  const [pendingTransactions, setPendingTransactions] = useState([
    {
      from: 'AARAV-01',
      to: 'MAYA-02',
      amount: 12,
      memo: 'Coffee beans',
    },
  ])
  const [miner, setMiner] = useState('ZARA-03')
  const [form, setForm] = useState({
    from: 'AARAV-01',
    to: 'MAYA-02',
    amount: 8,
    memo: 'Design work',
  })
  const [activity, setActivity] = useState('Genesis block created and network is online.')

  const validation = useMemo(() => validateChain(chain), [chain])
  const balances = useMemo(() => getBalances(chain), [chain])
  const latestBlock = chain.at(-1)
  const totalTransactions = chain.reduce((sum, block) => sum + block.transactions.length, 0)

  function addTransaction(event) {
    event.preventDefault()

    if (form.from === form.to) {
      setActivity('Choose two different wallets for a transaction.')
      return
    }

    if (Number(form.amount) <= 0) {
      setActivity('Transaction amount must be greater than zero.')
      return
    }

    if ((balances[form.from] || 0) < Number(form.amount)) {
      setActivity(`${form.from} does not have enough confirmed coins.`)
      return
    }

    setPendingTransactions((current) => [
      ...current,
      {
        from: form.from,
        to: form.to,
        amount: Number(form.amount),
        memo: form.memo || 'Transfer',
      },
    ])
    setActivity('Transaction added to the mempool. Mine a block to confirm it.')
  }

  function minePendingTransactions() {
    if (pendingTransactions.length === 0) {
      setActivity('No pending transactions to mine yet.')
      return
    }

    const reward = {
      from: 'SYSTEM',
      to: miner,
      amount: MINING_REWARD,
      memo: 'Mining reward',
    }
    const nextBlock = mineBlock({
      index: chain.length,
      previousHash: latestBlock.hash,
      transactions: [...pendingTransactions, reward],
    })

    setChain((current) => [...current, nextBlock])
    setPendingTransactions([])
    setActivity(
      `Block #${nextBlock.index} mined with nonce ${nextBlock.nonce.toLocaleString()} and ${MINING_REWARD} reward coins.`,
    )
  }

  function tamperWithChain() {
    if (chain.length < 2) {
      setActivity('Mine at least one block before testing tamper detection.')
      return
    }

    setChain((current) =>
      current.map((block) => {
        if (block.index !== 1) return block
        const [firstTransaction, ...rest] = block.transactions
        return {
          ...block,
          transactions: [
            {
              ...firstTransaction,
              amount: firstTransaction.amount + 99,
              memo: 'Tampered amount',
            },
            ...rest,
          ],
        }
      }),
    )
    setActivity('Block #1 was edited without re-mining. Validation should now fail.')
  }

  function resetDemo() {
    setChain(initialChain)
    setPendingTransactions([
      { from: 'AARAV-01', to: 'MAYA-02', amount: 12, memo: 'Coffee beans' },
    ])
    setActivity('Demo reset to a clean blockchain.')
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow">
            <Boxes size={18} />
            Proof-of-work ledger
          </div>
          <h1>BlockForge Ledger</h1>
          <p>
            Create wallet transactions, mine them into blocks, earn rewards, and
            validate the chain with real SHA-256 hashes.
          </p>
        </div>

        <div className="network-orbit" aria-label="Blockchain network diagram">
          <div className="node node-a">A</div>
          <div className="node node-b">M</div>
          <div className="node node-c">Z</div>
          <div className="ledger-core">
            <Link2 size={38} />
            <span>{latestBlock.hash.slice(0, 10)}</span>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Blockchain statistics">
        <Metric icon={Boxes} label="Blocks" value={chain.length} />
        <Metric icon={Coins} label="Confirmed transactions" value={totalTransactions} />
        <Metric icon={Pickaxe} label="Difficulty" value={`${DIFFICULTY} zeros`} />
        <Metric
          icon={validation.ok ? ShieldCheck : AlertTriangle}
          label="Chain status"
          value={validation.ok ? 'Valid' : 'Broken'}
          tone={validation.ok ? 'good' : 'bad'}
        />
      </section>

      <section className="workspace-grid">
        <div className="panel transaction-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">Mempool</span>
              <h2>Create transaction</h2>
            </div>
            <Plus size={22} />
          </div>

          <form onSubmit={addTransaction} className="transaction-form">
            <label>
              From wallet
              <select
                value={form.from}
                onChange={(event) => setForm({ ...form, from: event.target.value })}
              >
                {starterWallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} ({wallet.id})
                  </option>
                ))}
              </select>
            </label>

            <label>
              To wallet
              <select
                value={form.to}
                onChange={(event) => setForm({ ...form, to: event.target.value })}
              >
                {starterWallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} ({wallet.id})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Amount
              <input
                min="1"
                type="number"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
              />
            </label>

            <label>
              Memo
              <input
                maxLength="28"
                value={form.memo}
                onChange={(event) => setForm({ ...form, memo: event.target.value })}
              />
            </label>

            <button className="primary-button" type="submit">
              <Plus size={18} />
              Add to mempool
            </button>
          </form>
        </div>

        <div className="panel mining-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">Mining</span>
              <h2>Confirm pending work</h2>
            </div>
            <Hammer size={22} />
          </div>

          <label className="miner-select">
            Reward wallet
            <select value={miner} onChange={(event) => setMiner(event.target.value)}>
              {starterWallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {wallet.name} ({wallet.id})
                </option>
              ))}
            </select>
          </label>

          <div className="pending-list">
            {pendingTransactions.length === 0 ? (
              <p className="empty-state">No transactions waiting for the next block.</p>
            ) : (
              pendingTransactions.map((transaction, index) => (
                <TransactionRow key={`${transaction.memo}-${index}`} transaction={transaction} />
              ))
            )}
          </div>

          <div className="action-row">
            <button className="primary-button" type="button" onClick={minePendingTransactions}>
              <Pickaxe size={18} />
              Mine block
            </button>
            <button className="ghost-button" type="button" onClick={tamperWithChain}>
              <AlertTriangle size={18} />
              Tamper
            </button>
            <button className="icon-button" type="button" onClick={resetDemo} aria-label="Reset demo">
              <RotateCcw size={18} />
            </button>
          </div>

          <div className={`status-strip ${validation.ok ? 'valid' : 'invalid'}`}>
            {validation.ok ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{validation.message}</span>
          </div>
          <p className="activity-line">{activity}</p>
        </div>
      </section>

      <section className="wallet-band">
        <div className="section-title">
          <Wallet size={22} />
          <h2>Wallet balances</h2>
        </div>
        <div className="wallet-grid">
          {starterWallets.map((wallet) => (
            <div className="wallet-tile" key={wallet.id} style={{ '--accent': wallet.accent }}>
              <span>{wallet.name}</span>
              <strong>{balances[wallet.id] || 0}</strong>
              <small>{wallet.id}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="chain-band">
        <div className="section-title">
          <Link2 size={22} />
          <h2>Blockchain explorer</h2>
        </div>

        <div className="chain-list">
          {chain.map((block) => (
            <article className="block-card" key={block.index}>
              <div className="block-topline">
                <span>Block #{block.index}</span>
                <strong>{block.transactions.length} tx</strong>
              </div>
              <dl>
                <div>
                  <dt>Hash</dt>
                  <dd>{block.hash}</dd>
                </div>
                <div>
                  <dt>Previous</dt>
                  <dd>{block.previousHash}</dd>
                </div>
                <div>
                  <dt>Nonce</dt>
                  <dd>{block.nonce.toLocaleString()}</dd>
                </div>
              </dl>
              <div className="block-transactions">
                {block.transactions.map((transaction, index) => (
                  <TransactionRow
                    key={`${block.index}-${transaction.memo}-${index}`}
                    transaction={transaction}
                    compact
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="explain-band">
        <h2>What this project is doing</h2>
        <p>
          BlockForge Ledger is a local blockchain simulator. You create coin
          transfers between wallets, place them in a pending transaction pool,
          then mine them into a new block.
        </p>
        <p>
          It uses SHA-256 hashing, previous-hash links, proof-of-work mining,
          wallet balance calculation, mining rewards, and chain validation. If a
          mined block is edited, the saved hash no longer matches the block data,
          so the app marks the chain as broken.
        </p>
      </section>
    </main>
  )
}

function Metric({ icon: Icon, label, value, tone = 'neutral' }) {
  return (
    <div className={`metric ${tone}`}>
      <Icon size={22} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function TransactionRow({ transaction, compact = false }) {
  return (
    <div className={`transaction-row ${compact ? 'compact' : ''}`}>
      <div>
        <strong>
          {transaction.from} to {transaction.to}
        </strong>
        <span>{transaction.memo}</span>
      </div>
      <b>{transaction.amount}</b>
    </div>
  )
}

export default App
