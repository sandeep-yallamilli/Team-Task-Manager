import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { loginStart, loginSuccess, loginFailure } from '../store/authSlice';
import api from '../services/api';
import { Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/common/ThemeToggle';

const Login = ({ theme, onThemeToggle }) => {
  const { loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (formData) => {
    dispatch(loginStart());
    try {
      const { data } = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password,
      });
      dispatch(loginSuccess(data));
      navigate('/dashboard');
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed'));
    }
  };

  return (
    <div className="app-shell min-h-screen flex items-center justify-center px-4">
      {/* Theme Toggle Positioned Top-Right */}
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>

      <div className="app-orb size-80 bg-indigo-500/40 -top-24 -left-24"></div>
      <div className="app-orb size-72 bg-sky-500/35 -bottom-16 -right-20 [animation-delay:1.4s]"></div>
      
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-md w-full glass p-8 md:p-10 rounded-3xl relative z-10 border border-white/10"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold heading-gradient mb-3">Welcome Back</h1>
          <p className="text-slate-400 text-sm">Sign in to manage your team workspace</p>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input pl-11 pr-10 ${errors.password ? 'border-rose-400/60 focus:ring-rose-400/40' : ''}`}
                placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 flex items-center justify-center"
            whileTap={{ scale: 0.97 }}
          >
            {loading ? <Loader2 className="animate-spin size-5 mr-2" /> : 'Sign In'}
          </motion.button>
        </form>

        <p className="text-center mt-8 text-slate-300 text-sm">
          Don't have an account?{' '}
          <Link to="/signup" className="text-sky-300 font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
