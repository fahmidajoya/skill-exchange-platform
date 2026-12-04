import { Link } from 'react-router-dom'

const currentYear = new Date().getFullYear()

function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 px-8 py-6 border-t border-gray-200 text-gray-500 text-sm">
      <p>© {currentYear} Skill Exchange Platform — Campus Skill Exchange Platform</p>
      <div className="flex gap-6">
        <Link to="/browse" className="hover:text-blue-900">
          Browse Services
        </Link>
        <Link to="/profile" className="hover:text-blue-900">
          Offer a Skill
        </Link>
        <Link to="/login" className="hover:text-blue-900">
          Account
        </Link>
      </div>
    </footer>
  )
}

export default Footer