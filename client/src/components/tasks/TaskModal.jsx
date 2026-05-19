import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Calendar, User, Flag, Loader2, AlertCircle, Briefcase, ChevronDown, MessageSquare, Camera } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const TaskModal = ({ isOpen, onClose, task, onTaskSaved }) => {
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const selectedProjectId = watch('project');

  useEffect(() => {
    if (isOpen) {
      fetchProjects();
      if (task) {
        reset({
          title: task.title,
          description: task.description,
          project: task.project?._id || task.project,
          assignedTo: task.assignedTo?._id || task.assignedTo,
          priority: task.priority,
          status: task.status,
          dueDate: new Date(task.dueDate).toISOString().split('T')[0],
        });
        fetchMembers(task.project?._id || task.project);
      } else {
        reset({
          title: '',
          description: '',
          project: '',
          assignedTo: '',
          priority: 'medium',
          status: 'todo',
          dueDate: new Date().toISOString().split('T')[0],
        });
        setMembers([]);
      }
    }
  }, [isOpen, task, reset]);

  useEffect(() => {
    if (selectedProjectId) {
      fetchMembers(selectedProjectId);
    }
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const { data } = await api.get('/projects');
      setProjects(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchMembers = async (projectId) => {
    if (!projectId) return;
    try {
      const { data } = await api.get(`/projects`);
      const project = data.data.find(p => p._id === projectId);
      if (project) {
        setMembers(project.members || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    setServerError('');

    try {
      let response;
      if (task) {
        response = await api.put(`/tasks/${task._id}`, formData);
      } else {
        response = await api.post('/tasks', formData);
      }
      onTaskSaved(response.data.data);
      onClose();
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass rounded-5xl w-full max-w-2xl shadow-2xl overflow-hidden border border-white/10 flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="size-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                  <CheckSquare size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-100 tracking-tight">
                    {task ? 'Edit Task Details' : 'Create New Task'}
                  </h2>
                  <p className="text-xs text-slate-400">Set objectives and assign team members</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={20} className="text-slate-400 hover:text-slate-100" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {serverError && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-400 text-sm">
                  <AlertCircle size={18} />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Task Title</label>
                <input
                  {...register('title', { required: 'Title is required' })}
                  className={`input h-12 ${errors.title ? 'border-rose-500/50' : ''}`}
                  placeholder="What needs to be done?"
                />
                {errors.title && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
                <textarea
                  {...register('description', { required: 'Description is required' })}
                  className={`input min-h-[120px] py-4 ${errors.description ? 'border-rose-500/50' : ''}`}
                  placeholder="Provide more context about this task..."
                />
                {errors.description && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Project</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
                    <select
                      {...register('project', { required: 'Project is required' })}
                      className={`input pl-10 h-12 appearance-none ${errors.project ? 'border-rose-500/50' : ''}`}
                    >
                      <option value="">Select Project</option>
                      {projects.map(p => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 size-4 pointer-events-none" />
                  </div>
                  {errors.project && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.project.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Assigned To</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
                    <select
                      {...register('assignedTo', { required: 'Assignee is required' })}
                      className={`input pl-10 h-12 appearance-none ${errors.assignedTo ? 'border-rose-500/50' : ''}`}
                      disabled={!selectedProjectId}
                    >
                      <option value="">Select Assignee</option>
                      {members.map(m => (
                        <option key={m._id} value={m._id}>{m.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 size-4 pointer-events-none" />
                  </div>
                  {errors.assignedTo && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.assignedTo.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Priority</label>
                  <div className="relative">
                    <Flag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
                    <select
                      {...register('priority')}
                      className="input pl-10 h-12 appearance-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 size-4 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Status</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 size-4 border-2 border-slate-500 rounded-full"></div>
                    <select
                      {...register('status')}
                      className="input pl-10 h-12 appearance-none"
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 size-4 pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Due Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
                    <input
                      type="date"
                      {...register('dueDate', { required: 'Due date is required' })}
                      className={`input pl-10 h-12 ${errors.dueDate ? 'border-rose-500/50' : ''}`}
                    />
                  </div>
                  {errors.dueDate && <p className="text-rose-400 text-[10px] font-bold ml-1">{errors.dueDate.message}</p>}
                </div>
              </div>

              {/* Comments Section */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="shrink-0">Discussion & Comments</span>
                  <div className="h-px flex-1 bg-white/5"></div>
                </label>

                <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  {task?.comments?.length > 0 ? (
                    task.comments.map((comment, idx) => (
                      <div key={idx} className="flex gap-3">
                        <img 
                          src={comment.user?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                          className="size-8 rounded-lg object-cover border border-white/10" 
                          alt="User" 
                        />
                        <div className="flex-1 bg-white/5 p-3 rounded-2xl rounded-tl-none border border-white/5">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-sky-400">{comment.user?.name || 'User'}</span>
                            <span className="text-[9px] text-slate-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{comment.text}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-slate-500 italic text-center py-4">No comments yet. Start the conversation!</p>
                  )}
                </div>

                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Add a comment..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-4 pr-12 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:border-sky-500/50 transition-all"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        e.preventDefault();
                        const text = e.target.value;
                        e.target.value = '';
                        try {
                          await api.post(`/tasks/${task._id}/comments`, { text });
                          onTaskSaved(); // Refresh to show new comment
                        } catch (err) {
                          console.error('Failed to post comment', err);
                        }
                      }
                    }}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600">
                    <MessageSquare size={14} />
                  </div>
                </div>
              </div>

              {/* Attachments Section */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <span className="shrink-0">Task Attachments</span>
                  <div className="h-px flex-1 bg-white/5"></div>
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {task?.attachments?.map((file, idx) => (
                    <div key={idx} className="surface p-3 rounded-2xl border border-white/5 flex items-center justify-between group">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="size-8 bg-sky-500/10 rounded-lg flex items-center justify-center text-sky-400 shrink-0">
                          {file.mimeType.includes('image') ? <Camera size={16} /> : <Briefcase size={16} />}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-slate-200 truncate">{file.originalName}</p>
                          <p className="text-[10px] text-slate-500 uppercase">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <a 
                        href={file.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 text-slate-500 hover:text-sky-400 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <ChevronDown size={16} className="-rotate-90" />
                      </a>
                    </div>
                  ))}
                  
                  <div 
                    onClick={() => document.getElementById('task-file-upload').click()}
                    className="border-2 border-dashed border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 hover:border-sky-500/30 hover:bg-sky-500/5 transition-all cursor-pointer group"
                  >
                    <div className="size-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-500 group-hover:text-sky-400 transition-colors">
                      <Camera size={20} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-slate-400">Add Attachment</span>
                    <input 
                      id="task-file-upload"
                      type="file" 
                      className="hidden" 
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        
                        const formData = new FormData();
                        formData.append('image', file);
                        
                        try {
                          const { data: uploadRes } = await api.post('/upload', formData, {
                            headers: { 'Content-Type': 'multipart/form-data' }
                          });
                          
                          // Append to attachments
                          const newAttachment = {
                            originalName: file.name,
                            fileName: file.name,
                            mimeType: file.type,
                            size: file.size,
                            url: uploadRes.data
                          };
                          
                          // In a real app, we'd add this to form state
                          // For now, we update via the API directly if editing
                          if (task) {
                            await api.put(`/tasks/${task._id}`, {
                              attachments: [...(task.attachments || []), newAttachment]
                            });
                            onTaskSaved();
                          }
                        } catch (err) {
                          console.error('Upload failed', err);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-6 bg-white/5 p-6 rounded-4xl border border-white/5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 btn-secondary h-12 order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-2 btn-primary h-12 order-1 sm:order-2 shadow-lg shadow-sky-500/20"
                >
                  {submitting ? <Loader2 size={20} className="animate-spin" /> : <CheckSquare size={20} />}
                  <span>{task ? 'Update Task' : 'Create Task'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TaskModal;
