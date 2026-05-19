import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  CheckCircle2, 
  BarChart3, 
  Layers3, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  Users, 
  Zap, 
  MessageSquare, 
  ChevronDown, 
  Shield, 
  Activity,
  Code,
  Clock,
  Settings,
  Sliders,
  Calendar,
  Check
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';

const Landing = ({ theme, onThemeToggle }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  // State for team calculator slider
  const [teamSize, setTeamSize] = useState(12);

  // State for Live Chat simulator in Bento box
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'Sarah', text: 'Hey team, just finished the main dashboard mockup!', time: '12:40 PM', color: '#38bdf8' },
    { id: 2, sender: 'Alex', text: 'Awesome! Let me review the code-splitting bundle sizes.', time: '12:41 PM', color: '#818cf8' },
  ]);
  const [chatInput, setChatInput] = useState('');

  // State for FAQ
  const [openFaq, setOpenFaq] = useState(null);

  // Auto-simulation of team activity chat
  useEffect(() => {
    const simulatedPhrases = [
      { sender: 'Vikram', text: 'Vercel deployment successfully configured! 🚀', color: '#34d399' },
      { sender: 'Sarah', text: 'Merged the latest Tailwind CSS v4 design updates.', color: '#38bdf8' },
      { sender: 'Alex', text: 'Running the final test suites on Socket.io channels now.', color: '#818cf8' },
      { sender: 'Vikram', text: 'Everything looks 100% green. Let\'s tag the release!', color: '#34d399' },
    ];

    let phraseIndex = 0;
    const interval = setInterval(() => {
      const nextPhrase = simulatedPhrases[phraseIndex % simulatedPhrases.length];
      const newMsg = {
        id: Date.now(),
        sender: nextPhrase.sender,
        text: nextPhrase.text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        color: nextPhrase.color
      };
      setChatMessages((prev) => [...prev.slice(-3), newMsg]); // Keep last 4 messages
      phraseIndex++;
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = {
      id: Date.now(),
      sender: 'You',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      color: '#f472b6'
    };
    setChatMessages((prev) => [...prev.slice(-3), userMsg]);
    setChatInput('');
  };

  return (
    <div className="app-shell min-h-screen font-sans selection:bg-indigo-500/35 selection:text-white transition-colors duration-300">
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none -z-10" />

      {/* Cyber Orbs */}
      <div className="app-orb w-[600px] h-[600px] bg-indigo-500/10 -top-40 left-1/2 -translate-x-1/2 rounded-full blur-3xl pointer-events-none -z-20" />
      <div className="app-orb w-80 h-80 bg-sky-500/10 top-1/3 -right-20 rounded-full blur-3xl pointer-events-none -z-20" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-white/10 bg-slate-950/40 px-6 md:px-16 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-linear-to-br from-indigo-500 to-sky-400 text-white font-extrabold grid place-content-center shadow-lg shadow-indigo-500/20">
            T
          </div>
          <span className="text-lg font-black tracking-tight text-white heading-gradient">Team Task Manager</span>
        </div>
        
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-widest text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Bento Features</a>
          <a href="#calculator" className="hover:text-white transition-colors">Team Calc</a>
          <a href="#integrations" className="hover:text-white transition-colors">Tech Stack</a>
          <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <Link to="/login" className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors">
            Login
          </Link>
          <Link to="/signup" className="btn-primary px-5 py-2.5 text-xs font-black rounded-lg shadow-lg hover:shadow-indigo-500/20 hover:scale-[1.02] active:scale-95 transition-all">
            Start Free
          </Link>
        </div>
      </header>

      <main className="relative z-10 px-6 md:px-16 py-12 max-w-7xl mx-auto">

        {/* Hero Section */}
        <section className="text-center py-16 md:py-24 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-slate-300 mb-8 animate-fade-in">
            <Sparkles size={12} className="text-indigo-400" />
            Designed for developer efficiency
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05] text-white mb-6">
            The next-generation <br/>
            <span className="bg-linear-to-r from-sky-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">
              agile board for teams
            </span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Eliminate project friction. Seamlessly map out sprints, coordinate developer workflows, and review real-time tasks on a wowed UI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/signup" className="btn-primary w-full sm:w-auto px-8 py-4 font-black rounded-xl text-sm flex items-center justify-center gap-2 group shadow-xl">
              Launch Dynamic Workspace 
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#features" className="w-full sm:w-auto btn-secondary px-8 py-4 font-bold rounded-xl text-sm hover:bg-white/10 transition-colors">
              Explore Bento Bento Grid
            </a>
          </div>

          <div className="mt-6 text-xs text-slate-500 font-semibold flex items-center justify-center gap-6 flex-wrap">
            <span className="flex items-center gap-1"><Check size={12} className="text-emerald-400" /> Real-time Chat integration</span>
            <span className="flex items-center gap-1"><Check size={12} className="text-emerald-400" /> Socket.io Kanban Sync</span>
            <span className="flex items-center gap-1"><Check size={12} className="text-emerald-400" /> Vercel-ready config</span>
          </div>
        </section>

        {/* Bento Grid Layout Section */}
        <section id="features" className="py-16">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full">
              Ultimate Dashboard
            </span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mt-4 text-white">
              Everything in sync. Always.
            </h2>
            <p className="text-slate-400 text-sm md:text-base mt-3">
              We ditched lists and boring spreadsheets. Meet our integrated developer workspace Bento modules.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Bento Card 1: Live Chatroom Simulator (Double Column on Large) */}
            <div className="md:col-span-2 glass rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-[360px] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-linear-to-br from-indigo-500/5 to-transparent rounded-full blur-2xl" />
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                      <span className="size-1.5 bg-indigo-500 rounded-full animate-ping" /> Real-time Chat
                    </span>
                    <h3 className="text-lg font-extrabold text-white">Integrated Team Chatroom</h3>
                  </div>
                  <div className="size-8 rounded-lg bg-white/5 flex items-center justify-center text-indigo-400">
                    <MessageSquare size={16} />
                  </div>
                </div>
                <p className="text-slate-400 text-xs max-w-md leading-relaxed mb-4">
                  Discuss bugs, assign status updates, or share deployment alerts inside the project board without context-switching.
                </p>
              </div>

              {/* Mini Chat Widget Simulator */}
              <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-4 flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[140px] pr-1">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className="flex gap-2.5 text-[11px] items-start animate-fade-in">
                      <div className="size-5 rounded-full text-[8px] font-bold text-slate-900 grid place-content-center" style={{ backgroundColor: msg.color }}>
                        {msg.sender[0]}
                      </div>
                      <div className="flex-1 bg-white/5 rounded-xl px-2.5 py-1.5 border border-white/5">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="font-bold text-slate-300">{msg.sender}</span>
                          <span className="text-[8px] text-slate-500">{msg.time}</span>
                        </div>
                        <p className="text-slate-200 font-medium leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Simulated Chat Input */}
                <form onSubmit={handleSendChatMessage} className="flex gap-1.5 mt-2 pt-2 border-t border-white/5">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type in live simulator chat..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all">
                    Send
                  </button>
                </form>
              </div>
            </div>

            {/* Bento Card 2: Sprint Velocity Gauge */}
            <div className="glass rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-[360px] group hover:border-emerald-500/20 transition-all duration-300">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                      <Activity size={10} /> Metrics
                    </span>
                    <h3 className="text-lg font-extrabold text-white">Sprint Velocity Graph</h3>
                  </div>
                  <div className="size-8 rounded-lg bg-white/5 flex items-center justify-center text-emerald-400">
                    <BarChart3 size={16} />
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Automatically track tasks closed per sprint cycle to calculate your developer velocity.
                </p>
              </div>

              {/* Animated SVG Sparkline Chart */}
              <div className="h-32 w-full mt-4 flex items-end justify-center relative overflow-hidden bg-slate-950/20 border border-white/5 rounded-2xl p-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 100 50">
                  <defs>
                    <linearGradient id="gradient-velocity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                  <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                  <line x1="0" y1="40" x2="100" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />

                  {/* Area */}
                  <path 
                    d="M 5 45 Q 25 15, 45 35 T 85 10 L 95 45 Z" 
                    fill="url(#gradient-velocity)" 
                  />
                  {/* Stroke Line */}
                  <path 
                    d="M 5 45 Q 25 15, 45 35 T 85 10" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="2" 
                    className="stroke-dash"
                  />
                  {/* Dot */}
                  <circle cx="85" cy="10" r="3" fill="#10b981" />
                  <circle cx="85" cy="10" r="6" fill="#10b981" opacity="0.3" className="animate-ping" />
                </svg>
                
                <div className="absolute top-2 left-3 flex gap-4 text-[9px] text-slate-500 font-bold uppercase">
                  <span>Sprint v1.2</span>
                  <span className="text-emerald-400 font-black">+42% Velocity</span>
                </div>
              </div>
            </div>

            {/* Bento Card 3: Priority Badges Widget */}
            <div className="glass rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-[340px] group hover:border-pink-500/20 transition-all duration-300">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                      <Sliders size={10} /> Control
                    </span>
                    <h3 className="text-lg font-extrabold text-white">Priority Triage</h3>
                  </div>
                  <div className="size-8 rounded-lg bg-white/5 flex items-center justify-center text-pink-400">
                    <Sliders size={16} />
                  </div>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Pinpoint urgent engineering blockers instantly. Filter boards by High, Medium, and Low priorities.
                </p>
              </div>

              {/* Priority Widget Simulator */}
              <div className="bg-slate-950/40 rounded-2xl border border-white/5 p-3.5 flex flex-col gap-2.5 mt-4">
                <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400">High Priority</span>
                  <span className="text-[10px] font-semibold text-slate-300">3 tasks urgent</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">Medium Priority</span>
                  <span className="text-[10px] font-semibold text-slate-300">8 tasks pending</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 border border-white/5">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400">Low Priority</span>
                  <span className="text-[10px] font-semibold text-slate-300">14 tasks normal</span>
                </div>
              </div>
            </div>

            {/* Bento Card 4: Sprint Calendar & Timelines (Double Column) */}
            <div className="md:col-span-2 glass rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-[340px] relative overflow-hidden group">
              <div className="absolute inset-0 bg-radial-gradient from-sky-500/5 to-transparent pointer-events-none" />
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                      <Calendar size={10} /> Scheduling
                    </span>
                    <h3 className="text-lg font-extrabold text-white">Sprints Calendar</h3>
                  </div>
                  <div className="size-8 rounded-lg bg-white/5 flex items-center justify-center text-sky-400">
                    <Calendar size={16} />
                  </div>
                </div>
                <p className="text-slate-400 text-xs max-w-md leading-relaxed mb-4">
                  Schedule task due dates, monitor sprint milestones, and track deadline pacing with dynamic time filters.
                </p>
              </div>

              {/* Sprints Calendar Simulator */}
              <div className="bg-slate-950/60 rounded-2xl border border-white/5 p-4 flex-1 grid grid-cols-7 gap-2 text-center text-[10px] items-center">
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day, idx) => (
                  <span key={idx} className="font-bold text-slate-500 uppercase">{day}</span>
                ))}
                
                {[...Array(14)].map((_, idx) => {
                  const dayNum = idx + 10;
                  const isDue = dayNum === 14 || dayNum === 21;
                  const isActive = dayNum === 19;
                  return (
                    <div 
                      key={idx} 
                      className={`py-2 rounded-lg border transition-all ${
                        isActive ? 'bg-indigo-600 border-indigo-400 text-white font-extrabold shadow-lg shadow-indigo-500/20' :
                        isDue ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 font-bold' :
                        'bg-white/5 border-white/5 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      {dayNum}
                      {isDue && <span className="block text-[6px] text-rose-400 uppercase font-black tracking-wider">Due</span>}
                      {isActive && <span className="block text-[6px] text-indigo-200 uppercase font-black tracking-wider">Today</span>}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

        {/* Live Team Size Calculator Simulator */}
        <section id="calculator" className="py-16 rounded-3xl border border-white/10 bg-slate-950/40 relative overflow-hidden my-12 px-6 md:px-12">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-5 text-left">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full mb-6">
                <Sliders size={12} /> Team Capacity Calculator
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-white">
                Scale your sprints to match your team size.
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                Move the slider below to simulate your team workspace metrics. Watch the workload capacity and task metrics compute in real-time.
              </p>

              {/* Slider Input */}
              <div className="bg-slate-900/60 p-5 rounded-2xl border border-white/5">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs text-slate-400 font-bold uppercase">Workspace Members</span>
                  <span className="text-lg font-black text-indigo-400">{teamSize} developers</span>
                </div>
                <input 
                  type="range" 
                  min="3" 
                  max="50" 
                  value={teamSize}
                  onChange={(e) => setTeamSize(parseInt(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-bold uppercase">
                  <span>Small Squad (3)</span>
                  <span>Enterprise Squad (50)</span>
                </div>
              </div>
            </div>

            {/* Simulated Workspace Metrics */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-4">
                
                <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
                  <div className="size-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Monthly Capacity</h4>
                    <p className="text-3xl font-black text-white">{teamSize * 18} tasks</p>
                    <p className="text-[10px] text-indigo-400/80 font-bold mt-1">Based on {teamSize} active members</p>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
                  <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Live Channels</h4>
                    <p className="text-3xl font-black text-white">{Math.ceil(teamSize / 4)} active</p>
                    <p className="text-[10px] text-emerald-400/80 font-bold mt-1">Automated socket channels</p>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
                  <div className="size-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Sprint Lead Time</h4>
                    <p className="text-3xl font-black text-white">{Math.max(2, Math.floor(14 - teamSize / 5.5))} days</p>
                    <p className="text-[10px] text-rose-400/80 font-bold mt-1">Average feature turnaround</p>
                  </div>
                </div>

                <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
                  <div className="size-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center mb-4">
                    <Shield size={16} />
                  </div>
                  <div>
                    <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Server Threads</h4>
                    <p className="text-3xl font-black text-white">{Math.ceil(teamSize * 1.5)} socket.io</p>
                    <p className="text-[10px] text-sky-400/80 font-bold mt-1">Parallel websocket pipes</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* Tech Stack Integrations / Logos Section */}
        <section id="integrations" className="py-16 text-center">
          <div className="max-w-2xl mx-auto mb-10">
            <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest bg-pink-500/10 px-3 py-1 rounded-full">
              Full-Stack Architecture
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight mt-4 text-white">
              Built on the bleeding edge
            </h2>
            <p className="text-slate-400 text-xs mt-2">
              Our workspace is fueled by high-performance, real-time developer libraries.
            </p>
          </div>

          {/* Logo badging */}
          <div className="flex flex-wrap gap-4 justify-center items-center max-w-4xl mx-auto">
            {[
              { name: 'React 19', color: 'border-sky-500/25 bg-sky-500/5 text-sky-400' },
              { name: 'Socket.io', color: 'border-slate-500/25 bg-slate-500/5 text-slate-300' },
              { name: 'Redux Toolkit', color: 'border-violet-500/25 bg-violet-500/5 text-violet-400' },
              { name: 'Express Node', color: 'border-emerald-500/25 bg-emerald-500/5 text-emerald-400' },
              { name: 'MongoDB', color: 'border-green-500/25 bg-green-500/5 text-green-400' },
              { name: 'Tailwind CSS v4', color: 'border-cyan-500/25 bg-cyan-500/5 text-cyan-400' },
              { name: 'Vite 8 / Rolldown', color: 'border-amber-500/25 bg-amber-500/5 text-amber-400' },
            ].map((tech, idx) => (
              <span 
                key={idx} 
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold font-mono shadow-sm hover:scale-[1.03] transition-all cursor-default ${tech.color}`}
              >
                {tech.name}
              </span>
            ))}
          </div>
        </section>

        {/* Pricing / CTA Section */}
        <section className="py-16 text-center">
          <div className="glass rounded-3xl p-8 md:p-16 max-w-4xl mx-auto border border-white/5 relative overflow-hidden">
            <div className="absolute -top-24 -left-24 size-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 size-48 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <h2 className="text-3xl md:text-5xl font-black mb-6 text-white leading-tight">
              Boost your team velocity now.
            </h2>
            <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto mb-10 leading-relaxed">
              Create secure workspaces, assign priorities, run kanban cards, and join collaborative channels in 30 seconds.
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/signup" className="btn-primary px-8 py-4 font-bold rounded-xl shadow-xl hover:scale-[1.03] transition-transform text-sm">
                Sign Up For Free Workspace
              </Link>
              <Link to="/login" className="btn-secondary px-8 py-4 font-semibold rounded-xl hover:bg-white/10 transition-colors text-sm">
                Access Existing Workspace
              </Link>
            </div>
            
            <div className="mt-8 flex items-center justify-center gap-8 text-[11px] text-slate-500 font-bold uppercase flex-wrap">
              <span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-400" /> Free 14-day trial</span>
              <span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-400" /> No credit card required</span>
              <span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-400" /> Cancel anytime</span>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-16 max-w-3xl mx-auto border-t border-white/5">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight mb-3 text-white">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-xs">Got questions about the Bento Task Manager? We have answers.</p>
          </div>

          <div className="flex flex-col gap-4">
            {[
              {
                q: "Is it real-time? Will my team see updates instantly?",
                a: "Yes! The platform integrates Socket.io directly on the Node.js/Express backend. When tasks are added, moved across Kanban columns, or updated, all other team members in that workspace will see the changes instantly without refreshing."
              },
              {
                q: "How does project ownership work?",
                a: "Each project has a designated creator (Owner). The Owner can invite team members via emails, edit project configurations, delete tasks, and manage project credentials, while members can perform task sprints and join the project Chatroom."
              },
              {
                q: "What technologies are used in this stack?",
                a: "The project uses React 19, Redux Toolkit, and Tailwind CSS v4 on the frontend. The backend runs on Node.js/Express with MongoDB, authenticated via secure JWT tokens and connected to real-time clients using Socket.io."
              },
              {
                q: "Can I host this on Vercel and Render?",
                a: "Absolutely! The frontend is fully optimized for Vercel with output directories configured in vercel.json. The server can be deployed on Render, Heroku, or any Node.js environment."
              }
            ].map((faq, index) => (
              <div key={index} className="glass rounded-xl border border-white/5 overflow-hidden transition-all duration-300">
                <button 
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-slate-100 hover:bg-white/5 transition-colors"
                >
                  <span className="text-sm md:text-base text-slate-200">{faq.q}</span>
                  <ChevronDown 
                    size={16} 
                    className={`text-slate-400 transition-transform duration-300 ${openFaq === index ? 'rotate-180 text-indigo-400' : ''}`} 
                  />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-5 pt-1 text-slate-300 text-xs md:text-sm leading-relaxed border-t border-white/5 bg-slate-900/10">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Modern Detailed Footer */}
      <footer className="border-t border-white/10 bg-slate-950/40 relative z-10 py-12 mt-16 px-6 md:px-16 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 text-left">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-500 to-sky-400 text-white font-black grid place-content-center text-sm">
                T
              </div>
              <span className="text-sm font-bold text-slate-100 uppercase tracking-widest">Team Task Manager</span>
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed mb-6">
              A premium collaboration workspace built for agile engineering squads. Empowering developers to build, track, and ship high-fidelity products in real-time.
            </p>
            <div className="text-[10px] text-slate-500 font-medium">
              &copy; {new Date().getFullYear()} Team Task Manager Inc. All rights reserved.
            </div>
          </div>

          <div>
            <h4 className="text-slate-100 font-bold text-[11px] uppercase tracking-wider mb-4">Product</h4>
            <ul className="flex flex-col gap-2">
              <li><a href="#features" className="hover:text-slate-200 transition-colors">Features</a></li>
              <li><a href="#calculator" className="hover:text-slate-200 transition-colors">Interactive Calc</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Pricing Sprints</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Security Certs</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-100 font-bold text-[11px] uppercase tracking-wider mb-4">Integrations</h4>
            <ul className="flex flex-col gap-2">
              <li><a href="#" className="hover:text-slate-200 transition-colors">Socket.io</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Vercel Deploy</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Redux Store</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">JWT Auth</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-100 font-bold text-[11px] uppercase tracking-wider mb-4">Support & FAQ</h4>
            <ul className="flex flex-col gap-2">
              <li><a href="#faq" className="hover:text-slate-200 transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">System Status</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-slate-200 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
