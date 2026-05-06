import { NavLink, useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/subjects', icon: '📚', label: 'Subjects' },
  { to: '/assignments', icon: '📋', label: 'Assignments' },
  { to: '/progress', icon: '📈', label: 'Progress' },
  { to: '/history', icon: '🕐', label: 'History' },
  { to: '/ai', icon: '🤖', label: 'AI Assistant' },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const name = localStorage.getItem('name') || 'User';
  const email = localStorage.getItem('email') || '';
  const initial = name.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    navigate('/login');
  };

  return (
    <div className="layout-wrapper">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <span className="sidebar-logo-text">AI Study</span>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Menu</span>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <span className="sidebar-section-label" style={{ marginTop: '16px' }}>Account</span>
          <button className="nav-item nav-item-logout" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            Logout
          </button>
        </nav>

        <div className="sidebar-profile">
          <div className="profile-avatar">{initial}</div>
          <div className="profile-info">
            <div className="profile-name">{name}</div>
            <div className="profile-email">{email}</div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
