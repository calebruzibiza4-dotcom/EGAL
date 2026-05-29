import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../api';

function AdminLogin() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await adminLogin(credentials);
      localStorage.setItem('adminToken', result.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-login">
      <div className="page-card login-card">
        <h2>Admin Portal Login</h2>
        <p>Sign in to manage reports and review case status.</p>

        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input name="username" value={credentials.username} onChange={handleChange} required />
          </label>
          <label>
            Password
            <input name="password" value={credentials.password} onChange={handleChange} type="password" required />
          </label>

          <button className="btn primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          {error && <div className="alert error">{error}</div>}
        </form>
      </div>
    </section>
  );
}

export default AdminLogin;
