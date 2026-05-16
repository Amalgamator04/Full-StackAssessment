import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `nav-link${isActive ? ' nav-link-active' : ''}`

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : '?'

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="navbar-logo">TT</span>
          Team Task Manager
        </div>

        <div className="navbar-right">
          <div className="navbar-links">
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/projects" className={linkClass}>Projects</NavLink>
            <NavLink to="/tasks" className={linkClass}>Tasks</NavLink>
            <NavLink to="/work-report" className={linkClass}>Work Report</NavLink>
            <NavLink to="/profile" className={linkClass}>Profile</NavLink>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
          {user && (
            <div className="navbar-user">
              <span className="navbar-avatar">{initials}</span>
              <div>
                <div className="navbar-username">{user.username}</div>
                <span className="role-badge">{user.role}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
