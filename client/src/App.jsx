import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Wallet, StickyNote, PlusCircle, Trash2 } from 'lucide-react';
import {
  fetchTransactions,
  addTransaction,
  deleteTransaction,
  fetchNotes,
  addNote,
  deleteNote
} from './store/diarySlice';

export default function App() {
  const dispatch = useDispatch();
  const { transactions, notes } = useSelector((state) => state.diary);

  const [activeTab, setActiveTab] = useState('dashboard');

  // Transaction form state
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    dispatch(fetchTransactions());
    dispatch(fetchNotes());
  }, [dispatch]);

  // --- Calculations ---
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  const thisMonthTx = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const monthlyIncome = thisMonthTx
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyExpense = thisMonthTx
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  // --- Handlers ---
  const handleAddTx = (e) => {
    e.preventDefault();
    if (!amount || !description.trim()) return;
    dispatch(addTransaction({ type, amount: Number(amount), description, date }));
    setAmount('');
    setDescription('');
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    dispatch(addNote({ title: noteTitle, content: noteContent }));
    setNoteTitle('');
    setNoteContent('');
  };

  const formatINR = (num) => `₹${num.toLocaleString('en-IN')}`;

  return (
    <div className="app-container">
      {/* Header & Navigation */}
      <header className="header">
        <h1>
          <Wallet size={28} color="#38bdf8" /> Pocket Diary
        </h1>
        <div className="tab-group">
          <button
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Wallet size={16} /> Dashboard
          </button>
          <button
            className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            <StickyNote size={16} /> Notes
          </button>
        </div>
      </header>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="glass-card">
              <p className="stat-label">Current Balance</p>
              <p className="stat-value text-blue">{formatINR(currentBalance)}</p>
            </div>
            <div className="glass-card">
              <p className="stat-label">This Month Income</p>
              <p className="stat-value text-green">{formatINR(monthlyIncome)}</p>
            </div>
            <div className="glass-card">
              <p className="stat-label">This Month Expense</p>
              <p className="stat-value text-red">{formatINR(monthlyExpense)}</p>
            </div>
            <div className="glass-card">
              <p className="stat-label">Total Income (Till Date)</p>
              <p className="stat-value text-green">{formatINR(totalIncome)}</p>
            </div>
            <div className="glass-card">
              <p className="stat-label">Total Expense (Till Date)</p>
              <p className="stat-value text-red">{formatINR(totalExpense)}</p>
            </div>
          </div>

          {/* Add Transaction Form */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: 0 }}>Add Entry</h3>
            <form onSubmit={handleAddTx} className="form-grid">
              <select
                className="glass-input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <input
                type="number"
                className="glass-input"
                placeholder="Amount (₹)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <input
                type="text"
                className="glass-input"
                placeholder="Description (e.g., Tea, Salary)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <input
                type="date"
                className="glass-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />

              <button type="submit" className="glass-btn">
                <PlusCircle size={18} /> Add
              </button>
            </form>
          </div>

          {/* Transaction List */}
          <div className="glass-card">
            <h3 style={{ margin: 0 }}>Recent Transactions</h3>
            {transactions.length === 0 ? (
              <p style={{ color: '#94a3b8', marginTop: '14px' }}>
                No entries yet. Add your first income or expense above!
              </p>
            ) : (
              <div className="tx-list">
                {transactions.map((t) => (
                  <div key={t._id} className="tx-item">
                    <div>
                      <div style={{ fontWeight: 600 }}>{t.description}</div>
                      <small style={{ color: '#94a3b8' }}>
                        {new Date(t.date).toLocaleDateString('en-IN')} • {t.type.toUpperCase()}
                      </small>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <span
                        className={t.type === 'income' ? 'text-green' : 'text-red'}
                        style={{ fontWeight: 700 }}
                      >
                        {t.type === 'income' ? '+' : '-'}
                        {formatINR(t.amount)}
                      </span>
                      <button
                        className="icon-btn"
                        onClick={() => dispatch(deleteTransaction(t._id))}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* NOTES TAB */}
      {activeTab === 'notes' && (
        <>
          <div className="glass-card">
            <h3 style={{ margin: '0 0 12px' }}>New Note</h3>
            <form
              onSubmit={handleAddNote}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <input
                type="text"
                className="glass-input"
                placeholder="Note Title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                required
              />
              <textarea
                rows="3"
                className="glass-input"
                placeholder="Write your note here..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                required
              />
              <div>
                <button type="submit" className="glass-btn">
                  <PlusCircle size={18} /> Save Note
                </button>
              </div>
            </form>
          </div>

          <div className="notes-grid">
            {notes.map((n) => (
              <div key={n._id} className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <h4 style={{ margin: '0 0 8px' }}>{n.title}</h4>
                  <button
                    className="icon-btn"
                    onClick={() => dispatch(deleteNote(n._id))}
                    title="Delete Note"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <p style={{ margin: '0 0 12px', color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>
                  {n.content}
                </p>
                <small style={{ color: '#94a3b8' }}>
                  {new Date(n.createdAt).toLocaleDateString('en-IN')}
                </small>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}