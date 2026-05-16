import { useState, useEffect, useMemo } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ProjectCard from '../components/ProjectCard'

export default function Projects() {
  const { isAdmin } = useAuth()
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    time_per_task_hours: 1,
    tasks_quota_per_member: 50,
  })
  const [error, setError] = useState('')

  const fetchData = (query = '') => {
    const params = query ? { search: query } : {}
    return Promise.all([
      api.get('/projects/', { params }).then((res) => setProjects(res.data)),
      api.get('/tasks/').then((res) => setTasks(res.data)).catch(() => setTasks([])),
    ])
  }

  useEffect(() => {
    fetchData()
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const taskStatsByProject = useMemo(() => {
    const map = {}
    tasks.forEach((t) => {
      if (!map[t.project]) map[t.project] = { total: 0, done: 0 }
      map[t.project].total += 1
      if (t.status === 'Done') map[t.project].done += 1
    })
    return map
  }, [tasks])

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
    fetchData(value).catch(console.error)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/projects/', {
        title: form.title,
        description: form.description,
        time_per_task: Math.round(Number(form.time_per_task_hours) * 60),
        tasks_quota_per_member: form.tasks_quota_per_member
          ? Number(form.tasks_quota_per_member)
          : null,
      })
      setForm({
        title: '',
        description: '',
        time_per_task_hours: 1,
        tasks_quota_per_member: 50,
      })
      setShowForm(false)
      await fetchData(search)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project.')
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="loading-spinner" />
        Loading projects...
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Projects</h1>
            <p className="page-subtitle">Manage and track your team projects.</p>
          </div>
          {isAdmin && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : '+ New Project'}
            </button>
          )}
        </div>
      </header>

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search projects by title..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      {showForm && isAdmin && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <h2>Create project</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label>Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Website Redesign"
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              placeholder="Brief project overview..."
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Time per completed task (hours)</label>
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={form.time_per_task_hours}
                onChange={(e) => setForm({ ...form, time_per_task_hours: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Task quota per member</label>
              <input
                type="number"
                min="1"
                value={form.tasks_quota_per_member}
                onChange={(e) => setForm({ ...form, tasks_quota_per_member: e.target.value })}
                placeholder="e.g. 50"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Create project</button>
        </form>
      )}

      <section className="cards-grid">
        {projects.length === 0 ? (
          <p className="empty-state">No projects found. Create one to get started.</p>
        ) : (
          projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              completedCount={taskStatsByProject[p.id]?.done ?? 0}
            />
          ))
        )}
      </section>
    </div>
  )
}
