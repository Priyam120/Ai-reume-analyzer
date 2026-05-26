const colors = [
  'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'bg-pink-500/20 text-pink-300 border-pink-500/30',
  'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
]

export default function SkillBadge({ skill, index = 0 }) {
  const color = colors[index % colors.length]
  return (
    <span className={`badge border ${color} capitalize`}>
      {skill}
    </span>
  )
}
