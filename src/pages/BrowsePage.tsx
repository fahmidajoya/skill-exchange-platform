import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { categories } from '../data/services'
import { useSkills } from '../useSkills'
import ServiceCard from '../components/ServiceCard'

function BrowsePage() {
  const [searchParams] = useSearchParams()
  const { skills, loading, error } = useSkills()

  const categoryFromUrl = searchParams.get('category') ?? ''
  const [searchText, setSearchText] = useState(searchParams.get('search') ?? '')
  const [selectedCategory, setSelectedCategory] = useState(
    categories.includes(categoryFromUrl) ? categoryFromUrl : 'All'
  )

  const text = searchText.trim().toLowerCase()

  const visibleSkills = skills.filter((skill) => skill.status !== 'Rejected')

  const filteredSkills = visibleSkills.filter((skill) => {
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory
    const matchesSearch =
      text === '' ||
      skill.title.toLowerCase().includes(text) ||
      skill.ownerName.toLowerCase().includes(text) ||
      skill.category.toLowerCase().includes(text) ||
      (skill.ownerDepartment ?? '').toLowerCase().includes(text) ||
      (skill.description ?? '').toLowerCase().includes(text)

    return matchesCategory && matchesSearch
  })

  const clearFilters = () => {
    setSearchText('')
    setSelectedCategory('All')
  }

  let content: ReactNode

  if (loading) {
    content = <p className="mt-8 text-gray-600">Loading services...</p>
  } else if (error) {
    content = <p className="mt-8 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</p>
  } else if (visibleSkills.length === 0) {
    content = (
      <div className="mt-8 p-10 bg-white rounded-2xl border border-gray-200 text-center">
        <p className="text-lg font-medium text-gray-900">No services have been added yet</p>
        <p className="mt-2 text-gray-600">Be the first to offer a skill on campus.</p>
        <Link to="/profile" className="inline-block mt-4 text-blue-900 font-medium hover:underline">
          Add your skill from your profile
        </Link>
      </div>
    )
  } else if (filteredSkills.length === 0) {
    content = (
      <div className="mt-8 p-10 bg-white rounded-2xl border border-gray-200 text-center">
        <p className="text-lg font-medium text-gray-900">No services match your search</p>
        <button onClick={clearFilters} className="mt-4 text-blue-900 font-medium hover:underline">
          Clear filters
        </button>
      </div>
    )
  } else {
    content = (
      <>
        <p className="mt-6 text-sm text-gray-500">{filteredSkills.length} services found</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => (
            <ServiceCard key={skill.id} skill={skill} />
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="bg-gray-50 px-8 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-serif text-4xl font-bold text-blue-950">Browse Services</h1>
        <p className="mt-2 text-gray-600">Find skilled students and faculty on campus</p>

        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search for a skill, service or provider..."
          className="mt-8 w-full px-5 py-4 rounded-xl border border-gray-300 bg-white outline-none focus:border-blue-900"
        />

        <div className="mt-4 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium border ${
                selectedCategory === category
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-900'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {content}
      </div>
    </div>
  )
}

export default BrowsePage