import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { loginStart, loginSuccess, loginFailure } from '../store/authSlice';
import api from '../services/api';
import { Mail, Lock, User, Loader2, Check, X, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/common/ThemeToggle';

const passwordChecks = [
  { label: 'At least 6 characters', test: (p) => p.length >= 6 },
  { label: 'Contains uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'Contains a number', test: (p) => /[0-9]/.test(p) },
];


const Signup = ({ theme, onThemeToggle }) => {
  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onChange' });

  const watchedPassword = watch('password', '');

  const onSubmit = async (formData) => {
    dispatch(loginStart());
    try {
      const { data } = await api.post('/auth/signup', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role,
      });
      dispatch(loginSuccess(data));
      navigate('/dashboard');
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Signup failed'));
    }
  };

  const strengthScore = passwordChecks.filter((c) => c.test(watchedPassword)).length;
  const strengthLabel = strengthScore === 0 ? '' : strengthScore === 1 ? 'Weak' : strengthScore === 2 ? 'Medium' : 'Strong';
  const strengthColor = strengthScore <= 1 ? 'bg-rose-500' : strengthScore === 2 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="app-shell min-h-screen flex items-center justify-center px-4 py-12">
      {/* Theme Toggle Positioned Top-Right */}
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>

      <div className="app-orb size-72 bg-violet-500/35 top-8 -left-20"></div>
      <div className="app-orb size-80 bg-emerald-500/25 -bottom-16 -right-16 [animation-delay:1.6s]"></div>
      
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-md w-full glass p-8 md:p-10 rounded-3xl relative z-10 border border-white/10"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold heading-gradient mb-3">Create Account</h1>
          <p className="text-slate-400 text-sm">Join your team and stay productive</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-rose-500/15 border border-rose-400/30 text-rose-300 px-4 py-3 rounded-lg mb-6 text-sm"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
              <input
                type="text"
                className={`input pl-11 ${errors.name ? 'border-rose-400/60 focus:ring-rose-400/40' : ''}`}
                placeholder="John Doe"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
              />
            </div>
            {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
              <input
                type="email"
                className={`input pl-11 ${errors.email ? 'border-rose-400/60 focus:ring-rose-400/40' : ''}`}
                placeholder="name@company.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email' },
                })}
              />
            </div>
            {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input pl-11 pr-10 ${errors.password ? 'border-rose-400/60 focus:ring-rose-400/40' : ''}`}
                placeholder="••••••••"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Must be at least 6 characters' },
                  validate: {
                    hasUpper: (v) => /[A-Z]/.test(v) || 'Must contain an uppercase letter',
                    hasNumber: (v) => /[0-9]/.test(v) || 'Must contain a number',
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {watchedPassword && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${strengthColor}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${(strengthScore / 3) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${
                    strengthScore <= 1 ? 'text-rose-400' : strengthScore === 2 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {strengthLabel}
                  </span>
                </div>
                <div className="space-y-1">
                  {passwordChecks.map((check) => {
                    const passed = check.test(watchedPassword);
                    return (
                      <div key={check.label} className="flex items-center gap-2 text-xs">
                        {passed ? (
                          <Check size={12} className="text-emerald-400" />
                        ) : (
                          <X size={12} className="text-slate-500" />
                        )}
                        <span className={passed ? 'text-emerald-400' : 'text-slate-500'}>
                          {check.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
              <input
                type={showConfirm ? 'text' : 'password'}
                className={`input pl-11 pr-10 ${errors.confirmPassword ? 'border-rose-400/60 focus:ring-rose-400/40' : ''}`}
                placeholder="••••••••"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) => value === watchedPassword || 'Passwords do not match',
                })}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-rose-400 text-xs mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Role Selector */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Role</label>
            <div className="grid grid-cols-2 gap-4">
              <label className="cursor-pointer">
                <input type="radio" value="member" className="sr-only peer" defaultChecked {...register('role')} />
                <div className="py-2 px-4 rounded-lg border text-sm font-medium text-center transition-all bg-white/10 border-white/20 text-slate-200 hover:bg-white/15 peer-checked:bg-primary-500/20 peer-checked:border-primary-400/50 peer-checked:text-primary-300">
                  Team Member
                </div>
              </label>
              <label className="cursor-pointer">
                <input type="radio" value="admin" className="sr-only peer" {...register('role')} />
                <div className="py-2 px-4 rounded-lg border text-sm font-medium text-center transition-all bg-white/10 border-white/20 text-slate-200 hover:bg-white/15 peer-checked:bg-primary-500/20 peer-checked:border-primary-400/50 peer-checked:text-primary-300">
                  Project Admin
                </div>
              </label>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 mt-4 flex items-center justify-center"
            whileTap={{ scale: 0.97 }}
          >
            {loading ? <Loader2 className="animate-spin size-5 mr-2" /> : 'Create Account'}
          </motion.button>
        </form>

        <p className="text-center mt-8 text-slate-300 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-sky-300 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
