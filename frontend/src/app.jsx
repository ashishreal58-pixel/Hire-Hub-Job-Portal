import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { request, SOCKET_URL } from './api';
import { useAuth } from './AuthContext';

function Layout({ children }) {
  const { user, token, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  useEffect(() => {
    if (!token) { setNotifications([]); return; }
    request('/notifications', { token }).then(d => setNotifications(d.notifications)).catch(() => {});
    const socket = io(SOCKET_URL, { auth: { token } });
    socket.on('notification:new', item => setNotifications(old => [item, ...old]));
    return () => socket.disconnect();
  }, [token]);
  return <>
    <header><Link className="brand" to="/">HireHub</Link><nav>
      <NavLink to="/">Jobs</NavLink>
      {user && <NavLink to="/dashboard">Dashboard</NavLink>}
      {user?.role === 'candidate' && <NavLink to="/applications">Applications</NavLink>}
      {user && <NavLink to="/profile">Profile</NavLink>}
      {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
    </nav><div className="account">{user ? <><span>{user.name} · {user.role}</span><button className="secondary" onClick={logout}>Logout</button></> : <><Link to="/login">Login</Link><Link className="button small" to="/register">Join</Link></>}</div></header>
    {notifications.length > 0 && user && <div className="notice">Latest notification: {notifications[0].message}</div>}
    <main>{children}</main><footer>HireHub · Find work. Build your future.</footer>
  </>;
}

function Home() {
  const [filters, setFilters] = useState({ title: '', location: '', type: '' });
  const [jobs, setJobs] = useState([]), [page, setPage] = useState(1), [pages, setPages] = useState(1), [error, setError] = useState('');
  async function load(nextPage = page) {
    try {
      const query = new URLSearchParams({ ...filters, page: String(nextPage) });
      const data = await request(`/jobs?${query}`);
      setJobs(data.jobs); setPages(data.pages || 1); setError('');
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(page); }, [page]);
  return <>
    <section className="hero"><p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h1>Find work that<br /><em>moves you forward.</em></h1><p>Explore opportunities from teams ready to meet you.</p></section>
    <section className="panel filters">
      <input placeholder="Job title" value={filters.title} onChange={e => setFilters({ ...filters, title: e.target.value })} />
      <input placeholder="Location" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} />
      <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}><option value="">All job types</option>{['Full-time','Part-time','Internship','Contract','Remote'].map(x => <option key={x}>{x}</option>)}</select>
      <button onClick={() => { setPage(1); load(1); }}>Search jobs</button>
    </section>
    <div className="section-title"><h2>Latest openings</h2><span>{jobs.length} shown</span></div>
    {error && <p className="error">{error}</p>}
    <div className="grid">{jobs.map(job => <article className="card" key={job._id}>
      <span className="tag">{job.type}</span><h3>{job.title}</h3><p className="muted">{job.company} · {job.location}</p>
      <p>{job.description.slice(0, 150)}{job.description.length > 150 ? '…' : ''}</p>
      <div className="card-bottom"><span>{job.salaryRange || 'Salary not specified'}</span><Link to={`/jobs/${job._id}`}>View details →</Link></div>
    </article>)}</div>
    {!jobs.length && !error && <p className="empty">No openings found. Try another search.</p>}
    <div className="pagination"><button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pages || 1}</span><button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></div>
  </>;
}

function AuthPage({ mode }) {
  const { login, register } = useAuth(), navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' }), [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setError('');
    try { if (mode === 'login') await login(form.email, form.password); else await register(form); navigate('/'); }
    catch (err) { setError(err.message); }
  }
  return <section className="form-card"><p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p><h2>{mode === 'login' ? 'Sign in to HireHub' : 'Create your account'}</h2>
    <form onSubmit={submit}>
      {mode === 'register' && <><label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Join as<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="candidate">Candidate</option><option value="recruiter">Recruiter</option></select></label></>}
      <label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" minLength="8" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
      <button>{mode === 'login' ? 'Login' : 'Create account'}</button>
    </form>
    {error && <p className="error">{error}</p>}<p className="muted">{mode === 'login' ? 'New to HireHub?' : 'Already registered?'} <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create account' : 'Login'}</Link></p>
  </section>;
}

