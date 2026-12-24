import { useEffect, useMemo, useState } from 'react';

const starter = [
  { id: 1, title: 'College canteen', amount: 80, category: 'Food', date: '2026-12-20' },
  { id: 2, title: 'Notebook', amount: 120, category: 'Study', date: '2026-12-21' },
  { id: 3, title: 'Bus fare', amount: 40, category: 'Travel', date: '2026-12-22' }
];
const categories = ['Food', 'Travel', 'Study', 'Shopping', 'Other'];
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export default function App() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('expense-items')) ?? starter; }
    catch { return starter; }
  });
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10) });

  useEffect(() => localStorage.setItem('expense-items', JSON.stringify(items)), [items]);
  const total = useMemo(() => items.reduce((sum, item) => sum + item.amount, 0), [items]);
  const monthKey = new Date().toISOString().slice(0, 7);
  const monthlyItems = items.filter(item => item.date?.startsWith(monthKey));
  const monthlyTotal = monthlyItems.reduce((sum, item) => sum + item.amount, 0);
  const visible = items.filter(item => (filter === 'All' || item.category === filter) && (item.title + ' ' + item.category).toLowerCase().includes(search.toLowerCase()));
  function exportCSV() {
    const rows = [['Description','Amount (INR)','Category','Date'], ...items.map(x => [x.title,x.amount,x.category,x.date])];
    const csv = rows.map(row => row.map(value => '"' + String(value).replaceAll('"','""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'}));
    const link = document.createElement('a'); link.href=url; link.download='expenses.csv'; link.click(); URL.revokeObjectURL(url);
  }
  const summary = categories.map(category => ({
    category, total: items.filter(item => item.category === category).reduce((sum, item) => sum + item.amount, 0)
  })).filter(row => row.total > 0);

  function addExpense(event) {
    event.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) return;
    setItems(current => [{ ...form, id: Date.now(), amount: Number(form.amount) }, ...current]);
    setForm(current => ({ ...current, title: '', amount: '' }));
  }

  return <main className="shell">
    <header className="top"><div><p className="eyebrow">PERSONAL FINANCE</p><h1>Expense Tracker</h1><p className="muted">A clearer picture of where your money goes.</p></div><span className="avatar">₹</span></header>
    <section className="overview">
      <article className="total-card"><p>Total expenses</p><h2>{money(total)}</h2><small>{items.length} transactions recorded</small></article>
      <article className="mini-card"><p>This month</p><h2>{money(monthlyTotal)}</h2><small>{monthlyItems.length} transactions this month</small></article>
      <article className="mini-card"><p>Categories used</p><h2>{summary.length}</h2><small>Spending groups</small></article>
    </section>
    <section className="panel"><h3>Add an expense</h3><form className="expense-form" onSubmit={addExpense}>
      <label>Description<input required placeholder="e.g. Lunch" value={form.title} onChange={e => setForm({...form, title:e.target.value})}/></label>
      <label>Amount (₹)<input required min="1" type="number" placeholder="0" value={form.amount} onChange={e => setForm({...form, amount:e.target.value})}/></label>
      <label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Date<input required type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})}/></label>
      <button className="primary">Add expense</button>
    </form></section>
    <section className="content-grid">
      <section className="panel"><div className="section-head"><h3>Recent transactions</h3><input className="search" aria-label="Search expenses" placeholder="Search expenses…" value={search} onChange={e=>setSearch(e.target.value)}/><button type="button" className="export" onClick={exportCSV}>Export CSV</button><select aria-label="Filter category" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
        {visible.length ? <ul className="transactions">{visible.map(item=><li key={item.id}><span className="dot">{item.category[0]}</span><span className="transaction-name"><b>{item.title}</b><small>{item.category} · {item.date}</small></span><strong>{money(item.amount)}</strong><button className="remove" aria-label={'Remove '+item.title} onClick={()=>setItems(current=>current.filter(x=>x.id!==item.id))}>×</button></li>)}</ul> : <p className="empty">No expenses in this category yet.</p>}
      </section>
      <aside className="panel"><h3>Category breakdown</h3>{summary.length ? summary.map(row=><div className="bar-row" key={row.category}><div><span>{row.category}</span><b>{money(row.total)}</b></div><div className="track"><i style={{width: total ? (row.total/total*100)+'%' : '0%'}}/></div></div>) : <p className="empty">Add an expense to see your summary.</p>}</aside>
    </section>
    <footer>Made for mindful spending · Your data stays in this browser.</footer>
  </main>;
}
