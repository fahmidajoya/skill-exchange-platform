import type { SkillListing } from '../data/services'

type ServiceCardProps = {
  skill: SkillListing
}

function ServiceCard({ skill }: ServiceCardProps) {
  const initials = skill.ownerName
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 hover:shadow-lg transition flex flex-col">
      <span className="self-start px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-xs font-semibold">
        {skill.category}
      </span>

      <h3 className="mt-4 text-xl font-semibold text-gray-900">{skill.title}</h3>
      <p className="mt-2 text-gray-600 flex-1">
        {skill.description || 'No description provided.'}
      </p>

      <div className="mt-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-900 font-bold text-sm flex items-center justify-center">
          {initials}
        </div>
        <p className="font-medium text-gray-900">{skill.ownerName}</p>
      </div>

      <p className="mt-6 font-semibold text-blue-950">{skill.price || 'Price not set'}</p>
    </div>
  )
}

export default ServiceCard