import React, { useEffect, useState, useCallback } from 'react';
import AppLayout from '../components/layout/AppLayout';
import api from '../services/api';
import socket from '../services/socket';
import { 
  Plus, 
  LayoutGrid, 
  List, 
  Filter, 
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Download
} from 'lucide-react';
import { useSelector } from 'react-redux';
import TaskBoard from '../components/tasks/TaskBoard';
import TaskModal from '../components/tasks/TaskModal';
import { motion, AnimatePresence } from 'framer-motion';

const Tasks = ({ theme, onThemeToggle }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('kanban'); // 'kanban' or 'list'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  
  // Filters and Pagination
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  
  const { user } = useSelector((state) => state.auth);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 12,
        search,
        status,
        priority,
      });
      const { data } = await api.get(`/tasks?${params.toString()}`);
      setTasks(data.data);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, priority]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 300); // Debounce search
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  useEffect(() => {
    socket.on('taskCreated', () => {
      fetchTasks();
    });

    socket.on('taskUpdated', (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t))
      );
    });

    socket.on('taskDeleted', (deletedTaskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== deletedTaskId));
    });

    return () => {
      socket.off('taskCreated');
      socket.off('taskUpdated');
      socket.off('taskDeleted');
    };
  }, [fetchTasks]);

  const handleTaskUpdate = (updatedTask) => {
    if (updatedTask.deleted) {
      setTasks(tasks.filter(t => t._id !== updatedTask._id));
    } else {
      setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t));
    }
  };

  const handleTaskSaved = () => {
    fetchTasks();
  };

  const handleAddTask = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const clearFilters = () => {
    setStatus('');
    setPriority('');
    setSearch('');
    setPage(1);
  };

  const exportToCSV = () => {
    if (!tasks || tasks.length === 0) return;
    
    const headers = ['Title', 'Project', 'Status', 'Priority', 'Due Date', 'Assigned To'];
    const csvContent = [
      headers.join(','),
      ...tasks.map(t => [
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.project?.name || ''}"`,
        t.status,
        t.priority,
        new Date(t.dueDate).toLocaleDateString(),
        `"${t.assignedTo?.name || 'Unassigned'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `tasks_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppLayout title="Tasks" theme={theme} onThemeToggle={onThemeToggle}>
      <div className="p-4 md:p-8">
        {/* Header and Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="relative group max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
              <input
                type="text"
                placeholder="Search tasks..."
                className="input pl-10"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-secondary flex items-center justify-center gap-2 ${showFilters ? 'bg-primary-100 border-primary-300 text-primary-700' : ''}`}
            >
              <Filter size={18} />
              <span>Filters</span>
              {(status || priority) && <div className="size-2 rounded-full bg-primary-500"></div>}
            </button>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="bg-white/10 border border-white/10 p-1 rounded-xl flex backdrop-blur-sm">
              <button 
                onClick={() => setView('kanban')}
                className={`p-2 rounded-lg transition-all ${view === 'kanban' ? 'bg-white/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button 
                onClick={() => setView('list')}
                className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-white/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <List size={20} />
              </button>
            </div>
            
            <button 
              onClick={exportToCSV}
              className="btn-secondary flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10"
              title="Export to CSV"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Export</span>
            </button>

            {user?.role === 'admin' && (
              <button onClick={handleAddTask} className="btn-primary flex items-center gap-2">
                <Plus size={20} />
                <span className="hidden sm:inline">Add Task</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="glass p-6 rounded-2xl flex flex-wrap items-end gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Status</label>
                  <select 
                    className="input min-w-[160px]"
                    value={status}
                    onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                  >
                    <option value="">All Status</option>
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                  <select 
                    className="input min-w-[160px]"
                    value={priority}
                    onChange={(e) => { setPriority(e.target.value); setPage(1); }}
                  >
                    <option value="">All Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <button 
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-2 ml-auto"
                >
                  <X size={16} />
                  <span>Clear All Filters</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="min-h-[500px]">
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <Loader2 className="animate-spin text-sky-400 size-12" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-96 text-center">
              <div className="size-20 bg-white/5 rounded-3xl flex items-center justify-center text-slate-500 mb-6 border border-white/10">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">No tasks found</h3>
              <p className="text-slate-400 max-w-sm">
                Try adjusting your search or filters to find what you're looking for.
              </p>
            </div>
          ) : view === 'kanban' ? (
            <TaskBoard tasks={tasks} onTaskUpdate={handleTaskUpdate} />
          ) : (
            <div className="glass overflow-x-auto rounded-2xl">
                <table className="w-full text-left min-w-[800px]">
                    <thead className="bg-white/5 border-b border-white/10">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Task</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Priority</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Due Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {tasks.map((task) => (
                            <tr key={task._id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">{task.title}</div>
                                    <div className="text-xs text-slate-500">{task.project?.name}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                        task.status === 'done' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                        task.status === 'in-progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                        'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                                    }`}>
                                        {task.status.replace('-', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`flex items-center gap-1.5 text-xs font-medium ${
                                        task.priority === 'high' ? 'text-rose-400' :
                                        task.priority === 'medium' ? 'text-amber-400' :
                                        'text-emerald-400'
                                    }`}>
                                        <div className={`size-1.5 rounded-full ${
                                            task.priority === 'high' ? 'bg-rose-500' :
                                            task.priority === 'medium' ? 'bg-amber-500' :
                                            'bg-emerald-500'
                                        }`}></div>
                                        {task.priority}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-400">
                                    {new Date(task.dueDate).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={task.assignedTo?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} className="size-8 rounded-full border border-white/10" />
                                        <span className="text-sm text-slate-300">{task.assignedTo?.name}</span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-12">
            <button 
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-slate-100 disabled:opacity-30 transition-all hover:bg-white/10"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`size-10 rounded-xl font-bold text-sm transition-all ${
                    page === i + 1 
                      ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' 
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-100 border border-white/10'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-slate-100 disabled:opacity-30 transition-all hover:bg-white/10"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedTask}
        onTaskSaved={handleTaskSaved}
      />
    </AppLayout>
  );
};

export default Tasks;
