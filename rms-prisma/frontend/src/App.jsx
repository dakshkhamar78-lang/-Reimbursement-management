import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from './lib/api';

const rolePaths = {
  ADMIN: ['dashboard', 'expenses', 'submit', 'approvals', 'analytics', 'users', 'workflows'],
  MANAGER: ['dashboard', 'expenses', 'submit', 'approvals', 'analytics'],
  FINANCE: ['dashboard', 'expenses', 'approvals', 'analytics'],
  DIRECTOR: ['dashboard', 'expenses', 'approvals', 'analytics'],
  EMPLOYEE: ['dashboard', 'expenses', 'submit'],
};

function AuthPage({ onAuthenticated }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    companyName: 'Acme Reimbursements',
    country: 'India',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/signup';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form;

      const res = await api.post(endpoint, payload);
      const token = res.data?.data?.token;
      const user = res.data?.data?.user;
      localStorage.setItem('rms_token', token);
      onAuthenticated(user);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="glass w-full max-w-lg p-6 grid gap-3">
        <h1 className="text-2xl font-semibold text-white">Reimbursement Management</h1>
        <p className="text-slate-300">{mode === 'login' ? 'Sign in to continue' : 'Create company + admin account'}</p>

        {mode === 'signup' && (
          <>
            <input className="input" placeholder="Company Name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            <input className="input" placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className="input" placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              <input className="input" placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </>
        )}

        <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

        {error && <p className="text-red-300 text-sm">{error}</p>}

        <button className="btn btn-primary" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Signup'}</button>
        <button type="button" className="btn btn-muted" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          Switch to {mode === 'login' ? 'Signup' : 'Login'}
        </button>
      </form>
    </div>
  );
}

function Shell({ user, onLogout, children }) {
  const links = rolePaths[user?.role] || [];
  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="glass p-4 mb-4 flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h2 className="text-xl text-white font-semibold">RMS Prisma</h2>
          <p className="text-slate-300 text-sm">{user?.firstName} {user?.lastName} • {user?.role}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link key={link} to={`/${link}`} className="btn btn-muted capitalize">{link}</Link>
          ))}
          <button className="btn btn-danger" onClick={onLogout}>Logout</button>
        </div>
      </div>
      {children}
    </div>
  );
}

function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then((res) => setData(res.data?.data)).catch(() => setData(null));
  }, []);

  const cards = [
    { label: 'Total Expenses', value: data?.totalExpenses ?? 0 },
    { label: 'Pending', value: data?.pendingCount ?? 0 },
    { label: 'Approved', value: data?.approvedCount ?? 0 },
    { label: 'Rejected', value: data?.rejectedCount ?? 0 },
    { label: 'Approval Rate %', value: data?.approvalRate ?? 0 },
  ];

  return (
    <div className="grid gap-4">
      <div className="grid md:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="glass p-4">
            <p className="text-slate-300 text-sm">{c.label}</p>
            <p className="text-white text-2xl font-semibold">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="glass p-4 h-80">
        <h3 className="text-white mb-3">Category Breakdown</h3>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={data?.categoryBreakdown || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="category" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    api.get('/expenses').then((res) => setExpenses(res.data?.data?.expenses || []));
  }, []);

  return (
    <div className="glass p-4 overflow-auto">
      <h3 className="text-white mb-3">Expenses</h3>
      <table className="w-full text-left text-sm">
        <thead className="text-slate-300">
          <tr>
            <th>Description</th><th>Category</th><th>Status</th><th>Original</th><th>Company</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e.id} className="border-t border-white/10">
              <td className="py-2">{e.description}</td>
              <td>{e.category}</td>
              <td>{e.status}</td>
              <td>{e.amountOriginal} {e.originalCurrency}</td>
              <td>{e.amountCompany} {e.companyCurrency}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubmitExpensePage() {
  const [form, setForm] = useState({ amount: '', currency: 'USD', category: '', description: '', date: new Date().toISOString().slice(0, 10) });
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/expenses', form);
      setMsg('Expense submitted successfully');
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Failed to submit');
    }
  };

  return (
    <form onSubmit={submit} className="glass p-4 grid gap-3 max-w-2xl">
      <h3 className="text-white">Submit Expense</h3>
      <input className="input" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
      <input className="input" placeholder="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} />
      <input className="input" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
      <input className="input" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      {msg && <p className="text-slate-200 text-sm">{msg}</p>}
      <button className="btn btn-primary">Submit</button>
    </form>
  );
}

