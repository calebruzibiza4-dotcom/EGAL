import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import ReportForm from './pages/ReportForm';
import ReportsList from './pages/ReportsList';
import Help from './pages/Help';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Analytics from './pages/Analytics';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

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

        <button
          className={`nav-toggle ${menuOpen ? 'open' : ''}`}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`site-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/report" onClick={() => setMenuOpen(false)}>
            Report
          </NavLink>
          <NavLink to="/reports" onClick={() => setMenuOpen(false)}>
            Cases
          </NavLink>
          <NavLink to="/help" onClick={() => setMenuOpen(false)}>
            Help
          </NavLink>
          <NavLink to="/admin/login" onClick={() => setMenuOpen(false)}>
            Portal
          </NavLink>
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
