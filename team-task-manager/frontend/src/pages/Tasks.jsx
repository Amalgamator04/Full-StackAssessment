import { useState, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import TaskCard from '../components/TaskCard'

const emptyForm = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  estimated_hours: 2,
  deadline: '',
  assigned_to: '',
  project: '',
}

export default function Tasks() {
  const { isAdmin } = useAuth()
  const location = useLocation()
  const filterProjectId = location.state?.projectId

  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchTasks = () => api.get('/tasks/').then((res) => setTasks(res.data))

  useEffect(() => {
    const loads = [fetchTasks()]
    if (isAdmin) {
      loads.push(
        api.get('/projects/').then((res) => setProjects(res.data)),
        api.get('/auth/members/').then((res) => setMembers(res.data)),
      )
    }
    Promise.all(loads)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [isAdmin])

  useEffect(() => {
    if (filterProjectId && isAdmin) {
      setForm((f) => ({ ...f, project: String(filterProjectId) }))
    }
  }, [filterProjectId, isAdmin])

  const displayedTasks = useMemo(() => {
    if (!filterProjectId) return tasks
    return tasks.filter((t) => t.project === filterProjectId)
  }, [tasks, filterProjectId])

  const filterProject = projects.find((p) => p.id === filterProjectId)

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.patch(`/tasks/${taskId}/`, { status })
      await fetchTasks()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await api.delete(`/tasks/${taskId}/`)
      await fetchTasks()
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        estimated_time: Math.round(Number(form.estimated_hours) * 60),
        deadline: form.deadline,
        assigned_to: form.assigned_to || null,
        project: form.project,
      }
      await api.post('/tasks/', payload)
      setForm(emptyForm)
      setShowForm(false)
      await fetchTasks()
    } catch (err) {
      const data = err.response?.data
      setError(data ? JSON.stringify(data) : 'Failed to create task.')
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="loading-spinner" />
        Loading tasks...
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Tasks</h1>
            <p className="page-subtitle">
              {filterProject
                ? `Tasks for ${filterProject.title}`
                : 'Track assignments, status, and time.'}
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : '+ New Task'}
            </button>
          )}
        </div>
      </header>

      {showForm && isAdmin && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <h2>Create task</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Task name"
                required
              />
            </div>
            <div className="form-group">
              <label>Project</label>
              <select
                className="select"
                value={form.project}
                onChange={(e) => setForm({ ...form, project: e.target.value })}
                required
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="What needs to be done?"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Estimated time (hours)</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={form.estimated_hours}
                onChange={(e) => setForm({ ...form, estimated_hours: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Assign to member</label>
            <select
              className="select"
              value={form.assigned_to}
              onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.username}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Create task</button>
        </form>
      )}

      <section className="cards-grid">
        {displayedTasks.length === 0 ? (
          <p className="empty-state">No tasks found.</p>
        ) : (
          displayedTasks.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              onStatusChange={handleStatusChange}
              onDelete={isAdmin ? handleDelete : null}
            />
          ))
        )}
      </section>
    </div>
  )
}