function JobDetails() {
  const { id } = useParams(), { token, user } = useAuth();
  const [job, setJob] = useState(null), [coverLetter, setCoverLetter] = useState(''), [message, setMessage] = useState('');
  useEffect(() => { request(`/jobs/${id}`).then(d => setJob(d.job)).catch(e => setMessage(e.message)); }, [id]);
  async function apply() {
    try { await request(`/applications/${id}`, { method: 'POST', token, body: JSON.stringify({ coverLetter }) }); setMessage('Application submitted successfully.'); }
    catch (e) { setMessage(e.message); }
  }
  if (!job) return <p>{message || 'Loading job…'}</p>;
  return <article className="panel detail"><span className="tag">{job.type}</span><h1>{job.title}</h1><h3>{job.company} · {job.location}</h3><p>{job.description}</p><h3>Requirements</h3><ul>{(job.requirements || []).map((x, i) => <li key={i}>{x}</li>)}</ul><p>{job.salaryRange}</p>
    {user?.role === 'candidate' && <><label>Cover letter<textarea rows="4" value={coverLetter} onChange={e => setCoverLetter(e.target.value)} /></label><button onClick={apply}>Apply now</button></>}
    {!user && <Link className="button" to="/login">Login to apply</Link>}{message && <p className="notice">{message}</p>}
  </article>;
}

function Profile() {
  const { token, user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.profile?.phone || '', location: user?.profile?.location || '', skills: (user?.profile?.skills || []).join(', '), resumeUrl: user?.profile?.resumeUrl || '', resumeText: user?.profile?.resumeText || '', bio: user?.profile?.bio || '' });
  const [message, setMessage] = useState('');
  async function save(e) {
    e.preventDefault();
    try { const data = await request('/users/profile', { method: 'PUT', token, body: JSON.stringify(form) }); setUser(data.user); setMessage('Profile saved.'); }
    catch (err) { setMessage(err.message); }
  }
  return <section className="form-card wide"><h2>Your profile</h2><form onSubmit={save}>
    {Object.entries(form).map(([key, value]) => <label key={key}>{key === 'resumeText' ? 'Resume details' : key[0].toUpperCase() + key.slice(1)}{['bio','resumeText'].includes(key) ? <textarea rows="3" value={value} onChange={e => setForm({ ...form, [key]: e.target.value })} /> : <input value={value} onChange={e => setForm({ ...form, [key]: e.target.value })} />}</label>)}
    <button>Save profile</button></form>{message && <p>{message}</p>}</section>;
}

function Dashboard() {
  const { token, user } = useAuth(), [data, setData] = useState(null), [applications, setApplications] = useState([]), [error, setError] = useState('');
  useEffect(() => {
    if (user?.role === 'candidate') request('/applications/mine', { token }).then(d => setApplications(d.applications)).catch(e => setError(e.message));
    else request('/dashboard/recruiter', { token }).then(setData).catch(e => setError(e.message));
  }, [token, user]);
  if (user?.role === 'candidate') return <><h2>My applications</h2>{applications.map(a => <article className="card" key={a._id}><h3>{a.job?.title || 'Job no longer available'}</h3><p>{a.job?.company} · Status: <b>{a.status}</b></p></article>)}{error && <p className="error">{error}</p>}</>;
  return <><div className="section-title"><h2>Recruiter dashboard</h2><Link className="button" to="/new-job">Post a job</Link></div>{error && <p className="error">{error}</p>}
    {data && <><div className="stats"><div><b>{data.totalJobs}</b><span>Jobs</span></div><div><b>{data.totalApplications}</b><span>Applications</span></div>{Object.entries(data.statusCounts).map(([key, value]) => <div key={key}><b>{value}</b><span>{key}</span></div>)}</div>
      {data.jobStats.map(item => <article className="card" key={item.job._id}><h3>{item.job.title}</h3><p>{item.applications} applications · {item.job.isActive ? 'Active' : 'Closed'}</p><Link to={`/manage/${item.job._id}`}>Review applicants →</Link></article>)}</>}
  </>;
}

