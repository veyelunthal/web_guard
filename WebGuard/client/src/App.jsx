import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, BookOpen, FlaskConical, ChartNoAxesCombined, LogOut, LockKeyhole, ArrowRight, CheckCircle2, AlertCircle, UserRound, Search } from 'lucide-react';
import api from './api';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('webguard_user') || 'null'));
  const navigate = useNavigate();
  const login = (data) => { localStorage.setItem('webguard_token', data.token); localStorage.setItem('webguard_user', JSON.stringify(data.user)); setUser(data.user); navigate('/'); };
  const logout = () => { localStorage.removeItem('webguard_token'); localStorage.removeItem('webguard_user'); setUser(null); navigate('/login'); };
  return <div className="app-shell">
    {user && <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><ShieldCheck size={22}/></span><span>WebGuard<small>SECURITY ACADEMY</small></span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <NavLink to="/"><LayoutDashboard size={18}/> Dashboard</NavLink>
        <NavLink to="/courses"><BookOpen size={18}/> Courses</NavLink>
        <NavLink to="/labs"><FlaskConical size={18}/> Practice labs</NavLink>
        <NavLink to="/progress"><ChartNoAxesCombined size={18}/> My progress</NavLink>
      </nav>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{user.role}</small></div></div><button className="logout" onClick={logout}><LogOut size={16}/> Sign out</button></div>
    </aside>}
    <main className={user ? 'main-area' : 'auth-area'}>
      {user && <header className="topbar"><div><span className="crumb">Workspace</span><span className="crumb-sep"> / </span><b>Learning portal</b></div><div className="top-right"><span className="secure-pill"><LockKeyhole size={13}/> Secure learning environment</span><div className="avatar small">{user.name?.[0]?.toUpperCase()}</div></div></header>}
      <Routes>
        <Route path="/login" element={<AuthPage onLogin={login}/>}/>
        <Route path="/register" element={<AuthPage onLogin={login} register/>}/>
        <Route path="/" element={<Protected user={user}><Dashboard/></Protected>}/>
        <Route path="/courses" element={<Protected user={user}><Courses/></Protected>}/>
        <Route path="/courses/:id" element={<Protected user={user}><CourseDetail/></Protected>}/>
        <Route path="/labs" element={<Protected user={user}><Labs/></Protected>}/>
        <Route path="/labs/:id" element={<Protected user={user}><LabDetail/></Protected>}/>
        <Route path="/progress" element={<Protected user={user}><Progress/></Protected>}/>
        <Route path="*" element={<div className="empty">Page not found.</div>}/>
      </Routes>
    </main>
  </div>;
}
function Protected({ user, children }) { const nav = useNavigate(); useEffect(() => { if (!user) nav('/login'); }, [user]); return user ? children : null; }

function AuthPage({ onLogin, register=false }) {
  const [form,setForm]=useState({name:'',email:'',password:''}); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError('');setBusy(true);try{const {data}=await api.post(`/auth/${register?'register':'login'}`,form);onLogin(data);}catch(err){setError(err.response?.data?.message||'Could not connect to API. Is the server running?');}finally{setBusy(false);}};
  return <div className="auth-wrap"><div className="auth-brand"><span className="brand-icon"><ShieldCheck/></span><b>WebGuard</b></div><div className="auth-card"><div className="eyebrow">WEB APPLICATION SECURITY</div><h1>{register?'Create your account':'Welcome back'}</h1><p className="muted">{register?'Start building your security skills today.':'Continue your security learning journey.'}</p>
    <form onSubmit={submit}>{register&&<label>Full name<input required placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}<label>Email address<input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" minLength="8" required placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="error"><AlertCircle size={16}/>{error}</div>}<button className="primary full" disabled={busy}>{busy?'Please wait...':register?'Create account':'Sign in'} <ArrowRight size={16}/></button></form>
    <p className="auth-switch">{register?'Already have an account?':'New to WebGuard?'} <a href={register?'/login':'/register'}>{register?'Sign in':'Create account'}</a></p>
    {!register&&<div className="demo-note"><b>Demo account</b><br/>student@webguard.dev / Student@123</div>}</div><p className="auth-foot">Learn security. Build with confidence.</p></div>;
}

