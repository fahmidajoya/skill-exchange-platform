import { categories } from '../data/services'
import { useSkills } from '../useSkills'
import { useTestimonials } from '../useTestimonials'

function StatsBar() {
  const { skills, loading: skillsLoading } = useSkills()
  const { testimonials, loading: testimonialsLoading } = useTestimonials()

  const activeSkills = skills.filter((skill) => skill.status !== 'Rejected')
  const providerCount = new Set(activeSkills.map((skill) => skill.ownerId)).size
  const categoryCount = categories.filter((category) => category !== 'All').length

  const stats = [
    {
      number: skillsLoading ? '…' : String(providerCount),
      label: 'Active Providers',
    },
    {
      number: skillsLoading ? '…' : String(activeSkills.length),
      label: 'Active Listings',
    },
    {
      number: String(categoryCount),
      label: 'Skill Categories',
    },
    {
      number: testimonialsLoading ? '…' : String(testimonials.length),
      label: 'Campus Reviews',
    },
  ]

  return (
    <section className="bg-white border-b border-gray-200 px-8 py-10">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="font-serif text-4xl font-bold text-blue-950">{stat.number}</p>
            <p className="mt-1 text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default StatsBar