function NewJob() {
  const { token } = useAuth(), navigate = useNavigate();
  const [form, setForm] = useState({ title: '', company: '', location: '', type: 'Full-time', description: '', requirements: '', salaryRange: '' }), [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    try { await request('/jobs', { method: 'POST', token, body: JSON.stringify({ ...form, requirements: form.requirements.split('\n').filter(Boolean) }) }); navigate('/dashboard'); }
    catch (err) { setError(err.message); }
  }
  return <section className="form-card wide"><h2>Post a job</h2><form onSubmit={submit}>
    {['title','company','location','salaryRange'].map(key => <label key={key}>{key}<input required={key !== 'salaryRange'} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>)}
    <label>Type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{['Full-time','Part-time','Internship','Contract','Remote'].map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Description<textarea required rows="5" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
    <label>Requirements (one per line)<textarea rows="3" value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} /></label>
    <button>Publish job</button></form>{error && <p className="error">{error}</p>}</section>;
}

function ManageJob() {
  const { id } = useParams(), { token } = useAuth(), [applications, setApplications] = useState([]), [message, setMessage] = useState('');
  async function load() { try { const d = await request(`/applications/job/${id}`, { token }); setApplications(d.applications); } catch (e) { setMessage(e.message); } }
  useEffect(() => { load(); }, [id]);
  async function changeStatus(appId, status) {
    try { await request(`/applications/${appId}/status`, { method: 'PATCH', token, body: JSON.stringify({ status }) }); load(); }
    catch (e) { setMessage(e.message); }
  }
  return <><h2>Applicants</h2>{message && <p className="error">{message}</p>}{applications.map(app => <article className="card" key={app._id}><h3>{app.candidate?.name}</h3><p>{app.candidate?.email} · {app.status}</p><p>{app.coverLetter}</p>{['shortlisted','rejected','hired'].map(status => <button className="small action" key={status} onClick={() => changeStatus(app._id, status)}>{status}</button>)}</article>)}</>;
}

function Admin() {
  const { token } = useAuth(), [overview, setOverview] = useState(null), [users, setUsers] = useState([]);
  async function load() { const [a, b] = await Promise.all([request('/admin/overview', { token }), request('/admin/users', { token })]); setOverview(a); setUsers(b.users); }
  useEffect(() => { load().catch(console.error); }, []);
  async function changeRole(id, role) { await request(`/admin/users/${id}/role`, { method: 'PATCH', token, body: JSON.stringify({ role }) }); load(); }
  return <><h2>Admin overview</h2>{overview && <div className="stats">{Object.entries(overview).map(([key, value]) => <div key={key}><b>{value}</b><span>{key}</span></div>)}</div>}<h3>Users</h3>{users.map(u => <article className="card row" key={u.id}><span>{u.name} · {u.email}</span><select value={u.role} onChange={e => changeRole(u.id, e.target.value)}><option>candidate</option><option>recruiter</option><option>admin</option></select></article>)}</>;
}

function Guard({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!user) return <p>Please <Link to="/login">login</Link> first.</p>;
  if (roles && !roles.includes(user.role)) return <p>Access denied.</p>;
  return children;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <p className="loading">Loading HireHub…</p>;
  return <Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/jobs/:id" element={<JobDetails />} />
    <Route path="/profile" element={<Guard><Profile /></Guard>} />
    <Route path="/applications" element={<Guard roles={['candidate']}><Dashboard /></Guard>} />
    <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
    <Route path="/new-job" element={<Guard roles={['recruiter','admin']}><NewJob /></Guard>} />
    <Route path="/manage/:id" element={<Guard roles={['recruiter','admin']}><ManageJob /></Guard>} />
    <Route path="/admin" element={<Guard roles={['admin']}><Admin /></Guard>} />
    <Route path="*" element={<section className="panel"><h2>Page not found</h2><Link to="/">Return home</Link></section>} />
  </Routes></Layout>;
}
