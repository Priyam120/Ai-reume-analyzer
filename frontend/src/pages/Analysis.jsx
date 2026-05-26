import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import ScoreRing from '../components/ScoreRing'
import SkillBadge from '../components/SkillBadge'

function ProgressBar({ label, value, max, color = 'bg-blue-500' }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-slate-300">{label}</span>
        <span className="text-slate-400">{value}/{max}</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function Analysis() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [jobDesc, setJobDesc] = useState('')
  const [matching, setMatching] = useState(false)
  const [matchResult, setMatchResult] = useState(null)
  const [tab, setTab] = useState('analysis')

  useEffect(() => {
    api.get(`/resumes/${id}`)
      .then(r => setResume(r.data))
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false))
  }, [id])

  const handleMatch = async () => {
    if (!jobDesc.trim()) return
    setMatching(true)
    try {
      const { data } = await api.post('/match', { resume_id: parseInt(id), job_description: jobDesc })
      setMatchResult(data)
      setTab('match')
    } catch (e) {
      alert('Matching failed. Please try again.')
    } finally {
      setMatching(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-slate-400">Loading analysis...</div>
    </div>
  )

  const a = resume?.analysis || {}
  const skills = a.skills || []
  const education = a.education || []
  const experience = a.experience || []
  const score = a.score || 0

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 fade-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <button onClick={() => navigate('/dashboard')} className="text-slate-400 hover:text-white text-sm mb-3 flex items-center gap-1">
            ← Back to Dashboard
          </button>
          <h1 className="font-display text-3xl font-bold">{resume?.filename}</h1>
          <p className="text-slate-400 text-sm mt-1">{a.word_count} words extracted</p>
        </div>
        <ScoreRing score={score} size={110} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 mb-6 w-fit">
        {['analysis', 'match'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              tab === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t === 'match' ? '🎯 Job Match' : '📊 Analysis'}
          </button>
        ))}
      </div>

      {tab === 'analysis' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Skills */}
            <div className="card">
              <h2 className="font-display font-bold text-lg mb-4">
                🛠️ Skills Detected
                <span className="ml-2 text-sm font-normal text-slate-400">({skills.length} found)</span>
              </h2>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => <SkillBadge key={s} skill={s} index={i} />)}
                </div>
              ) : (
                <p className="text-slate-500 text-sm">No specific skills detected. Try adding more technical keywords.</p>
              )}
            </div>

            {/* Education */}
            <div className="card">
              <h2 className="font-display font-bold text-lg mb-4">🎓 Education</h2>
              {education.length > 0 ? (
                <ul className="space-y-2">
                  {education.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-blue-400 mt-0.5">•</span>
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-500 text-sm">No education details detected.</p>
              )}
            </div>

            {/* Experience */}
            <div className="card">
              <h2 className="font-display font-bold text-lg mb-4">💼 Experience</h2>
              {experience.length > 0 ? (
                <ul className="space-y-2">
                  {experience.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-purple-400 mt-0.5">•</span>
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-500 text-sm">No experience details detected.</p>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="font-display font-bold text-lg mb-5">📈 Score Breakdown</h2>
              <div className="space-y-4">
                <ProgressBar label="Skills" value={Math.min(skills.length * 2, 40)} max={40} color="bg-blue-500" />
                <ProgressBar label="Education" value={Math.min(education.length * 5, 20)} max={20} color="bg-purple-500" />
                <ProgressBar label="Experience" value={Math.min(experience.length * 4, 25)} max={25} color="bg-emerald-500" />
                <ProgressBar label="Completeness" value={Math.min(Math.floor((a.word_count || 0) / 30), 15)} max={15} color="bg-amber-500" />
              </div>
            </div>

            <div className="card">
              <h2 className="font-display font-bold text-lg mb-3">💡 Tips</h2>
              <ul className="space-y-2 text-sm text-slate-400">
                {score < 40 && <li>• Add more technical skills</li>}
                {education.length === 0 && <li>• Include your educational background</li>}
                {experience.length < 3 && <li>• Describe your work experience in detail</li>}
                {(a.word_count || 0) < 200 && <li>• Expand your resume with more details</li>}
                {score >= 70 && <li>✓ Great resume! Try matching it to job descriptions.</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'match' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="font-display font-bold text-lg mb-4">Paste Job Description</h2>
            <textarea
              className="input-field min-h-[180px] resize-y text-sm"
              placeholder="Paste the full job description here..."
              value={jobDesc}
              onChange={e => setJobDesc(e.target.value)}
            />
            <button
              onClick={handleMatch}
              disabled={matching || !jobDesc.trim()}
              className="btn-primary mt-4"
            >
              {matching ? 'Analyzing...' : 'Check Match →'}
            </button>
          </div>

          {matchResult && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 fade-up">
              {/* Match % */}
              <div className="card text-center">
                <div className={`text-5xl font-display font-bold mb-2 ${
                  matchResult.match_percentage >= 60 ? 'text-emerald-400' :
                  matchResult.match_percentage >= 30 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {matchResult.match_percentage}%
                </div>
                <div className="text-slate-400 text-sm">Match Score</div>
                <div className="mt-3 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      matchResult.match_percentage >= 60 ? 'bg-emerald-500' :
                      matchResult.match_percentage >= 30 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${matchResult.match_percentage}%`, transition: 'width 1s ease' }}
                  />
                </div>
              </div>

              {/* Matched */}
              <div className="card">
                <h3 className="font-semibold text-emerald-400 mb-3 text-sm">✓ Matched Keywords</h3>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.matched_keywords?.slice(0, 12).map(k => (
                    <span key={k} className="badge bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 capitalize">{k}</span>
                  ))}
                  {matchResult.matched_keywords?.length === 0 && (
                    <span className="text-slate-500 text-sm">None found</span>
                  )}
                </div>
              </div>

              {/* Missing */}
              <div className="card">
                <h3 className="font-semibold text-red-400 mb-3 text-sm">✗ Missing Keywords</h3>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.missing_keywords?.slice(0, 12).map(k => (
                    <span key={k} className="badge bg-red-500/15 text-red-300 border border-red-500/25 capitalize">{k}</span>
                  ))}
                  {matchResult.missing_keywords?.length === 0 && (
                    <span className="text-slate-500 text-sm">Great — no major gaps!</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
