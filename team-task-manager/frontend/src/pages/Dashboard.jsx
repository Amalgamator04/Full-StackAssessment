import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const STAT_CONFIG = [
  { key: 'total_tasks', label: 'Total Tasks', color: 'blue', icon: '◫' },
  { key: 'completed_tasks', label: 'Completed', color: 'green', icon: '✓' },
  { key: 'pending_tasks', label: 'Pending', color: 'yellow', icon: '○' },
  { key: 'overdue_tasks', label: 'Overdue', color: 'red', icon: '!' },
]

const PRIORITY_CLASS = { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high' }

function TaskListItem({ task }) {
  return (
    <Link to="/tasks" className="dashboard-task-item">
      <div className="dashboard-task-main">
        <span className="dashboard-task-title">{task.title}</span>
        <span className="dashboard-task-project">{task.project_title}</span>
      </div>
      <div className="dashboard-task-meta">
        <span className={`priority-badge ${PRIORITY_CLASS[task.priority]}`}>
          {task.priority}
        </span>
        <span className={`status-pill status-${task.status.replace(/\s/g, '-').toLowerCase()}`}>
          {task.status}
        </span>
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats/'), api.get('/tasks/')])
      .then(([statsRes, tasksRes]) => {
        setStats(statsRes.data)
        setTasks(tasksRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const progress = useMemo(() => {
    const total = stats?.total_tasks ?? 0
    const done = stats?.completed_tasks ?? 0
    const percent = total > 0 ? Math.round((done / total) * 100) : 0
    return { total, done, pending: stats?.pending_tasks ?? 0, percent }
  }, [stats])

  const recentTasks = useMemo(
    () => [...tasks].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5),
    [tasks],
  )

  const overdueTasks = useMemo(
    () => tasks.filter((t) => t.is_overdue && t.status !== 'Done').slice(0, 5),
    [tasks],
  )

  if (loading) {
    return (
      <div className="page-loading">
        <span className="loading-spinner" />
        Loading dashboard...
      </div>
    )
  }

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <h1>Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, <strong>{user?.username}</strong> — here&apos;s your workspace at a glance.
        </p>
      </header>

      <section className="stats-grid">
        {STAT_CONFIG.map((item) => (
          <article key={item.key} className={`stat-card stat-${item.color}`}>
            <div className="stat-card-top">
              <span className="stat-label">{item.label}</span>
              <span className={`stat-icon stat-icon-${item.color}`}>{item.icon}</span>
            </div>
            <span className="stat-value">{stats?.[item.key] ?? 0}</span>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="card panel-card progress-panel">
          <h2 className="section-title">Progress overview</h2>
          <p className="section-desc">Team completion rate across all tasks</p>
          <div className="progress-overview">
            <div
              className="progress-ring"
              style={{ '--progress': `${progress.percent}%` }}
            >
              <div className="progress-ring-inner">
                <span className="progress-ring-value">{progress.percent}%</span>
                <span className="progress-ring-label">Complete</span>
              </div>
            </div>
            <div className="progress-breakdown">
              <div className="progress-stat-row">
                <span className="progress-stat-dot progress-dot-done" />
                <span className="progress-stat-label">Completed</span>
                <span className="progress-stat-num">{progress.done}</span>
              </div>
              <div className="progress-stat-row">
                <span className="progress-stat-dot progress-dot-pending" />
                <span className="progress-stat-label">Pending</span>
                <span className="progress-stat-num">{progress.pending}</span>
              </div>
              <div className="progress-stat-row">
                <span className="progress-stat-dot progress-dot-total" />
                <span className="progress-stat-label">Total</span>
                <span className="progress-stat-num">{progress.total}</span>
              </div>
              <div className="progress-bar progress-bar-lg">
                <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
              </div>
            </div>
          </div>
        </article>

        <article className="card panel-card">
          <div className="panel-header">
            <div>
              <h2 className="section-title">Recent tasks</h2>
              <p className="section-desc">Latest activity on your board</p>
            </div>
            <Link to="/tasks" className="panel-link">View all</Link>
          </div>
          <div className="dashboard-task-list">
            {recentTasks.length === 0 ? (
              <p className="panel-empty">No tasks yet.</p>
            ) : (
              recentTasks.map((t) => <TaskListItem key={t.id} task={t} />)
            )}
          </div>
        </article>

        <article className="card panel-card panel-overdue">
          <div className="panel-header">
            <div>
              <h2 className="section-title">Overdue tasks</h2>
              <p className="section-desc">Needs attention before deadline</p>
            </div>
            <span className="overdue-count">{stats?.overdue_tasks ?? 0}</span>
          </div>
          <div className="dashboard-task-list">
            {overdueTasks.length === 0 ? (
              <p className="panel-empty panel-empty-success">All caught up — no overdue tasks.</p>
            ) : (
              overdueTasks.map((t) => <TaskListItem key={t.id} task={t} />)
            )}
          </div>
        </article>
      </section>
    </div>
  )
}