function PageTitle({eyebrow,title,desc,action}) { return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="muted">{desc}</p></div>{action}</div>; }
function Dashboard(){
 const [courses,setCourses]=useState([]),[labs,setLabs]=useState([]),[progress,setProgress]=useState([]);
 useEffect(()=>{api.get('/courses').then(r=>setCourses(r.data)).catch(()=>{});api.get('/labs').then(r=>setLabs(r.data)).catch(()=>{});api.get('/student/progress').then(r=>setProgress(r.data)).catch(()=>{});},[]);
 const percent=progress.length?Math.round(progress.reduce((a,p)=>a+p.percent,0)/progress.length):0;
 return <div className="content"><PageTitle eyebrow="OVERVIEW" title="Your security workspace" desc="Learn how vulnerabilities work and how to prevent them."/>
 <section className="hero"><div className="hero-copy"><span className="hero-tag"><ShieldCheck size={14}/> YOUR SECURITY JOURNEY</span><h2>Think like an attacker.<br/><em>Build like a defender.</em></h2><p>Explore practical security concepts, complete guided labs, and strengthen your secure coding skills.</p><NavLink className="hero-btn" to="/courses">Explore courses <ArrowRight size={16}/></NavLink></div><div className="hero-art"><div className="orb orb1"></div><div className="orb orb2"></div><div className="shield-art"><ShieldCheck size={86}/></div><div className="float-chip chip1"><LockKeyhole size={14}/> Protected</div><div className="float-chip chip2"><CheckCircle2 size={14}/> Learn safely</div></div></section>
 <div className="stats-grid"><Stat icon={<BookOpen/>} label="Available courses" value={courses.length}/><Stat icon={<FlaskConical/>} label="Practice labs" value={labs.length}/><Stat icon={<ChartNoAxesCombined/>} label="Overall progress" value={`${percent}%`}/></div>
 <div className="section-head"><div><h2>Continue learning</h2><p className="muted">Pick up where your security journey begins.</p></div><NavLink to="/courses" className="text-link">View all courses <ArrowRight size={15}/></NavLink></div>
 <div className="course-grid">{courses.slice(0,3).map(c=><CourseCard key={c._id} course={c}/>)}</div>
 <div className="notice"><LockKeyhole size={18}/><div><b>Safe practice environment</b><p>All vulnerability exercises are simulated. Never test techniques on systems without permission.</p></div></div>
 </div>;
}
function Stat({icon,label,value}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div><span>{label}</span><b>{value}</b></div></div>}
function CourseCard({course}){return <NavLink to={`/courses/${course._id}`} className="course-card"><div className="course-top"><span className="course-icon"><ShieldCheck/></span><span className="level">{course.level}</span></div><h3>{course.title}</h3><p>{course.description}</p><div className="card-bottom"><span>{course.category}</span><span className="round-arrow"><ArrowRight size={16}/></span></div></NavLink>}
function Courses(){const [courses,setCourses]=useState([]),[q,setQ]=useState('');useEffect(()=>{api.get('/courses').then(r=>setCourses(r.data)).catch(()=>{});},[]);const filtered=courses.filter(c=>c.title.toLowerCase().includes(q.toLowerCase()));return <div className="content"><PageTitle eyebrow="LEARNING LIBRARY" title="Security courses" desc="Structured learning paths to help you understand and prevent web vulnerabilities."/><div className="searchbox"><Search size={17}/><input placeholder="Search courses..." value={q} onChange={e=>setQ(e.target.value)}/></div><div className="course-grid">{filtered.map(c=><CourseCard key={c._id} course={c}/>)}</div>{!filtered.length&&<div className="empty">No courses found. Run the backend seed command to add starter content.</div>}</div>}
function CourseDetail(){const {id}=useParams();const [data,setData]=useState(null);useEffect(()=>{api.get(`/courses/${id}`).then(r=>setData(r.data)).catch(()=>{});},[id]);if(!data)return <div className="content"><div className="empty">Loading course...</div></div>;return <div className="content"><PageTitle eyebrow="COURSE DETAILS" title={data.course.title} desc={data.course.description}/><div className="detail-layout"><section className="panel"><h2>Course modules</h2>{data.modules.map((m,i)=><div className="module-row" key={m._id}><div className="module-num">{String(i+1).padStart(2,'0')}</div><div><b>{m.title}</b><p>{m.summary}</p></div></div>)}</section><section className="panel"><h2>Practice labs</h2>{data.labs.map(l=><div className="lab-row" key={l._id}><div className="lab-icon"><FlaskConical/></div><div><b>{l.title}</b><p>{l.vulnerabilityType}</p></div><NavLink to={`/labs/${l._id}`} className="text-link">Start <ArrowRight size={14}/></NavLink></div>)}</section></div></div>}
function Labs(){const [labs,setLabs]=useState([]);useEffect(()=>{api.get('/labs').then(r=>setLabs(r.data)).catch(()=>{});},[]);return <div className="content"><PageTitle eyebrow="HANDS-ON PRACTICE" title="Vulnerability labs" desc="Apply defensive security concepts in guided, isolated simulations."/><div className="lab-grid">{labs.map(l=><NavLink className="lab-card" to={`/labs/${l._id}`} key={l._id}><div className="lab-icon"><FlaskConical/></div><span className="level">{l.vulnerabilityType}</span><h3>{l.title}</h3><p>{l.scenario}</p><div className="text-link">Open lab <ArrowRight size={15}/></div></NavLink>)}</div>{!labs.length&&<div className="empty">No labs available. Run <code>npm run seed</code> in the server folder.</div>}</div>}
function LabDetail(){const {id}=useParams();const [lab,setLab]=useState(null),[answer,setAnswer]=useState(''),[result,setResult]=useState(null),[error,setError]=useState('');useEffect(()=>{api.get(`/labs/${id}`).then(r=>setLab(r.data)).catch(()=>setError('Could not load lab.'));},[id]);const submit=async e=>{e.preventDefault();setError('');try{const {data}=await api.post(`/labs/${id}/attempt`,{answer});setResult(data);}catch(err){setError(err.response?.data?.message||'Please sign in again and retry.');}};if(!lab)return <div className="content"><div className="empty">{error||'Loading lab...'}</div></div>;return <div className="content"><PageTitle eyebrow="GUIDED EXERCISE" title={lab.title} desc={lab.vulnerabilityType}/><div className="lab-detail"><section className="panel"><div className="eyebrow">SCENARIO</div><p className="scenario">{lab.scenario}</p><div className="divider"></div><div className="eyebrow">YOUR TASK</div><h2>{lab.task}</h2><form onSubmit={submit}><label>Your explanation<textarea required minLength="15" rows="6" placeholder="Explain the secure approach..." value={answer} onChange={e=>setAnswer(e.target.value)}/></label>{error&&<div className="error">{error}</div>}<button className="primary">Submit answer <ArrowRight size={16}/></button></form>{result&&<div className={result.passed?'result success':'result'}><b>{result.passed?'Nice work!':'Keep learning'}</b><span>Score: {result.score}%</span><p>{result.feedback}</p></div>}</section><aside className="panel hint-panel"><div className="hint-title"><AlertCircle size={18}/> Learning hint</div><p>{lab.hint}</p><div className="safety-small"><LockKeyhole size={16}/> This is a safe simulation. No real database query or script is executed.</div></aside></div></div>}
function Progress(){const [items,setItems]=useState([]),[findings,setFindings]=useState([]);useEffect(()=>{api.get('/student/progress').then(r=>setItems(r.data)).catch(()=>{});api.get('/student/findings').then(r=>setFindings(r.data)).catch(()=>{});},[]);return <div className="content"><PageTitle eyebrow="YOUR ACTIVITY" title="Learning progress" desc="Track completed labs and review your security learning history."/><div className="panel"><h2>Course progress</h2>{items.map(p=><div className="progress-row" key={p._id}><div className="progress-info"><b>{p.course?.title||'Course'}</b><span>{p.percent}% complete</span></div><div className="progress-track"><div style={{width:`${p.percent}%`}}/></div></div>)}{!items.length&&<div className="empty">Complete a lab to see your progress here.</div>}</div><div className="panel findings"><h2>Security findings</h2>{findings.map(f=><div className="finding-row" key={f._id}><CheckCircle2 size={18}/><div><b>{f.title}</b><p>{f.recommendation}</p></div><span className="level">{f.severity}</span></div>)}{!findings.length&&<div className="empty">Your completed lab findings will appear here.</div>}</div></div>}
export default App;
