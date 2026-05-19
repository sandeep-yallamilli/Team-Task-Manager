import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import api from '../services/api';
import { 
  Briefcase, 
  CheckSquare, 
  Clock, 
  AlertCircle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Target
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, trend, bgColor, textColor }) => (
  <div className="metric-card">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-xl ${bgColor} border border-white/10 flex items-center justify-center`}>
        <Icon size={24} className={textColor} />
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-sm font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-slate-100 tracking-tight">{value}</p>
  </div>
);

const ProgressBar = ({ label, progress, color, subtitle }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
      <div>
        <p className="text-sm font-semibold text-slate-200">{label}</p>
        <p className="text-[10px] text-slate-500">{subtitle}</p>
      </div>
      <p className="text-sm font-bold text-slate-100">{progress}%</p>
    </div>
    <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className={`h-full rounded-full ${color}`}
      ></motion.div>
    </div>
  </div>
);

const Dashboard = ({ theme, onThemeToggle }) => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activitiesRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/activities')
        ]);
        setStats(statsRes.data.data);
        setActivities(activitiesRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#38bdf8', '#f59e0b', '#10b981', '#8b5cf6', '#f43f5e'];

  if (loading) {
    return (
      <AppLayout title="Overview" theme={theme} onThemeToggle={onThemeToggle}>
        <div className="flex items-center justify-center h-[80vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="size-16 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin"></div>
            <p className="text-slate-400 font-medium animate-pulse">Building your dashboard...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Overview" theme={theme} onThemeToggle={onThemeToggle}>
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Projects" 
            value={stats?.summary?.totalProjects || 0} 
            icon={Briefcase} 
            bgColor="bg-sky-500/20"
            textColor="text-sky-400"
            trend={12}
          />
          <StatCard 
            title="Active Tasks" 
            value={stats?.summary?.pendingTasks || 0} 
            icon={CheckSquare} 
            bgColor="bg-amber-500/20"
            textColor="text-amber-400"
            trend={-5}
          />
          <StatCard 
            title="Completed" 
            value={stats?.summary?.completedTasks || 0} 
            icon={Clock} 
            bgColor="bg-emerald-500/20"
            textColor="text-emerald-400"
            trend={24}
          />
          <StatCard 
            title="Overdue" 
            value={stats?.summary?.overdueTasks || 0} 
            icon={AlertCircle} 
            bgColor="bg-rose-500/20"
            textColor="text-rose-400"
            trend={2}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Productivity Trends - Area Chart */}
          <div className="lg:col-span-2 glass p-6 md:p-8 rounded-2xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="text-emerald-400" size={20} />
                  Productivity Trends
                </h3>
                <p className="text-slate-400 text-xs mt-1">Tasks completed over the last 14 days</p>
              </div>
              <div className="flex items-center gap-2 text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full text-xs font-bold border border-sky-500/20">
                Live
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.charts?.productivityTrends || []}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                  <XAxis 
                    dataKey="label" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      color: '#f8fafc',
                      backdropFilter: 'blur(8px)',
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' 
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#0ea5e9" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorTrend)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Project Progress */}
          <div className="glass p-6 md:p-8 rounded-2xl flex flex-col">
            <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
              <Target className="text-rose-400" size={20} />
              Project Progress
            </h3>
            <div className="space-y-6 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
              {stats?.charts?.projectProgress?.length > 0 ? (
                stats.charts.projectProgress.map((project, idx) => (
                  <ProgressBar 
                    key={project._id}
                    label={project.name}
                    progress={project.progress}
                    subtitle={`${project.completed} of ${project.total} tasks completed`}
                    color={idx % 2 === 0 ? "bg-sky-500" : "bg-indigo-500"}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 opacity-40">
                  <Briefcase size={40} className="mb-3" />
                  <p className="text-sm">No project data</p>
                </div>
              )}
            </div>
            <button className="mt-auto w-full py-3 text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors border-t border-white/5 pt-4">
              View All Projects
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution - Pie Chart */}
          <div className="glass p-6 md:p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-slate-100 mb-8 flex items-center gap-2">
              <CheckSquare className="text-amber-400" size={20} />
              Task Distribution
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="h-48 w-48 relative shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats?.charts?.status || []}
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={8}
                      dataKey="count"
                      stroke="none"
                    >
                      {(stats?.charts?.status || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-1 gap-4 w-full">
                {(stats?.charts?.status || []).map((entry, index) => (
                  <div key={entry._id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="size-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-sm font-medium text-slate-300 capitalize">{entry._id}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-100">{entry.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Admin: Tasks Per User / Member: Recent Activities */}
          {user?.role === 'admin' ? (
            <div className="glass p-6 md:p-8 rounded-2xl">
              <h3 className="text-lg font-bold text-slate-100 mb-8 flex items-center gap-2">
                <Users className="text-violet-400" size={20} />
                Team Workload
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.charts?.tasksPerUser || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#ffffff08" />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      width={80}
                    />
                    <Tooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        color: '#f8fafc'
                      }}
                    />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="glass p-6 md:p-8 rounded-2xl flex flex-col">
              <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
                <TrendingUp className="text-sky-400" size={20} />
                Your Activity
              </h3>
              <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                <ActivityFeed activities={activities.slice(0, 5)} />
              </div>
            </div>
          )}
        </div>

        {/* Full Activity Feed */}
        <div className="mt-8 glass p-6 md:p-8 rounded-2xl mb-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-100">Live Activity Feed</h3>
            <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold uppercase animate-pulse">
              <div className="size-1.5 rounded-full bg-emerald-400"></div>
              Real-time
            </div>
          </div>
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
