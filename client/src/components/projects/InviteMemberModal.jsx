import React, { useState } from 'react';
import { X, UserPlus, Mail, Loader2, AlertCircle, Trash2, Shield } from 'lucide-react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const InviteMemberModal = ({ isOpen, onClose, project, onMemberAdded }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const { data } = await api.post(`/projects/${project._id}/members`, { email });
      setSuccess(true);
      setEmail('');
      if (onMemberAdded) onMemberAdded(data.data);
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to invite member');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member from the project?')) return;
    
    setRemovingId(userId);
    try {
      const { data } = await api.delete(`/projects/${project._id}/members/${userId}`);
      if (onMemberAdded) onMemberAdded(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove member');
    } finally {
      setRemovingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass rounded-3xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-sky-500/20 rounded-2xl flex items-center justify-center text-sky-400 border border-sky-500/20">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 tracking-tight">Team Management</h2>
              <p className="text-xs text-slate-400">Project: {project.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-all">
            <X size={20} className="text-slate-400 hover:text-slate-100" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
          {/* Invite Form */}
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Add New Member</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-400 text-sm animate-shake">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-400 text-sm">
                  <UserPlus size={18} />
                  <span>Member added successfully!</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
                  <input
                    type="email"
                    required
                    className="input pl-10"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-6 whitespace-nowrap"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                  <span>Invite</span>
                </button>
              </div>
            </form>
          </section>

          {/* Members List */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Members ({project.members?.length})</h3>
            </div>
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {project.members?.map((member) => {
                  const isOwner = project.admin === member._id || project.admin?._id === member._id;
                  return (
                    <motion.div 
                      key={member._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative">
                          <img 
                            src={member.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                            alt={member.name}
                            className="size-10 rounded-full border border-white/10 object-cover"
                          />
                          {isOwner && (
                            <div className="absolute -top-1 -right-1 size-4 bg-amber-500 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-lg">
                              <Shield size={8} className="text-white fill-current" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-100 truncate">{member.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{member.email}</p>
                        </div>
                      </div>
                      
                      {!isOwner && (
                        <button 
                          onClick={() => handleRemoveMember(member._id)}
                          disabled={removingId === member._id}
                          className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50"
                          title="Remove from project"
                        >
                          {removingId === member._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </section>
        </div>

        <div className="p-4 bg-white/5 border-t border-white/10 text-center">
          <p className="text-[10px] text-slate-500">
            Added members can view projects and update task statuses.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default InviteMemberModal;
