import { Link } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext'

const features = [
  {
    icon: '📄',
    title: 'Upload Resume',
    desc: 'Upload your PDF resume and we extract all the content automatically.'
  },
  {
    icon: '🔍',
    title: 'Smart Analysis',
    desc: 'Detect skills, education, experience and get a resume score out of 100.'
  },
  {
    icon: '🎯',
    title: 'Job Matching',
    desc: 'Paste any job description and see how well your resume matches it.'
  },
  {
    icon: '📊',
    title: 'Dashboard',
    desc: 'View all your uploaded resumes and analysis results in one place.'
  }
]

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 pt-24 pb-20 text-center fade-up">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-8">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span className="text-sm text-blue-300 font-medium">AI-Powered Resume Analysis</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Analyze Your Resume
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Land Better Jobs
            </span>
          </h1>

          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Upload your resume, get an instant analysis, and see how well it matches
            any job description — all in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <>
                <Link to="/upload" className="btn-primary text-base py-3 px-8">Upload Resume →</Link>
                <Link to="/dashboard" className="btn-secondary text-base py-3 px-8">View Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-base py-3 px-8">Get Started Free →</Link>
                <Link to="/login" className="btn-secondary text-base py-3 px-8">Sign In</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl font-bold text-center mb-12 text-slate-200">
          Everything you need
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card hover:border-blue-800 transition-colors group">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-display font-bold text-lg mb-2 group-hover:text-blue-400 transition-colors">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-2xl mx-auto px-4 pb-24 text-center">
        <div className="card border-blue-900/50 bg-gradient-to-br from-blue-900/20 to-slate-900">
          <h3 className="font-display text-2xl font-bold mb-3">Ready to get started?</h3>
          <p className="text-slate-400 mb-6">Create a free account and analyze your resume in minutes.</p>
          <Link to={user ? '/upload' : '/register'} className="btn-primary inline-block">
            {user ? 'Upload Your Resume' : 'Create Free Account'}
          </Link>
        </div>
      </div>
    </div>
  )
}
