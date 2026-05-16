import { useAuth } from '../context/AuthContext'
import Timer from './Timer'

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Done']
const PRIORITY_CLASS = { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high' }
const STATUS_CLASS = {
  Pending: 'status-pending',
  'In Progress': 'status-in-progress',
  Done: 'status-done',
}

export default function TaskCard({ task, onStatusChange, onDelete }) {
  const { isAdmin, user } = useAuth()
  const canUseTimer = !isAdmin && task.assigned_to === user?.id
  const statusClass = STATUS_CLASS[task.status] || 'status-pending'

  return (
    <article className={`card task-card ${task.is_overdue ? 'task-overdue' : ''}`}>
      <header className="task-card-header">
        <h3 className="card-title">{task.title}</h3>
        <span className={`priority-badge ${PRIORITY_CLASS[task.priority]}`}>
          {task.priority}
        </span>
      </header>

      {task.description && (
        <p className="card-description">{task.description}</p>
      )}

      <div className="task-meta">
        <div className="task-meta-item">
          <span className="task-meta-label">Project</span>
          <span>{task.project_title}</span>
        </div>
        <div className="task-meta-item">
          <span className="task-meta-label">Assigned</span>
          <span>{task.assigned_to_name || 'Unassigned'}</span>
        </div>
        <div className="task-meta-item">
          <span className="task-meta-label">Deadline</span>
          <span>{task.deadline}</span>
        </div>
        <div className="task-meta-item">
          <span className="task-meta-label">Estimate</span>
          <span>
            {Math.floor(task.estimated_time / 60)}h {task.estimated_time % 60}m
          </span>
        </div>
      </div>

      <div className="task-status-row">
        <select
          className="select"
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          disabled={!isAdmin && task.assigned_to !== user?.id}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <span className={`status-pill ${statusClass}`}>{task.status}</span>
      </div>

      {canUseTimer && task.status !== 'Done' && (
        <Timer taskId={task.id} estimatedMinutes={task.estimated_time} />
      )}

      {isAdmin && onDelete && (
        <div className="task-card-actions">
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task.id)}>
            Delete task
          </button>
        </div>
      )}
    </article>
  )
}
