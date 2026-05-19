import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { connectSocket, disconnectSocket, joinUserRoom } from './services/socket';
import { applyTheme, getInitialTheme, persistTheme } from './utils/theme';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Profile from './pages/Profile';
import Chat from './pages/Chat';
import NotFound from './pages/NotFound';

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
        <Route
          path="/chat"
          element={
            <PrivateRoute>
              <Chat theme={theme} onThemeToggle={handleThemeToggle} />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default App;
