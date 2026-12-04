import { useState } from 'react'
import type { SkillListing } from '../data/services'

type ServiceCardProps = {
  skill: SkillListing
}

function ServiceCard({ skill }: ServiceCardProps) {
  const [showContact, setShowContact] = useState(false)
  const [copied, setCopied] = useState(false)

  const initials = skill.ownerName
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const providerMeta = [skill.ownerRole, skill.ownerDepartment].filter(Boolean).join(' · ')

  const handleCopyEmail = async () => {
    if (!skill.ownerEmail) return
    try {
      await navigator.clipboard.writeText(skill.ownerEmail)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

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
        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-900 font-bold text-sm flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-gray-900 truncate">{skill.ownerName}</p>
          {providerMeta && <p className="text-xs text-gray-500 truncate">{providerMeta}</p>}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
        <p className="font-semibold text-blue-950">{skill.price || 'Price negotiable'}</p>
        <button
          type="button"
          onClick={() => setShowContact((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
        >
          {showContact ? 'Hide Contact' : 'Contact Provider'}
        </button>
      </div>

      {showContact && (
        <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm">
          {skill.ownerEmail ? (
            <>
              <p className="text-gray-600">Campus Email:</p>
              <p className="mt-1 font-medium text-gray-900 break-all">{skill.ownerEmail}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`mailto:${skill.ownerEmail}?subject=${encodeURIComponent(
                    `Skill Exchange Inquiry: ${skill.title}`
                  )}`}
                  className="px-3 py-1.5 rounded-lg bg-blue-900 text-white font-medium hover:bg-blue-800"
                >
                  Send Email
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:border-blue-900"
                >
                  {copied ? 'Copied!' : 'Copy Email'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-600">
              Contact email is not attached to this older listing. Ask the provider to update their
              listing from their profile.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default ServiceCard