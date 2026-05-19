import React, { useRef, useState, useEffect } from 'react';
import { X, MessageSquare, Clock, Send, Paperclip, Download, Loader2, Trash2, Camera, Calendar, Flag, User, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

const TaskDetailsModal = ({ isOpen, onClose, task, onTaskUpdate }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isOpen && task) {
      fetchComments();
    }
  }, [isOpen, task]);

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const { data } = await api.get(`/tasks/${task._id}/comments`);
      setComments(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/tasks/${task._id}/comments`, { text: newComment });
      setComments((prev) => [data.data, ...prev]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${task._id}`);
        onTaskUpdate({ _id: task._id, deleted: true });
        onClose();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const { data: uploadRes } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const newAttachment = {
        originalName: file.name,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        url: uploadRes.data,
        uploadedBy: user?.id || user?._id,
        uploadedAt: new Date().toISOString()
      };

      const updatedTask = {
        ...task,
        attachments: [...(task.attachments || []), newAttachment]
      };

      await api.put(`/tasks/${task._id}`, { attachments: updatedTask.attachments });
      onTaskUpdate(updatedTask);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen || !task) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="glass rounded-[2.5rem] w-full max-w-3xl h-[90vh] shadow-2xl flex flex-col border border-white/10 overflow-hidden"
        >
          {/* Header */}
          <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-4">
              <div className={`size-12 rounded-2xl flex items-center justify-center border ${
                task.priority === 'high' ? 'bg-rose-500/20 text-rose-400 border-rose-500/20' : 
                task.priority === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/20' : 
                'bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
              }`}>
                <Flag size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{task.status.replace('-', ' ')}</span>
                  <span className="text-slate-700 text-xs">•</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-sky-400">{task.priority} Priority</span>
                </div>
                <h2 className="text-2xl font-black text-slate-100 tracking-tight leading-none">{task.title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user?.role === 'admin' && (
                <button 
                  onClick={handleDelete}
                  className="size-10 flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
                >
                  <Trash2 size={20} />
                </button>
              )}
              <button onClick={onClose} className="size-10 flex items-center justify-center text-slate-500 hover:text-slate-100 hover:bg-white/10 rounded-xl transition-all">
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Main Column */}
              <div className="lg:col-span-2 space-y-10">
                
                {/* Description */}
                <div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Task Objective</h3>
                  <div className="surface p-6 rounded-3xl border border-white/5 bg-white/2">
                    <p className="text-slate-300 leading-relaxed text-sm">
                      {task.description}
                    </p>
                  </div>
                </div>

                {/* Attachments Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Attachments</h3>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] font-bold text-sky-400 hover:text-sky-300 uppercase tracking-widest"
                    >
                      {uploading ? 'Uploading...' : '+ Add File'}
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {task.attachments?.map((file, idx) => (
                      <a 
                        key={idx} 
                        href={file.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="surface p-4 rounded-2xl border border-white/5 flex items-center gap-3 hover:bg-white/5 transition-all group"
                      >
                        <div className="size-10 bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-400 group-hover:bg-sky-500/20">
                          {file.mimeType?.includes('image') ? <Camera size={18} /> : <Paperclip size={18} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate">{file.originalName}</p>
                          <p className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <Download size={14} className="text-slate-500 group-hover:text-slate-100" />
                      </a>
                    ))}
                    {!task.attachments?.length && (
                      <div className="sm:col-span-2 py-8 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center gap-2 opacity-40">
                         <Paperclip size={24} className="text-slate-500" />
                         <span className="text-[10px] font-bold uppercase tracking-widest">No files attached</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Comments Thread */}
                <div>
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    Discussion
                    <div className="h-px flex-1 bg-white/5"></div>
                  </h3>
                  <div className="space-y-6 mb-8">
                    {comments.map((comment, idx) => (
                      <div key={idx} className="flex gap-4">
                        <img 
                          src={comment.user?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                          className="size-10 rounded-2xl object-cover border border-white/10" 
                          alt="User" 
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-100">{comment.user?.name}</span>
                            <span className="text-[10px] text-slate-500 font-medium">
                               {new Date(comment.createdAt).toLocaleDateString()} at {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="surface p-4 rounded-2xl rounded-tl-none border border-white/5 text-sm text-slate-300 leading-relaxed shadow-sm">
                            {comment.text}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddComment} className="relative">
                    <textarea 
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Type your message..."
                      className="input min-h-[100px] py-4 pr-14 resize-none"
                    />
                    <button 
                      type="submit"
                      disabled={submitting || !newComment.trim()}
                      className="absolute right-3 bottom-3 size-10 bg-sky-500 text-white rounded-xl flex items-center justify-center hover:bg-sky-400 transition-all active:scale-95 shadow-lg shadow-sky-500/20"
                    >
                      {submitting ? <Loader2 className="animate-spin size-5" /> : <Send size={18} />}
                    </button>
                  </form>
                </div>
              </div>

              {/* Sidebar Column */}
              <div className="space-y-8">
                <div className="surface p-6 rounded-3xl border border-white/5">
                   <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Task Details</h4>
                   <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                          <User size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Assignee</p>
                          <p className="text-sm font-bold text-slate-100">{task.assignedTo?.name || 'Unassigned'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-400">
                          <Clock size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Due Date</p>
                          <p className="text-sm font-bold text-slate-100">{new Date(task.dueDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                          <Briefcase size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Project</p>
                          <p className="text-sm font-bold text-slate-100">{task.project?.name || 'Internal'}</p>
                        </div>
                      </div>
                   </div>
                </div>

                <div className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3">
                    <Clock size={40} className="text-amber-500/10 -rotate-12" />
                  </div>
                  <h4 className="text-slate-100 font-bold mb-2">Reminder</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    This task is set to be completed by the due date. Real-time notifications will be sent to the team.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TaskDetailsModal;
