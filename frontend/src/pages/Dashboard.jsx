import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext'
import api from '../utils/api'
import ScoreRing from '../components/ScoreRing'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchResumes = () => {
    api.get('/resumes')
      .then(r => setResumes(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchResumes() }, [])

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this resume?')) return
    await api.delete(`/resumes/${id}`)
    setResumes(prev => prev.filter(r => r.id !== id))
  }

  const avgScore = resumes.length
    ? Math.round(resumes.reduce((s, r) => s + (r.analysis?.score || 0), 0) / resumes.length)
    : 0

  const totalSkills = new Set(resumes.flatMap(r => r.analysis?.skills || [])).size

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="fade-up">
          <h1 className="font-display text-4xl font-bold">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back, <span className="text-blue-400">{user?.username}</span></p>
        </div>
        <Link to="/upload" className="btn-primary">+ Upload Resume</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Resumes', value: resumes.length, icon: '📄', color: 'text-blue-400' },
          { label: 'Avg Score', value: `${avgScore}/100`, icon: '⭐', color: 'text-amber-400' },
          { label: 'Skills Found', value: totalSkills, icon: '🛠️', color: 'text-emerald-400' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`font-display text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-slate-500 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Resumes List */}
      {loading ? (
        <div className="text-center py-20 text-slate-400">Loading...</div>
      ) : resumes.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">📄</div>
          <h3 className="font-display text-xl font-bold mb-2">No resumes yet</h3>
          <p className="text-slate-400 mb-6">Upload your first resume to get started</p>
          <Link to="/upload" className="btn-primary inline-block">Upload Resume</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map(resume => {
            const a = resume.analysis || {}
            const skills = (a.skills || []).slice(0, 4)
            return (
              <div
                key={resume.id}
                onClick={() => navigate(`/analysis/${resume.id}`)}
                className="card cursor-pointer hover:border-blue-700 transition-all duration-200 hover:-translate-y-0.5 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate group-hover:text-blue-400 transition-colors">
                      {resume.filename}
                    </h3>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {new Date(resume.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                  <ScoreRing score={a.score || 0} size={56} />
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {skills.map((s, i) => (
                    <span key={s} className="badge bg-blue-500/15 text-blue-300 border border-blue-500/25 capitalize text-xs">
                      {s}
                    </span>
                  ))}
                  {(a.skills || []).length > 4 && (
                    <span className="badge bg-slate-700 text-slate-400 text-xs">
                      +{(a.skills || []).length - 4} more
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{(a.skills || []).length} skills detected</span>
                  <button
                    onClick={e => handleDelete(resume.id, e)}
                    className="text-slate-600 hover:text-red-400 transition-colors text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
