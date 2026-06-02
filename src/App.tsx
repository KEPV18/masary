import { useState, useEffect } from 'react';
import './index.css';

// Storage keys
const STORAGE_KEY = 'masary_data';

interface Expense {
  id: string;
  date: string;
  amount: number;
  category: string;
  note: string;
  wallet: string;
}

interface Wallet {
  id: string;
  name: string;
  nameEn: string;
  balance: number;
  emoji: string;
}

interface MasaryData {
  expenses: Expense[];
  wallets: Wallet[];
  salary: number;
  payday: number; // day of month (27)
}

const DEFAULT_DATA: MasaryData = {
  expenses: [],
  wallets: [
    { id: 'cash', name: 'كاش', nameEn: 'cash', balance: 0, emoji: '💵' },
    { id: 'fawry', name: 'فوري', nameEn: 'fawry', balance: 0, emoji: '🟠' },
    { id: 'bank', name: 'بنك', nameEn: 'bank', balance: 0, emoji: '🏦' },
    { id: 'credit', name: 'فيزا', nameEn: 'credit', balance: 0, emoji: '💳' },
  ],
  salary: 0,
  payday: 27,
};

function loadData(): MasaryData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_DATA, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_DATA };
}

function saveData(data: MasaryData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const CAT_ORDER = ['food', 'grocery', 'transport', 'bills', 'health', 'shopping', 'entertainment', 'education', 'installments', 'debt', 'transfer', 'income', 'other'];

const CATEGORIES: Record<string, { emoji: string; ar: string }> = {
  food: { emoji: '🍽️', ar: 'أكل' },
  grocery: { emoji: '🛒', ar: 'بقالة' },
  transport: { emoji: '🚗', ar: 'مواصلات' },
  bills: { emoji: '💡', ar: 'فواتير' },
  health: { emoji: '💊', ar: 'صحة' },
  shopping: { emoji: '👕', ar: 'تسوق' },
  entertainment: { emoji: '🎮', ar: 'ترفيه' },
  education: { emoji: '📚', ar: 'تعليم' },
  installments: { emoji: '💳', ar: 'أقساط' },
  debt: { emoji: '🤝', ar: 'ديون' },
  transfer: { emoji: '🔄', ar: 'تحويل' },
  income: { emoji: '💰', ar: 'دخل' },
  other: { emoji: '📌', ar: 'أخرى' },
};

// Auto-categorize from note
function autoCategorize(note: string): string {
  const n = note.toLowerCase();
  const rules: [string, string[]][] = [
    ['food', ['قهوة', 'فول', 'كشري', 'شاورما', 'بيتزا', 'مطعم', 'أكل', 'غداء', 'عشاء', 'فطار', 'سناكس', 'شيبسي', 'كريب', 'كبدة', 'جبن', 'لبن', 'زبادي']],
    ['grocery', ['سوبرماركت', 'بقالة', 'خضار', 'فاكهة', 'لحوم', 'خبز', 'بيض', 'أرز', 'مكرونة']],
    ['transport', ['مترو', 'باص', 'ميكروباص', 'تاكسي', 'أوبر', 'كريم', 'بنزين', 'مواصلات', 'شحن كارت']],
    ['bills', ['كهربا', 'غاز', 'مياه', 'نت', 'إيجار', 'صرف صحي', 'تليفون']],
    ['health', ['دكتور', 'صيدلية', 'دوا', 'علاج', 'تحليل']],
    ['installments', ['قسط', 'تقسيط', 'كريديت', 'فيزا']],
    ['income', ['مرتب', 'بونص', ' Salisbury', 'راتب']],
  ];
  for (const [cat, keywords] of rules) {
    if (keywords.some(k => n.includes(k))) return cat;
  }
  return 'other';
}

function fmt(n: number): string {
  return n.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function arDate(d: string): string {
  return new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

// ─── Components ───

function Toast({ msg, type, onDone }: { msg: string; type: 'ok' | 'err'; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, []);
  return <div className="toast-container"><div className={`toast ${type}`}>{msg}</div></div>;
}

// ─── Pages ───

function Dashboard({ data, onAdd }: { data: MasaryData; onAdd: () => void }) {
  const totalBalance = data.wallets.reduce((s, w) => s + w.balance, 0);
  const today = new Date().toISOString().split('T')[0];
  const todayExpenses = data.expenses.filter(e => e.date === today && e.category !== 'income');
  const todayTotal = todayExpenses.reduce((s, e) => s + e.amount, 0);
  const month = today.slice(0, 7);
  const monthExpenses = data.expenses.filter(e => e.date.startsWith(month) && e.category !== 'income');
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const monthIncome = data.expenses.filter(e => e.date.startsWith(month) && e.category === 'income');
  const monthIncomeTotal = monthIncome.reduce((s, e) => s + e.amount, 0);
  
  const daysLeft = (() => {
    const d = new Date();
    const total = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const day = d.getDate();
    return day >= 27 ? total - day + 5 : 27 - day;
  })();

  const safeDaily = daysLeft > 0 ? Math.round((totalBalance) / daysLeft) : 0;
  const budgetPct = data.salary > 0 ? Math.round((monthTotal / data.salary) * 100) : 0;

  return (
    <div>
      {/* Total Balance */}
      <div className="balance-card" style={{ background: 'linear-gradient(135deg, #1a1a2e, #16213e)', marginBottom: 16 }}>
        <div style={{ fontSize: 14, color: 'var(--dim)', marginBottom: 4 }}>رصيدك الكلي</div>
        <div style={{ fontSize: 36, fontWeight: 800 }}>{fmt(totalBalance)} <span style={{ fontSize: 18, fontWeight: 400 }}>ج</span></div>
        <div className="row" style={{ marginTop: 12 }}>
          {data.wallets.slice(0, 4).map(w => (
            <div className="item" key={w.id}>
              <div className="val" style={{ fontSize: 14 }}>{w.emoji} {fmt(w.balance)}</div>
              <div className="lbl">{w.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Today */}
      <div className="balance-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--dim)' }}>مصروف اليوم</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: todayTotal > 0 ? 'var(--red)' : 'var(--green)' }}>{fmt(todayTotal)} ج</div>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 13, color: 'var(--dim)' }}>المصروف اليومي الآمن</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--green)' }}>{fmt(safeDaily)} ج/يوم</div>
          </div>
        </div>
      </div>

      {/* Month summary */}
      <div className="balance-card">
        <h3 style={{ marginBottom: 12 }}>📊 الشهر الحالي</h3>
        <div className="row">
          <div className="item">
            <div className="val" style={{ color: 'var(--red)' }}>{fmt(monthTotal)}</div>
            <div className="lbl">مصروفات</div>
          </div>
          <div className="item">
            <div className="val" style={{ color: 'var(--green)' }}>{fmt(monthIncomeTotal)}</div>
            <div className="lbl">دخل</div>
          </div>
          <div className="item">
            <div className="val">{ fmt(monthIncomeTotal - monthTotal)}</div>
            <div className="lbl">صافي</div>
          </div>
        </div>
        {data.salary > 0 && (
          <>
            <div className="progress-bar" style={{ marginTop: 12 }}>
              <div className="progress-fill" style={{ width: Math.min(budgetPct, 100) + '%', background: budgetPct > 80 ? 'var(--red)' : budgetPct > 50 ? 'var(--yellow)' : 'var(--green)' }} />
            </div>
            <div style={{ fontSize: 13, color: 'var(--dim)', textAlign: 'center' }}>{budgetPct}% من المرتب</div>
          </>
        )}
        <div style={{ fontSize: 13, color: 'var(--dim)', textAlign: 'center', marginTop: 8 }}>متبقي {daysLeft} يوم</div>
      </div>

      {/* Recent expenses */}
      {todayExpenses.length > 0 && (
        <div>
          <div className="section-title">مصاريف اليوم</div>
          <div className="balance-card" style={{ padding: '8px 12px' }}>
            {todayExpenses.map(e => (
              <div className="expense-row" key={e.id}>
                <div>
                  <span style={{ marginLeft: 6 }}>{CATEGORIES[e.category]?.emoji}</span>
                  <span style={{ fontSize: 14 }}>{e.note}</span>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--red)' }}>-{fmt(e.amount)} ج</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn" style={{ marginTop: 16 }} onClick={onAdd}>➕ أضف مصروف</button>
    </div>
  );
}

function AddExpense({ data, onSave, onCancel }: { data: MasaryData; onSave: (e: Expense) => void; onCancel: () => void }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('other');
  const [wallet, setWallet] = useState(data.wallets[0]?.id || 'cash');

  const handleNoteChange = (v: string) => {
    setNote(v);
    setCategory(autoCategorize(v));
  };

  const handleSubmit = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;
    onSave({
      id: genId(),
      date: new Date().toISOString().split('T')[0],
      amount: amt,
      category,
      note: note || CATEGORIES[category]?.ar || 'مصروف',
      wallet,
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>➕ أضف مصروف</h2>
        <button style={{ background: 'none', border: 'none', color: 'var(--dim)', fontSize: 24, cursor: 'pointer' }} onClick={onCancel}>✕</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input type="number" placeholder="المبلغ (ج.م)" value={amount} onChange={e => setAmount(e.target.value)} inputMode="decimal" style={{ fontSize: 24, textAlign: 'center', fontWeight: 700 }} />
        <input type="text" placeholder="إيه اللي اشتريته؟ (أو اكتب ملاحظة)" value={note} onChange={e => handleNoteChange(e.target.value)} />

        <div className="section-title">التصنيف</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {CAT_ORDER.map(key => {
            const cat = CATEGORIES[key];
            return (
              <button key={key} onClick={() => setCategory(key)}
                style={{
                  background: category === key ? 'var(--accent)' : 'var(--surface2)',
                  color: category === key ? '#000' : 'var(--text)',
                  border: 'none', borderRadius: 20, padding: '6px 12px', fontSize: 13, cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>
                {cat.emoji} {cat.ar}
              </button>
            );
          })}
        </div>

        <div className="section-title">منين</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {data.wallets.map(w => (
            <button key={w.id} onClick={() => setWallet(w.id)}
              style={{
                flex: 1, background: wallet === w.id ? 'var(--accent)' : 'var(--surface2)',
                color: wallet === w.id ? '#000' : 'var(--text), border: 1px solid #333',
                borderRadius: 12, padding: '10px 8px', fontSize: 13, cursor: 'pointer',
                border: wallet === w.id ? '1px solid var(--accent)' : '1px solid #333',
              }}>
              {w.emoji} {w.name}
            </button>
          ))}
        </div>

        <div className="balance-card" style={{ textAlign: 'center', color: 'var(--dim)', fontSize: 13 }}>
          الرصيد بعد: <strong style={{ color: 'var(--text)' }}>{fmt(data.wallets.find(w => w.id === wallet)?.balance || 0 - (parseFloat(amount) || 0))} ج</strong>
        </div>

        <button className="btn" onClick={handleSubmit} disabled={!amount || parseFloat(amount) <= 0}>💾 احفظ المصروف</button>
      </div>
    </div>
  );
}

function Wallets({ data, onUpdate }: { data: MasaryData; onUpdate: (d: MasaryData) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [editBal, setEditBal] = useState('');

  const startEdit = (w: Wallet) => {
    setEditing(w.id);
    setEditBal(String(w.balance));
  };

  const saveEdit = (wId: string) => {
    const newWallets = data.wallets.map(w => w.id === wId ? { ...w, balance: parseFloat(editBal) || 0 } : w);
    onUpdate({ ...data, wallets: newWallets });
    setEditing(null);
  };

  const total = data.wallets.reduce((s, w) => s + w.balance, 0);

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>👛 المحافظ</h2>
      <div className="balance-card" style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: 'var(--dim)' }}>إجمالي الرصيد</div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{fmt(total)} <span style={{ fontSize: 16 }}>ج</span></div>
      </div>
      {data.wallets.map(w => (
        <div className="balance-card" key={w.id} style={{ cursor: 'pointer' }} onClick={() => startEdit(w)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: 24 }}>{w.emoji}</span>
              <span style={{ fontSize: 16, fontWeight: 600, marginRight: 8 }}>{w.name}</span>
            </div>
            {editing === w.id ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" value={editBal} onChange={e => setEditBal(e.target.value)}
                  onClick={e => e.stopPropagation()} inputMode="decimal"
                  style={{ width: 100, textAlign: 'center' }} />
                <button className="btn" style={{ width: 'auto', padding: '8px 16px' }}
                  onClick={e => { e.stopPropagation(); saveEdit(w.id); }}>✓</button>
              </div>
            ) : (
              <div style={{ fontSize: 20, fontWeight: 700 }}>{fmt(w.balance)} ج</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function ExpenseList({ data }: { data: MasaryData }) {
  const grouped: Record<string, Expense[]> = {};
  data.expenses.slice().reverse().forEach(e => {
    const key = e.date;
    (grouped[key] = grouped[key] || []).push(e);
  });

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>📋 كل المصاريف</h2>
      {Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)).map(([date, expenses]) => (
        <div key={date}>
          <div className="section-title">{arDate(date)} · {fmt(expenses.reduce((s, e) => s + (e.category !== 'income' ? e.amount : 0), 0))} ج</div>
          <div className="balance-card" style={{ padding: '4px 12px' }}>
            {expenses.map(e => (
              <div className="expense-row" key={e.id}>
                <div>
                  <span>{CATEGORIES[e.category]?.emoji}</span>
                  <span style={{ fontSize: 14, marginRight: 6 }}>{e.note}</span>
                  <span style={{ fontSize: 12, color: 'var(--dim)', marginRight: 4 }}>
                    ({data.wallets.find(w => w.id === e.wallet)?.name || e.wallet})
                  </span>
                </div>
                <div style={{ fontWeight: 600, color: e.category === 'income' ? 'var(--green)' : 'var(--red)' }}>
                  {e.category === 'income' ? '+' : '-'}{fmt(e.amount)} ج
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Insights({ data }: { data: MasaryData }) {
  const month = new Date().toISOString().split('T')[0].slice(0, 7);
  const monthExpenses = data.expenses.filter(e => e.date.startsWith(month) && e.category !== 'income');
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const byCategory: Record<string, number> = {};
  monthExpenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>💡 تحليل الشهر</h2>
      <div className="balance-card" style={{ textAlign: 'center', marginBottom: 12 }}>
        <div style={{ fontSize: 13, color: 'var(--dim)' }}>إجمالي المصاريف</div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{fmt(total)} ج</div>
      </div>
      {sorted.map(([cat, amount]) => {
        const pct = total > 0 ? (amount / total) * 100 : 0;
        const c = CATEGORIES[cat] || CATEGORIES.other;
        return (
          <div className="balance-card" key={cat} style={{ padding: '10px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span>{c.emoji} {c.ar}</span>
              <span style={{ fontWeight: 600 }}>{fmt(amount)} ج ({Math.round(pct)}%)</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: pct + '%', background: 'var(--accent)' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Settings({ data, onUpdate }: { data: MasaryData; onUpdate: (d: MasaryData) => void }) {
  const [salary, setSalary] = useState(String(data.salary));
  const [payday, setPayday] = useState(String(data.payday));

  const handleSave = () => {
    onUpdate({ ...data, salary: parseFloat(salary) || 0, payday: parseInt(payday) || 27 });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'masary-backup.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target?.result as string);
          onUpdate({ ...DEFAULT_DATA, ...imported });
        } catch { alert('ملف مش صحيح'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>⚙️ إعدادات</h2>
      <div className="balance-card">
        <div className="section-title">المرتب الشهري</div>
        <input type="number" value={salary} onChange={e => setSalary(e.target.value)} placeholder="المرتب بالجنيه" inputMode="decimal" />
        <div className="section-title" style={{ marginTop: 12 }}>يوم المرتب</div>
        <select value={payday} onChange={e => setPayday(e.target.value)} style={{ direction: 'ltr' }}>
          {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <button className="btn" style={{ marginTop: 12 }} onClick={handleSave}>💾 حفظ</button>
      </div>

      <div className="balance-card" style={{ marginTop: 12 }}>
        <div className="section-title">النسخ الاحتياطي</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button className="btn" style={{ flex: 1 }} onClick={handleExport}>📤 تصدير</button>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={handleImport}>📥 استيراد</button>
        </div>
      </div>

      <div className="balance-card" style={{ marginTop: 12, textAlign: 'center' }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>💰</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>مصاري</div>
        <div style={{ fontSize: 13, color: 'var(--dim)', marginTop: 4 }}>Masary — مصاريفك ذكية</div>
        <div style={{ fontSize: 11, color: 'var(--dim)', marginTop: 4 }}>v1.0.0</div>
      </div>
    </div>
  );
}

// ─── Main App ───

type Tab = 'home' | 'add' | 'wallets' | 'insights' | 'expenses' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [data, setData] = useState<MasaryData>(loadData);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  useEffect(() => { saveData(data); }, [data]);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
  };

  const addExpense = (expense: Expense) => {
    // Deduct from wallet
    const newWallets = data.wallets.map(w =>
      w.id === expense.wallet ? { ...w, balance: w.balance - expense.amount } : w
    );
    // If income, add to wallet instead
    if (expense.category === 'income') {
      const newWallets2 = data.wallets.map(w =>
        w.id === expense.wallet ? { ...w, balance: w.balance + expense.amount } : w
      );
      setData({ ...data, expenses: [expense, ...data.expenses], wallets: newWallets2 });
    } else {
      setData({ ...data, expenses: [expense, ...data.expenses], wallets: newWallets });
    }
    setTab('home');
    showToast('✅ تم الحفظ');
  };

  return (
    <div className="app" style={{ paddingBottom: 70 }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {tab === 'home' && <Dashboard data={data} onAdd={() => setTab('add')} />}
      {tab === 'add' && <AddExpense data={data} onSave={addExpense} onCancel={() => setTab('home')} />}
      {tab === 'wallets' && <Wallets data={data} onUpdate={setData} />}
      {tab === 'expenses' && <ExpenseList data={data} />}
      {tab === 'insights' && <Insights data={data} />}
      {tab === 'settings' && <Settings data={data} onUpdate={setData} />}

      <div className="bottom-nav">
        <button className={`nav-item${tab === 'home' ? ' active' : ''}`} onClick={() => setTab('home')}>
          <span className="icon">🏠</span>
          <span>الرئيسية</span>
        </button>
        <button className={`nav-item${tab === 'expenses' ? ' active' : ''}`} onClick={() => setTab('expenses')}>
          <span className="icon">📋</span>
          <span>المصاريف</span>
        </button>
        <button className={`nav-item${tab === 'add' ? ' active' : ''}`} onClick={() => setTab('add')}
          style={{ background: 'var(--accent)', borderRadius: 16, padding: '8px 16px', color: '#000' }}>
          <span className="icon">➕</span>
          <span style={{ color: '#000' }}>أضف</span>
        </button>
        <button className={`nav-item${tab === 'insights' ? ' active' : ''}`} onClick={() => setTab('insights')}>
          <span className="icon">💡</span>
          <span>تحليل</span>
        </button>
        <button className={`nav-item${tab === 'wallets' ? ' active' : ''}`} onClick={() => setTab('wallets')}>
          <span className="icon">👛</span>
          <span>محافظ</span>
        </button>
      </div>
    </div>
  );
}