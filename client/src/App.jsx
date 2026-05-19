import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { connectSocket, disconnectSocket, joinUserRoom } from './services/socket';
import { applyTheme, getInitialTheme, persistTheme } from './utils/theme';

// Lazy-loaded pages for code-splitting
const Landing = React.lazy(() => import('./pages/Landing'));
const Login = React.lazy(() => import('./pages/Login'));
const Signup = React.lazy(() => import('./pages/Signup'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Projects = React.lazy(() => import('./pages/Projects'));
const Tasks = React.lazy(() => import('./pages/Tasks'));
const Profile = React.lazy(() => import('./pages/Profile'));
const Chat = React.lazy(() => import('./pages/Chat'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

// Loading fallback component
const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary, #0f172a)' }}>
    <div style={{ width: 40, height: 40, border: '3px solid rgba(99,102,241,0.3)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const App = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [theme, setTheme] = React.useState(getInitialTheme);

  React.useEffect(() => {
    if (isAuthenticated) {
      connectSocket();
      if (user?.id || user?._id) {
        joinUserRoom(user.id || user._id);
      }
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated, user?.id, user?._id]);

  // Sync auth state across tabs
  React.useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'token' && !e.newValue) {
        // If token is removed in another tab, log out here too
        window.location.reload();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  React.useEffect(() => {
    applyTheme(theme);
    persistTheme(theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Landing theme={theme} onThemeToggle={handleThemeToggle} />} />
          <Route path="/login" element={<Login theme={theme} onThemeToggle={handleThemeToggle} />} />
          <Route path="/signup" element={<Signup theme={theme} onThemeToggle={handleThemeToggle} />} />
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard theme={theme} onThemeToggle={handleThemeToggle} />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/projects" 
            element={
              <PrivateRoute>
                <Projects theme={theme} onThemeToggle={handleThemeToggle} />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/tasks" 
            element={
              <PrivateRoute>
                <Tasks theme={theme} onThemeToggle={handleThemeToggle} />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/chat" 
            element={
              <PrivateRoute>
                <Chat theme={theme} onThemeToggle={handleThemeToggle} />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <Profile theme={theme} onThemeToggle={handleThemeToggle} />
              </PrivateRoute>
            } 
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
};

export default App;
