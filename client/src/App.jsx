import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import ReportForm from './pages/ReportForm';
import ReportsList from './pages/ReportsList';
import Help from './pages/Help';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Analytics from './pages/Analytics';

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">🛡️</span>
          <div>
            <h1>EqualSupport</h1>
            <p>Secure reporting for equality and justice.</p>
          </div>
        </div>
        <nav className="site-nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/report">Report</NavLink>
          <NavLink to="/reports">Cases</NavLink>
          <NavLink to="/help">Help</NavLink>
          <NavLink to="/admin/login">Portal</NavLink>
        </nav>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportForm />} />
          <Route path="/reports" element={<ReportsList />} />
          <Route path="/help" element={<Help />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/analytics" element={<Analytics />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <p>© {new Date().getFullYear()} EqualSupport. Advancing justice through secure reporting.</p>
      </footer>
    </div>
  );
}

export default App;
