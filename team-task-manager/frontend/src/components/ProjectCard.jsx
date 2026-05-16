import { useNavigate } from 'react-router-dom'

function formatMinutes(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h && m) return `${h}h ${m}m`
  if (h) return `${h}h`
  return `${m}m`
}

export default function ProjectCard({ project, progress = 0, completedCount = 0 }) {
  const navigate = useNavigate()
  const total = project.task_count || 0
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : progress

  return (
    <article className="card project-card">
      <div className="project-card-header">
        <h3 className="card-title">{project.title}</h3>
        <p className="card-description">
          {project.description || 'No description provided.'}
        </p>
      </div>
      <p className="project-card-meta">
        Created by {project.created_by_name}
        {project.time_per_task != null && (
          <> · {formatMinutes(project.time_per_task)} per task</>
        )}
        {project.tasks_quota_per_member && (
          <> · Quota: {project.tasks_quota_per_member} tasks</>
        )}
      </p>

      <div className="project-progress">
        <div className="project-progress-header">
          <span>Progress</span>
          <span>{percent}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${percent}%` }}
          ></div>
        </div>
      </div>

      <div className="project-card-footer">
        <span className="task-count-badge">
          {total} task{total !== 1 ? 's' : ''}
          {completedCount > 0 && ` · ${completedCount} done`}
        </span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/tasks', { state: { projectId: project.id } })}
        >
          Open
        </button>
      </div>
    </article>
  )
}
