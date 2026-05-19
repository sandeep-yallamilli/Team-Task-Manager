import React, { useState, useRef } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useSelector, useDispatch } from 'react-redux';
import { User, Mail, Shield, Calendar, Camera, Lock, Check, Loader2, Edit2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { loginSuccess } from '../store/authSlice';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = ({ theme, onThemeToggle }) => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Profile Details Form
  const {
    register: registerDetails,
    handleSubmit: handleDetailsSubmit,
    formState: { errors: detailsErrors },
  } = useForm({
    defaultValues: {
      name: user?.name,
    }
  });

  // Password Form
  const {
    register: registerPass,
    handleSubmit: handlePassSubmit,
    reset: resetPass,
    formState: { errors: passErrors },
    watch: watchPass,
  } = useForm();

  const newPassword = watchPass('newPassword', '');

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const onUpdateDetails = async (data) => {
    setLoading(true);
    try {
      const res = await api.put('/auth/updatedetails', data);
      dispatch(loginSuccess({ token: localStorage.getItem('token'), user: res.data.data }));
      setIsEditing(false);
      showMessage('success', 'Profile updated successfully!');
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const onUpdatePassword = async (data) => {
    setLoading(true);
    try {
      await api.put('/auth/updatepassword', data);
      setIsChangingPassword(false);
      resetPass();
      showMessage('success', 'Password changed successfully!');
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setLoading(true);
    try {
      // 1. Upload image
      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // 2. Update user profile with new avatar URL
      const avatarUrl = uploadRes.data.data;
      const res = await api.put('/auth/updatedetails', { avatar: avatarUrl });
      
      dispatch(loginSuccess({ token: localStorage.getItem('token'), user: res.data.data }));
      showMessage('success', 'Avatar updated successfully!');
    } catch (err) {
      showMessage('error', 'Failed to upload image');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="My Profile" theme={theme} onThemeToggle={onThemeToggle}>
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 ${
                message.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              }`}
            >
              <div className={`size-8 rounded-full flex items-center justify-center ${
                message.type === 'success' ? 'bg-emerald-500/20' : 'bg-rose-500/20'
              }`}>
                {message.type === 'success' ? <Check size={18} /> : <X size={18} />}
              </div>
              <p className="text-sm font-medium">{message.text}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="glass rounded-[2.5rem] overflow-hidden animate-fade-in border border-white/10 shadow-2xl">
          {/* Header/Banner */}
          <div className="h-40 bg-linear-to-r from-indigo-600 via-sky-500 to-emerald-500 relative">
             <div className="absolute inset-0 bg-black/10"></div>
          </div>
          
          <div className="px-6 md:px-12 pb-12">
            <div className="relative -mt-20 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="relative group shrink-0">
                <img 
                  src={user?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                  className="size-40 rounded-[2.5rem] border-8 border-[#0f172a] shadow-2xl object-cover transition-transform group-hover:scale-[1.02]" 
                  alt={user?.name} 
                />
                <button 
                  onClick={handleAvatarClick}
                  disabled={loading}
                  className="absolute bottom-2 right-2 size-12 bg-sky-500 text-white rounded-2xl shadow-xl flex items-center justify-center hover:bg-sky-400 transition-all active:scale-95 border-4 border-[#0f172a]"
                  title="Change Avatar"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*" 
                />
              </div>

              <div className="flex-1 md:mb-4">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-black text-slate-100 tracking-tight">{user?.name}</h1>
                  <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-[10px] font-black uppercase tracking-widest border border-sky-500/20">
                    {user?.role}
                  </span>
                </div>
                <p className="text-slate-400 flex items-center gap-2 font-medium">
                  <Mail size={16} className="text-slate-500" />
                  {user?.email}
                </p>
              </div>

              <div className="flex items-center gap-3 md:mb-4">
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="btn-secondary rounded-2xl px-6"
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profile Information */}
              <div className="lg:col-span-2 space-y-8">
                {isEditing ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="surface p-8 rounded-3xl border border-white/5"
                  >
                    <h3 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
                      <Edit2 size={20} className="text-sky-400" />
                      Edit Details
                    </h3>
                    <form onSubmit={handleDetailsSubmit(onUpdateDetails)} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Full Name</label>
                        <input 
                          type="text" 
                          className={`input ${detailsErrors.name ? 'border-rose-500' : ''}`}
                          {...registerDetails('name', { required: 'Name is required' })}
                        />
                        {detailsErrors.name && <p className="text-rose-500 text-xs mt-1">{detailsErrors.name.message}</p>}
                      </div>
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="btn-primary w-full py-4 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 size={20} className="animate-spin" />}
                        Save Changes
                      </button>
                    </form>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="surface p-6 rounded-3xl border border-white/5 group hover:border-sky-500/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                          <User size={24} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</p>
                          <p className="text-slate-100 font-bold">{user?.name}</p>
                        </div>
                      </div>
                    </div>
                    <div className="surface p-6 rounded-3xl border border-white/5 group hover:border-indigo-500/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                          <Mail size={24} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</p>
                          <p className="text-slate-100 font-bold">{user?.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="surface p-6 rounded-3xl border border-white/5 group hover:border-emerald-500/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                          <Shield size={24} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Account Role</p>
                          <p className="text-slate-100 font-bold capitalize">{user?.role}</p>
                        </div>
                      </div>
                    </div>
                    <div className="surface p-6 rounded-3xl border border-white/5 group hover:border-rose-500/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400">
                          <Calendar size={24} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Member Since</p>
                          <p className="text-slate-100 font-bold">{new Date(user?.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Change Password Section */}
                <div className="surface p-8 rounded-3xl border border-white/5">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                      <Lock size={20} className="text-amber-400" />
                      Security & Password
                    </h3>
                    <button 
                      onClick={() => setIsChangingPassword(!isChangingPassword)}
                      className="text-sm font-bold text-sky-400 hover:text-sky-300"
                    >
                      {isChangingPassword ? 'Cancel' : 'Change Password'}
                    </button>
                  </div>

                  {isChangingPassword ? (
                    <motion.form 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      onSubmit={handlePassSubmit(onUpdatePassword)} 
                      className="space-y-6"
                    >
                      <div>
                        <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Current Password</label>
                        <input 
                          type="password" 
                          className="input" 
                          {...registerPass('currentPassword', { required: 'Current password is required' })}
                        />
                        {passErrors.currentPassword && <p className="text-rose-500 text-xs mt-1">{passErrors.currentPassword.message}</p>}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">New Password</label>
                          <input 
                            type="password" 
                            className="input" 
                            {...registerPass('newPassword', { 
                              required: 'New password is required',
                              minLength: { value: 6, message: 'Must be at least 6 characters' }
                            })}
                          />
                          {passErrors.newPassword && <p className="text-rose-500 text-xs mt-1">{passErrors.newPassword.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Confirm New Password</label>
                          <input 
                            type="password" 
                            className="input" 
                            {...registerPass('confirmPassword', { 
                              validate: value => value === newPassword || 'Passwords do not match'
                            })}
                          />
                          {passErrors.confirmPassword && <p className="text-rose-500 text-xs mt-1">{passErrors.confirmPassword.message}</p>}
                        </div>
                      </div>
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="btn-primary w-full py-4 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 size={20} className="animate-spin" />}
                        Update Security Credentials
                      </button>
                    </motion.form>
                  ) : (
                    <p className="text-slate-400 text-sm italic">
                      For your protection, we recommend changing your password every 90 days.
                    </p>
                  )}
                </div>
              </div>

              {/* Sidebar Info */}
              <div className="space-y-6">
                <div className="surface p-6 rounded-3xl border border-white/5 text-center">
                  <div className="size-20 bg-sky-500/10 rounded-full flex items-center justify-center text-sky-400 mx-auto mb-4 border border-sky-500/20">
                    <Check size={32} />
                  </div>
                  <h4 className="text-slate-100 font-bold mb-1">Account Verified</h4>
                  <p className="text-xs text-slate-500">Your account is fully secured and verified.</p>
                </div>

                <div className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3">
                    <Shield size={40} className="text-sky-500/10" />
                  </div>
                  <h4 className="text-slate-100 font-bold mb-4">Privacy Policy</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    We take your privacy seriously. Your data is encrypted and stored securely. We never share your personal information with third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Profile;
