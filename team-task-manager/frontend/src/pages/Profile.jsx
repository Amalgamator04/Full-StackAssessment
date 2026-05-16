import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  const initials = user?.username?.slice(0, 2).toUpperCase() || '?'

  return (
    <div className="page">
      <header className="page-header">
        <h1>Profile</h1>
        <p className="page-subtitle">Your account details and role.</p>
      </header>

      <section className="profile-section">
        <div className="card profile-card">
          <div className="profile-header">
            <span className="profile-avatar-large">{initials}</span>
            <div className="profile-header-info">
              <h2>{user?.username}</h2>
              <p>{user?.email}</p>
              <span className="role-badge" style={{ marginTop: '0.5rem' }}>
                {user?.role}
              </span>
            </div>
          </div>
          <div className="profile-body">
            <div className="profile-row">
              <span className="profile-label">Username</span>
              <span className="profile-value">{user?.username}</span>
            </div>
            <div className="profile-row">
              <span className="profile-label">Email</span>
              <span className="profile-value">{user?.email}</span>
            </div>
            <div className="profile-row">
              <span className="profile-label">Role</span>
              <span className="profile-value">{user?.role}</span>
            </div>
            <div className="profile-row">
              <span className="profile-label">Member since</span>
              <span className="profile-value">
                {user?.date_joined
                  ? new Date(user.date_joined).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
