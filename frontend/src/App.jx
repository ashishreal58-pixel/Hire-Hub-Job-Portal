import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { request } from './api';
import { useAuth } from './AuthContext';

function App() {
  const { user, loading, logout } = useAuth();

  if (loading) return <div className="loading">Loading HireHub...</div>;

  return (
    <>
      <header>
        <Link to="/" className="brand">HireHub.</Link>
        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/jobs">Find Jobs</NavLink>
          {user && <NavLink to="/applications">Applications</NavLink>}
          {user?.role === 'recruiter' && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="account">
          {user ? (
            <>
              <span>{user.name}</span>
              <button className="secondary small" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register"><button className="small">Sign Up</button></Link>
            </>
          )}
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/dashboard" element={<RecruiterDashboard />} />
          <Route path="/create-job" element={<CreateJob />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<div className="empty">Page not found</div>} />
        </Routes>
      </main>

      <footer>© {new Date().getFullYear()} HireHub. Connecting talent with opportunity.</footer>
    </>
  );
}

function Home() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    request('/jobs')
      .then(data => setJobs(Array.isArray(data) ? data : data.jobs || []))
      .catch(() => setJobs([]));
  }, []);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">YOUR CAREER STARTS HERE</p>
        <h1>Find work that <em>matters.</em></h1>
        <p>Discover opportunities, connect with recruiters and take your career forward.</p>
        <Link to="/jobs"><button>Explore Jobs</button></Link>
      </section>
      <div className="section-title">
        <h2>Latest opportunities</h2>
        <Link to="/jobs">View all →</Link>
      </div>
      <JobList jobs={jobs.slice(0, 4)} />
    </>
  );
}

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState('');

  async function loadJobs() {
    try {
      setError('');
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (location) params.set('location', location);
      if (type) params.set('type', type);

      const data = await request(`/jobs?${params.toString()}`);
      setJobs(Array.isArray(data) ? data : data.jobs || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { loadJobs(); }, []);

  return (
    <>
      <div className="section-title">
        <h2>Explore jobs</h2>
        <span className="muted">{jobs.length} opportunities</span>
      </div>
      <div className="panel filters">
        <input placeholder="Job title or keyword" value={search} onChange={e => setSearch(e.target.value)} />
        <input placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="">All job types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
          <option value="Remote">Remote</option>
        </select>
        <button onClick={loadJobs}>Search</button>
      </div>
      {error && <p className="error">{error}</p>}
      <JobList jobs={jobs} />
    </>
  );
}

function JobList({ jobs }) {
  if (!jobs.length) return <div className="empty">No jobs found yet.</div>;

  return (
    <div className="grid">
      {jobs.map(job => (
        <article className="card" key={job._id}>
          <span className="tag">{job.type || 'Job opportunity'}</span>
          <h3>{job.title}</h3>
          <p><b>{job.company || job.companyName || 'Company'}</b></p>
          <p className="muted">{job.location || 'Location not specified'}</p>
          <p>{job.description?.slice(0, 130) || 'Explore this opportunity and apply today.'}</p>
          <div className="card-bottom">
            <span>{job.salary || 'Salary not specified'}</span>
            <Link to={`/jobs/${job._id}`}>View details →</Link>
          </div>
        </article>
      ))}
    </div>
  );
}

function JobDetails() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    request(`/jobs/${id}`)
      .then(data => setJob(data.job || data))
      .catch(err => setError(err.message));
  }, [id]);

  async function apply() {
    try {
      await request(`/applications/${id}`, {
        method: 'POST',
        token
      });
      setMessage('Application submitted successfully!');
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!job) return <div className="loading">Loading job...</div>;

  return (
    <article className="card detail">
      <span className="tag">{job.type || 'Opportunity'}</span>
      <h1>{job.title}</h1>
      <h3>{job.company || job.companyName || 'Company'}</h3>
      <p className="muted">{job.location}</p>
      <p>{job.description}</p>
      {job.salary && <p><b>Salary:</b> {job.salary}</p>}
      {job.requirements && <p><b>Requirements:</b> {job.requirements}</p>}
      {user?.role === 'candidate' && <button onClick={apply}>Apply Now</button>}
      {!user && <Link to="/login"><button>Login to Apply</button></Link>}
      {message && <p className="notice">{message}</p>}
    </article>
  );
}

