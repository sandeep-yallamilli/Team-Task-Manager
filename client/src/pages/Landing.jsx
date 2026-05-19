import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, BarChart3, Layers3, Sparkles } from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';

const Landing = ({ theme, onThemeToggle }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="app-shell min-h-screen">
      <div className="app-orb size-80 bg-indigo-500/40 -top-24 -left-24"></div>
      <div className="app-orb size-72 bg-sky-500/35 top-1/3 -right-20 [animation-delay:1.2s]"></div>
      <div className="app-orb size-80 bg-emerald-500/25 -bottom-24 left-1/4 [animation-delay:2.1s]"></div>

      <header className="relative z-10 px-5 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-linear-to-br from-sky-500 via-indigo-500 to-violet-500 text-white font-bold grid place-content-center">
            T
          </div>
          <span className="text-xl font-bold heading-gradient">Team Task Manager</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <Link to="/login" className="btn-secondary px-4">Login</Link>
          <Link to="/signup" className="btn-primary px-4">Get Started</Link>
        </div>
      </header>

      <main className="relative z-10 px-5 md:px-10 pb-12">
        <section className="glass rounded-3xl p-8 md:p-14">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-sm text-sky-300 bg-sky-500/15 border border-sky-300/20 px-3 py-1 rounded-full mb-6">
              <Sparkles size={14} />
              Built for modern startup teams
            </p>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-slate-100">
              Plan, assign, and deliver work with a premium collaborative workflow.
            </h1>
            <p className="text-slate-300 mt-6 text-lg max-w-2xl">
              Manage projects, track progress, and visualize team productivity from one beautifully designed dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-primary px-6 py-3">Create Workspace</Link>
              <Link to="/login" className="btn-secondary px-6 py-3">Explore Demo Access</Link>
            </div>
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-5 mt-8">
          {[
            {
              icon: Layers3,
              title: 'Project Control',
              text: 'Create projects, invite members, and control ownership with role-based actions.',
            },
            {
              icon: CheckCircle2,
              title: 'Task Execution',
              text: 'Run Kanban and list workflows with priorities, due dates, and status progression.',
            },
            {
              icon: BarChart3,
              title: 'Live Analytics',
              text: 'Monitor delivery performance with charts for status, priorities, and activity trends.',
            },
          ].map((item) => (
            <article key={item.title} className="metric-card">
              <item.icon className="text-sky-300 mb-4" size={24} />
              <h3 className="text-slate-100 text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-slate-300 text-sm">{item.text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
};

export default Landing;
