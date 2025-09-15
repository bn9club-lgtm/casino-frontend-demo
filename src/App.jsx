import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './components/LoginPage.jsx';
import RegisterPage from './components/RegisterPage.jsx';
import PlayerDashboard from './components/PlayerDashboard.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import NotificationSystem from './components/NotificationSystem.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { useUser } from './contexts/UserContext.jsx';

function App() {
  const { currentUser } = useUser();

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/player" element={<PlayerDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
        <NotificationSystem />
      </Router>
    </ErrorBoundary>
  );
}

export default App;

