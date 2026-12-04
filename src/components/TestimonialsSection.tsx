import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useTestimonials } from '../useTestimonials'

function TestimonialsSection() {
  const { user } = useAuth()
  const { testimonials, loading, error } = useTestimonials()

  const getInitials = (name: string) =>
    name
      .replace('Dr. ', '')
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  return (
    <section className="bg-gray-50 px-8 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-4xl font-bold text-blue-950">What the campus says</h2>
            <p className="mt-2 text-gray-600">
              Real feedback shared by registered students and faculty
            </p>
          </div>
          <Link to={user ? '/profile' : '/login'} className="text-blue-900 font-medium hover:underline">
            {user ? 'Share your review →' : 'Log in to share a review →'}
          </Link>
        </div>

        {loading ? (
          <p className="mt-10 text-gray-600">Loading reviews...</p>
        ) : error ? (
          <p className="mt-10 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</p>
        ) : testimonials.length === 0 ? (
          <div className="mt-10 bg-white p-10 rounded-2xl border border-gray-200 text-center">
            <p className="text-lg font-medium text-gray-900">No campus reviews yet</p>
            <p className="mt-2 text-gray-600">
              Be the first member to share your experience from your profile page.
            </p>
            <Link
              to={user ? '/profile' : '/login'}
              className="inline-block mt-5 bg-blue-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-800"
            >
              {user ? 'Write a Review' : 'Log In to Write a Review'}
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <div key={item.id} className="bg-white p-8 rounded-2xl border border-gray-200 flex flex-col">
                <p className="text-lg text-gray-800 flex-1">"{item.text}"</p>
                <div className="mt-8 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-900 font-bold flex items-center justify-center">
                    {getInitials(item.authorName)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{item.authorName}</p>
                    <p className="text-sm text-gray-500">{item.authorRole}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default TestimonialsSection