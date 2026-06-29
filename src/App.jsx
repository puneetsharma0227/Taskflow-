import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Bell,
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Filter,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sun,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "./api/http.js";
import { useAuth } from "./state/AuthContext.jsx";
import { useTheme } from "./state/ThemeContext.jsx";

const columns = [
  { id: "backlog", title: "Backlog" },
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "completed", title: "Completed" },
];

const demoTasks = [
  { id: "t1", title: "Design enterprise dashboard", priority: "high", status: "completed", labels: ["ui", "react"], dueDate: "2026-06-19", assignee: "Dev Team" },
  { id: "t2", title: "JWT refresh token security", priority: "urgent", status: "review", labels: ["security"], dueDate: "2026-06-22", assignee: "Dev Team" },
  { id: "t3", title: "Kanban drag and drop workflow", priority: "high", status: "in_progress", labels: ["dnd"], dueDate: "2026-06-24", assignee: "Project Manager" },
  { id: "t4", title: "Socket.io live notifications", priority: "medium", status: "todo", labels: ["realtime"], dueDate: "2026-06-26", assignee: "Dev Team" },
  { id: "t5", title: "Docker compose production setup", priority: "medium", status: "backlog", labels: ["devops"], dueDate: "2026-06-30", assignee: "Aarav Admin" },
  { id: "t6", title: "Cloudinary file upload previews", priority: "low", status: "todo", labels: ["files"], dueDate: "2026-07-02", assignee: "Dev Team" },
];

const weekly = [
  { name: "Mon", completed: 6, created: 7 },
  { name: "Tue", completed: 8, created: 5 },
  { name: "Wed", completed: 11, created: 8 },
  { name: "Thu", completed: 9, created: 6 },
  { name: "Fri", completed: 13, created: 7 },
  { name: "Sat", completed: 5, created: 4 },
  { name: "Sun", completed: 7, created: 5 },
];

const team = [
  { name: "Frontend", completed: 38, assigned: 44 },
  { name: "Backend", completed: 31, assigned: 39 },
  { name: "QA", completed: 19, assigned: 25 },
  { name: "DevOps", completed: 14, assigned: 18 },
];

const projectProgress = [
  { name: "MERN Core", value: 74, color: "#5b7cfa" },
  { name: "AI Assistant", value: 58, color: "#18b288" },
  { name: "Security", value: 82, color: "#f59e0b" },
  { name: "DevOps", value: 46, color: "#ef4444" },
];

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/kanban", label: "Kanban", icon: KanbanSquare },
  { to: "/projects", label: "Projects", icon: ClipboardList },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

