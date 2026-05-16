import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function WorkReport() {
  const { isAdmin } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/reports/work-summary/')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="page-loading">
        <span className="loading-spinner" />
        Loading work report...
      </div>
    )
  }

  if (!data?.projects?.length) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Work Report</h1>
          <p className="page-subtitle">Create projects first to track time by project.</p>
        </header>
        <p className="empty-state">No projects available.</p>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Work Report</h1>
        <p className="page-subtitle">
          Total time = <strong>time per task</strong> × <strong>completed tasks</strong> for each project.
          {isAdmin && ' One row per team member.'}
        </p>
      </header>

      <div className="card work-report-card">
        <div className="table-scroll">
          <table className="work-table">
            <thead>
              <tr>
                <th className="work-table-sticky">Member</th>
                {data.projects.map((p) => (
                  <th key={p.id} className="work-table-project">
                    <span className="work-table-project-name">{p.title}</span>
                    <span className="work-table-project-time">{p.time_per_task_display}/task</span>
                    {p.tasks_quota_per_member && (
                      <span className="work-table-project-quota">Goal: {p.tasks_quota_per_member} tasks</span>
                    )}
                  </th>
                ))}
                <th className="work-table-total-col">Total time</th>
              </tr>
            </thead>
            <tbody>
              {data.members.map((member) => (
                <tr key={member.id}>
                  <td className="work-table-sticky work-table-member">
                    <span className="work-member-name">{member.username}</span>
                    <span className="work-member-sub">{member.total_completed} tasks done</span>
                  </td>
                  {member.by_project.map((cell) => (
                    <td key={cell.project_id} className="work-table-cell">
                      <span className="work-cell-tasks">{cell.completed_tasks} tasks</span>
                      <span className="work-cell-time">{cell.total_time_display}</span>
                      {cell.tasks_quota != null && (
                        <span className={`work-cell-quota ${cell.quota_met ? 'quota-met' : ''}`}>
                          {cell.completed_tasks}/{cell.tasks_quota}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="work-table-total-col">
                    <span className="work-total-time">{member.total_time_display}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="work-report-note">
        Example: if a project pays <strong>2h per task</strong> and someone completes <strong>2 tasks</strong>,
        their logged time for that project is <strong>4h</strong>.
      </p>
    </div>
  )
}