function ApprovalsPage() {
  const [rows, setRows] = useState([]);
  const [comments, setComments] = useState({});

  const load = () => api.get('/approvals/pending').then((res) => setRows(res.data?.data?.expenses || []));
  useEffect(() => { load(); }, []);

  const decide = async (id, action) => {
    const comment = comments[id] || '';
    if (comment.trim().length < 2) return;
    const endpoint = action === 'approve' ? `/approvals/${id}/approve` : `/approvals/${id}/reject`;
    await api.put(endpoint, { comments: comment });
    load();
  };

  return (
    <div className="glass p-4 grid gap-3">
      <h3 className="text-white">Pending Approvals</h3>
      {rows.map((r) => (
        <div key={r.id} className="glass p-3 grid gap-2">
          <p className="text-white">{r.description} • {r.amountOriginal} {r.originalCurrency}</p>
          <input className="input" placeholder="Mandatory comment" value={comments[r.id] || ''} onChange={(e) => setComments({ ...comments, [r.id]: e.target.value })} />
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={() => decide(r.id, 'approve')}>Approve</button>
            <button className="btn btn-danger" onClick={() => decide(r.id, 'reject')}>Reject</button>
          </div>
        </div>
      ))}
      {rows.length === 0 && <p className="text-slate-300">No pending approvals</p>}
    </div>
  );
}

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: 'Password@123', role: 'EMPLOYEE', managerId: '' });
  const [err, setErr] = useState('');

  const load = () => api.get('/users').then((res) => setUsers(res.data?.data?.users || []));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/users', form);
      setForm({ firstName: '', lastName: '', email: '', password: 'Password@123', role: 'EMPLOYEE', managerId: '' });
      load();
    } catch (error) {
      setErr(error?.response?.data?.message || 'Create failed');
    }
  };

  return (
    <div className="grid gap-4">
      <form onSubmit={create} className="glass p-4 grid gap-2">
        <h3 className="text-white">Create User</h3>
        <div className="grid md:grid-cols-2 gap-2">
          <input className="input" placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <input className="input" placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        </div>
        <div className="grid md:grid-cols-3 gap-2">
          <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <input className="input" placeholder="Manager ID (for employee)" value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })} />
        </div>
        {err && <p className="text-red-300 text-sm">{err}</p>}
        <button className="btn btn-primary">Create</button>
      </form>

      <div className="glass p-4 overflow-auto">
        <h3 className="text-white mb-3">Users</h3>
        <table className="w-full text-left text-sm">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Manager</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-white/10">
                <td className="py-2">{u.firstName} {u.lastName}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.managerId || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WorkflowsPage() {
  const [steps, setSteps] = useState([]);
  const [rules, setRules] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [s, r] = await Promise.all([api.get('/workflows/steps'), api.get('/workflows/rules')]);
    setSteps(s.data?.data?.steps || []);
    setRules(r.data?.data?.rules || []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    await api.put('/workflows/steps', { steps });
    setMsg('Workflow updated');
  };

  return (
    <div className="grid gap-4">
      <div className="glass p-4 grid gap-2">
        <h3 className="text-white">Approval Steps</h3>
        {steps.map((s, i) => (
          <div key={s.id || i} className="grid md:grid-cols-4 gap-2">
            <input className="input" value={s.stepOrder} onChange={(e) => setSteps(steps.map((x, idx) => idx === i ? { ...x, stepOrder: Number(e.target.value) } : x))} />
            <input className="input" value={s.name} onChange={(e) => setSteps(steps.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} />
            <input className="input" value={s.roleRequired} onChange={(e) => setSteps(steps.map((x, idx) => idx === i ? { ...x, roleRequired: e.target.value } : x))} />
            <input className="input" value={s.specificApproverId || ''} onChange={(e) => setSteps(steps.map((x, idx) => idx === i ? { ...x, specificApproverId: e.target.value || null } : x))} />
          </div>
        ))}
        <button className="btn btn-muted" onClick={() => setSteps([...steps, { stepOrder: steps.length + 1, name: 'New Step', roleRequired: 'MANAGER' }])}>Add Step</button>
        {msg && <p className="text-slate-300 text-sm">{msg}</p>}
        <button className="btn btn-primary" onClick={save}>Save Steps</button>
      </div>

      <div className="glass p-4">
        <h3 className="text-white mb-2">Rules</h3>
        <div className="text-sm text-slate-300">{rules.length} configured rules</div>
      </div>
    </div>
  );
}

function AnalyticsPage() {
  return <DashboardPage />;
}

function Protected({ user, children }) {
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('rms_token');
    if (!token) {
      setChecked(true);
      return;
    }
    api.get('/auth/me')
      .then((res) => setUser(res.data?.data?.user || null))
      .catch(() => {
        localStorage.removeItem('rms_token');
        setUser(null);
      })
      .finally(() => setChecked(true));
  }, []);

  const logout = () => {
    localStorage.removeItem('rms_token');
    setUser(null);
  };

  const allowed = useMemo(() => rolePaths[user?.role] || [], [user]);
  const can = (path) => allowed.includes(path);

  if (!checked) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage onAuthenticated={setUser} />} />

        <Route
          path="/*"
          element={
            <Protected user={user}>
              <Shell user={user} onLogout={logout}>
                <Routes>
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="expenses" element={<ExpensesPage />} />
                  <Route path="submit" element={can('submit') ? <SubmitExpensePage /> : <Navigate to="/dashboard" replace />} />
                  <Route path="approvals" element={can('approvals') ? <ApprovalsPage /> : <Navigate to="/dashboard" replace />} />
                  <Route path="analytics" element={can('analytics') ? <AnalyticsPage /> : <Navigate to="/dashboard" replace />} />
                  <Route path="users" element={can('users') ? <UsersPage /> : <Navigate to="/dashboard" replace />} />
                  <Route path="workflows" element={can('workflows') ? <WorkflowsPage /> : <Navigate to="/dashboard" replace />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Shell>
            </Protected>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