function Shell({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: "n1", title: "Task assigned", message: "JWT refresh token security is ready for review.", read: false },
    { id: "n2", title: "Deadline alert", message: "Kanban workflow is due soon.", read: false },
    { id: "n3", title: "Project update", message: "Docker deployment moved into backlog.", read: false },
  ]);
  const location = useLocation();
  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:4000", {
      auth: { userId: user?.id },
      autoConnect: Boolean(user?.id),
    });
    socket.on("notification:new", () => {
      setNotifications((current) => [
        { id: crypto.randomUUID(), title: "Live notification", message: "A teammate updated a task.", read: false },
        ...current,
      ]);
      toast.success("New live notification");
    });
    return () => socket.disconnect();
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[#090b10] dark:text-slate-100">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand-block">
          <div className="brand-mark">TF</div>
          <div>
            <strong>TaskFlow AI</strong>
            <span>Enterprise productivity</span>
          </div>
        </div>
        <nav className="nav-list">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link className={`nav-item ${active ? "active" : ""}`} key={item.to} to={item.to} onClick={() => setOpen(false)}>
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="security-card">
          <ShieldCheck size={18} />
          <div>
            <strong>RBAC Active</strong>
            <span>{user?.role || "guest"} permissions</span>
          </div>
        </div>
      </aside>

      <div className="app-frame">
        <header className="topbar">
          <button className="icon-button mobile-only" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="global-search">
            <Search size={18} />
            <input placeholder="Search tasks, projects, people..." />
          </div>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle light and dark theme">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <div className="notification-wrap">
            <button className="icon-button notification-button" onClick={() => setNotificationOpen((current) => !current)} aria-label="Open notifications">
              <Bell size={18} />
              {unreadCount > 0 && <span>{unreadCount}</span>}
            </button>
            {notificationOpen && (
              <div className="notification-panel">
                <div className="notification-header">
                  <strong>Notifications</strong>
                  <button
                    type="button"
                    onClick={() => setNotifications((current) => current.map((item) => ({ ...item, read: true })))}
                  >
                    Mark all read
                  </button>
                </div>
                {notifications.length ? (
                  notifications.map((item) => (
                    <article className={`notification-item ${item.read ? "read" : ""}`} key={item.id}>
                      <strong>{item.title}</strong>
                      <span>{item.message}</span>
                    </article>
                  ))
                ) : (
                  <p className="notification-empty">No notifications yet.</p>
                )}
              </div>
            )}
          </div>
          <div className="profile-chip">
            <div className="avatar">{user?.name?.[0] || "T"}</div>
            <div>
              <strong>{user?.name || "Guest"}</strong>
              <span>{user?.role || "viewer"}</span>
            </div>
          </div>
          <button className="icon-button" onClick={logout} aria-label="Logout">
            <LogOut size={18} />
          </button>
        </header>
        <main className="page-content">{children}</main>
      </div>
      {open && <button className="overlay-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend }) {
  return (
    <motion.article className="stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="stat-icon"><Icon size={19} /></div>
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{trend}</small>
    </motion.article>
  );
}

function Dashboard({ tasks }) {
  const completed = tasks.filter((task) => task.status === "completed").length;
  const overdue = tasks.filter((task) => new Date(task.dueDate) < new Date("2026-06-21") && task.status !== "completed").length;
  const productivity = Math.round((completed / tasks.length) * 70 + 24);

  return (
    <div className="stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Command Center</p>
          <h1>Build, assign, automate, and measure work across your team.</h1>
          <p>TaskFlow AI combines project execution, realtime collaboration, analytics, and AI planning in one production-ready MERN platform.</p>
        </div>
        <div className="hero-actions">
          <Link className="primary-action" to="/kanban"><Plus size={18} /> New workflow</Link>
          <Link className="secondary-action" to="/assistant"><Bot size={18} /> Ask AI</Link>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard title="Total Tasks" value={tasks.length} icon={ClipboardList} trend="+12% this sprint" />
        <StatCard title="Completed" value={completed} icon={CheckCircle2} trend="Delivery on track" />
        <StatCard title="Pending" value={tasks.length - completed} icon={CalendarClock} trend="3 high priority" />
        <StatCard title="Overdue" value={overdue} icon={Activity} trend="Needs triage" />
        <StatCard title="Productivity" value={`${productivity}%`} icon={BarChart3} trend="Healthy focus score" />
      </section>

      <section className="content-grid">
        <div className="panel large-panel">
          <PanelTitle label="Weekly Progress" title="Task completion trends" />
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="completed" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#5b7cfa" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#5b7cfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip contentStyle={{ borderRadius: 8 }} />
              <Area type="monotone" dataKey="completed" stroke="#5b7cfa" fill="url(#completed)" />
              <Area type="monotone" dataKey="created" stroke="#18b288" fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <PanelTitle label="Project Health" title="Progress by initiative" />
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={projectProgress} dataKey="value" nameKey="name" innerRadius={60} outerRadius={96} paddingAngle={3}>
                {projectProgress.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function PanelTitle({ label, title }) {
  return (
    <div className="panel-title">
      <span>{label}</span>
      <h2>{title}</h2>
    </div>
  );
}

function DroppableColumn({ column, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <section ref={setNodeRef} className={`kanban-column ${isOver ? "drop-over" : ""}`}>
      <div className="column-header">
        <h3>{column.title}</h3>
        <span>{children.length}</span>
      </div>
      <div className="task-stack">{children}</div>
    </section>
  );
}

function TaskCard({ task }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: task.id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  return (
    <article ref={setNodeRef} style={style} className="task-card" {...listeners} {...attributes}>
      <div className="task-card-top">
        <span className={`priority ${task.priority}`}>{task.priority}</span>
        <span>{task.dueDate}</span>
      </div>
      <h4>{task.title}</h4>
      <div className="label-row">{task.labels.map((label) => <span key={label}>{label}</span>)}</div>
      <div className="task-footer">
        <span>{task.assignee}</span>
        <button aria-label="Attach file"><Upload size={15} /></button>
      </div>
    </article>
  );
}

function Kanban({ tasks, setTasks }) {
  const { user } = useAuth();
  const sensors = useSensors(useSensor(PointerSensor));
  const { register, handleSubmit, reset } = useForm({ defaultValues: { title: "", priority: "medium", status: "todo" } });

  function onDragEnd(event) {
    const taskId = event.active.id;
    const status = event.over?.id;
    if (!status) return;
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, status } : task)));
    toast.success("Task status updated");
  }

  function onSubmit(values) {
    setTasks((current) => [
      { ...values, id: crypto.randomUUID(), labels: ["new"], dueDate: "2026-07-05", assignee: user?.name || "Current User" },
      ...current,
    ]);
    reset();
    toast.success("Task created");
  }

  return (
    <div className="stack">
      <section className="panel">
        <PanelTitle label="Kanban" title="Drag work across delivery stages" />
        <form className="quick-task-form" onSubmit={handleSubmit(onSubmit)}>
          <input {...register("title", { required: true })} placeholder="Create a task..." />
          <select {...register("priority")}><option>low</option><option>medium</option><option>high</option><option>urgent</option></select>
          <button className="primary-action" type="submit"><Plus size={17} /> Add Task</button>
        </form>
      </section>
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {columns.map((column) => {
            const cards = tasks.filter((task) => task.status === column.id);
            return (
              <DroppableColumn key={column.id} column={column}>
                {cards.map((task) => <TaskCard key={task.id} task={task} />)}
              </DroppableColumn>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}

function Projects() {
  return (
    <div className="stack">
      <section className="panel">
        <PanelTitle label="Projects" title="Portfolio-ready project management" />
        <div className="project-grid">
          {["MERN Core Platform", "AI Productivity Assistant", "Security Hardening", "Docker Deployment"].map((title, index) => (
            <article className="project-card" key={title}>
              <div className="project-icon">{index + 1}</div>
              <h3>{title}</h3>
              <p>Owners, members, timeline, status, and progress tracking are modeled in MongoDB and exposed through REST APIs.</p>
              <div className="progress-track"><span style={{ width: `${projectProgress[index].value}%` }} /></div>
              <small>{projectProgress[index].value}% complete</small>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Analytics() {
  return (
    <div className="content-grid">
      <section className="panel large-panel">
        <PanelTitle label="Team Performance" title="Completed vs assigned" />
        <ResponsiveContainer width="100%" height={330}>
          <BarChart data={team}>
            <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="assigned" fill="#9aa7ff" radius={[6, 6, 0, 0]} />
            <Bar dataKey="completed" fill="#18b288" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="panel">
        <PanelTitle label="Insights" title="Focus recommendations" />
        <div className="insight-list">
          <article><strong>Review bottleneck</strong><span>Move aging review tasks before opening new work.</span></article>
          <article><strong>High priority load</strong><span>Three urgent tasks should be split into smaller execution steps.</span></article>
          <article><strong>Team rhythm</strong><span>Completion trend peaks midweek. Schedule deep work then.</span></article>
        </div>
      </section>
    </div>
  );
}

function Assistant({ setTasks }) {
  const { user } = useAuth();
  const { register, handleSubmit } = useForm({ defaultValues: { prompt: "Build College Project" } });
  const [plan, setPlan] = useState([]);

  async function onSubmit(values) {
    try {
      const { data } = await api.post("/ai/breakdown", values);
      setPlan(data.tasks);
    } catch {
      setPlan(["Research", "Frontend", "Backend", "Testing", "Deployment", "Documentation"].map((phase) => ({
        title: `${phase}: ${values.prompt}`,
        description: `Execute the ${phase.toLowerCase()} phase with clear deliverables.`,
        priority: phase === "Research" ? "high" : "medium",
      })));
    }
    toast.success("AI task breakdown generated");
  }

  function addPlanToBoard() {
    setTasks((current) => [
      ...plan.map((task) => ({
        id: crypto.randomUUID(),
        title: task.title,
        priority: task.priority,
        status: "backlog",
        labels: ["ai"],
        dueDate: "2026-07-08",
        assignee: user?.name || "Current User",
      })),
      ...current,
    ]);
    toast.success("AI plan added to backlog");
  }

  return (
    <div className="content-grid">
      <section className="panel large-panel">
        <PanelTitle label="AI Assistant" title="Break down natural work into execution tasks" />
        <form className="assistant-form" onSubmit={handleSubmit(onSubmit)}>
          <textarea {...register("prompt", { required: true })} rows="5" />
          <button className="primary-action" type="submit"><Bot size={18} /> Generate Breakdown</button>
        </form>
        <div className="ai-output">
          {plan.map((item) => (
            <article key={item.title}>
              <span className={`priority ${item.priority}`}>{item.priority}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        {plan.length > 0 && <button className="secondary-action" onClick={addPlanToBoard}>Add all to backlog</button>}
      </section>
      <section className="panel">
        <PanelTitle label="Natural Language" title="Examples" />
        <div className="command-list">
          <span>Remind me to submit project tomorrow</span>
          <span>Prepare sprint report by Friday</span>
          <span>Schedule testing review next week</span>
        </div>
      </section>
    </div>
  );
}

function Settings() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="stack">
      <section className="panel settings-panel">
        <PanelTitle label="Preferences" title="Theme and account options" />
        <button className="theme-preference" type="button" onClick={toggleTheme}>
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          <span>Switch to {theme === "dark" ? "Light" : "Dark"} Mode</span>
        </button>
      </section>
      <section className="panel settings-panel">
        <PanelTitle label="Architecture" title="Production capabilities included" />
        <div className="settings-grid">
        {[
          ["Authentication", "JWT, refresh tokens, bcrypt, secure cookies, reset and verification flows."],
          ["Authorization", "Admin, Manager, and Team Member role-based access control."],
          ["Security", "Helmet, CORS, rate limiting, sanitization, validation, central error handling."],
          ["Realtime", "Socket.io notifications, task updates, activity feed, and online presence hooks."],
          ["Files", "Cloudinary-ready upload, preview, download, and delete endpoints."],
          ["DevOps", "Dockerfile, docker-compose, env examples, seed data, production setup."],
        ].map(([title, copy]) => (
          <article key={title}><strong>{title}</strong><span>{copy}</span></article>
        ))}
        </div>
      </section>
    </div>
  );
}

function Login() {
  const { login, register: createAccount, user, loading } = useAuth();
  const [mode, setMode] = useState("login");
  const { register, handleSubmit } = useForm({
    defaultValues: { name: "", email: "", password: "", role: "member" },
  });
  if (user) return <Navigate to="/" replace />;

  function onSubmit(values) {
    if (mode === "login") {
      return login({ email: values.email, password: values.password });
    }
    return createAccount(values);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit(onSubmit)}>
        <div className="brand-mark">TF</div>
        <h1>TaskFlow AI</h1>
        <p>
          {mode === "login"
            ? "Login is required before visiting the workspace."
            : "Create your account to enter the workspace. If the backend is offline, this app saves a local browser account for preview."}
        </p>
        <div className="auth-tabs">
          <button className={mode === "login" ? "active" : ""} type="button" onClick={() => setMode("login")}>Login</button>
          <button className={mode === "register" ? "active" : ""} type="button" onClick={() => setMode("register")}>Create Account</button>
        </div>
        {mode === "register" && (
          <>
            <input {...register("name", { required: mode === "register" })} placeholder="Your name" />
            <select {...register("role")}>
              <option value="member">Team Member</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </>
        )}
        <input {...register("email", { required: true })} placeholder="Email" />
        <input {...register("password", { required: true })} placeholder="Password" type="password" />
        <button className="primary-action" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>
    </main>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <main className="login-page"><div className="login-card"><h1>Loading TaskFlow AI...</h1></div></main>;
  return user ? <Shell>{children}</Shell> : <Navigate to="/login" replace />;
}

export default function App() {
  const [tasks, setTasks] = useState(demoTasks);
  const dashboardTasks = useMemo(() => tasks, [tasks]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protected><Dashboard tasks={dashboardTasks} /></Protected>} />
      <Route path="/kanban" element={<Protected><Kanban tasks={tasks} setTasks={setTasks} /></Protected>} />
      <Route path="/projects" element={<Protected><Projects /></Protected>} />
      <Route path="/analytics" element={<Protected><Analytics /></Protected>} />
      <Route path="/assistant" element={<Protected><Assistant setTasks={setTasks} /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
    </Routes>
  );
}