function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="form-card">
      <h2>Welcome back</h2>
      <p className="muted">Login to your HireHub account.</p>
      <form onSubmit={submit}>
        <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Login</button>
      </form>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
    </div>
  );
}

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'candidate'
  });
  const [error, setError] = useState('');

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="form-card">
      <h2>Create account</h2>
      <form onSubmit={submit}>
        <label>Full name<input name="name" required value={form.name} onChange={update} /></label>
        <label>Email<input type="email" name="email" required value={form.email} onChange={update} /></label>
        <label>Password<input type="password" name="password" minLength="8" required value={form.password} onChange={update} /></label>
        <label>Account type
          <select name="role" value={form.role} onChange={update}>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Create Account</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}

function Applications() {
  const { token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/applications/mine', { token })
      .then(data => setApplications(Array.isArray(data) ? data : data.applications || []))
      .catch(err => setError(err.message));
  }, [token]);

  return (
    <>
      <h2>My applications</h2>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {applications.map(app => (
          <div className="card" key={app._id}>
            <h3>{app.job?.title || app.jobTitle || 'Job application'}</h3>
            <p className="muted">Status: {app.status || 'Pending'}</p>
          </div>
        ))}
      </div>
      {!applications.length && !error && <div className="empty">No applications yet.</div>}
    </>
  );
}

function RecruiterDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/dashboard/recruiter', { token })
      .then(setData)
      .catch(err => setError(err.message));
  }, [token]);

  return (
    <>
      <div className="section-title">
        <h2>Recruiter dashboard</h2>
        <Link to="/create-job"><button>Post a Job</button></Link>
      </div>
      {error && <p className="error">{error}</p>}
      {data && <div className="stats">
        {Object.entries(data.stats || data).filter(([, value]) => typeof value === 'number').map(([key, value]) => (
          <div key={key}><b>{value}</b><span>{key}</span></div>
        ))}
      </div>}
      {!data && !error && <p className="muted">Loading dashboard...</p>}
    </>
  );
}

function CreateJob() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', company: '', location: '', type: 'Full-time',
    salary: '', description: '', requirements: ''
  });
  const [error, setError] = useState('');

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    try {
      await request('/jobs', {
        method: 'POST',
        token,
        body: JSON.stringify(form)
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="form-card wide">
      <h2>Post a new job</h2>
      <form onSubmit={submit}>
        {['title', 'company', 'location', 'salary'].map(field => (
          <label key={field}>{field[0].toUpperCase() + field.slice(1)}
            <input name={field} required={field === 'title'} value={form[field]} onChange={update} />
          </label>
        ))}
        <label>Job type
          <select name="type" value={form.type} onChange={update}>
            <option>Full-time</option><option>Part-time</option>
            <option>Internship</option><option>Contract</option><option>Remote</option>
          </select>
        </label>
        <label>Description<textarea name="description" required rows="5" value={form.description} onChange={update} /></label>
        <label>Requirements<textarea name="requirements" rows="3" value={form.requirements} onChange={update} /></label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Publish Job</button>
      </form>
    </div>
  );
}

function AdminDashboard() {
  const { token } = useAuth();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      request('/admin/overview', { token }),
      request('/admin/users', { token })
    ]).then(([o, u]) => {
      setOverview(o);
      setUsers(Array.isArray(u) ? u : u.users || []);
    }).catch(err => setError(err.message));
  }, [token]);

  return (
    <>
      <h2>Admin dashboard</h2>
      {error && <p className="error">{error}</p>}
      {overview && <pre className="panel">{JSON.stringify(overview, null, 2)}</pre>}
      <h3>Users</h3>
      <div className="grid">
        {users.map(person => (
          <div className="card" key={person._id}>
            <b>{person.name}</b>
            <p className="muted">{person.email}</p>
            <span className="tag">{person.role}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
