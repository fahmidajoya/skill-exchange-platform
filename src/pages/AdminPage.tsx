import { useEffect, useState } from 'react'
import { collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import type { ListingStatus, SkillListing, Testimonial } from '../data/services'

type ListingFilter = 'All' | ListingStatus
type Tab = 'listings' | 'reviews' | 'users'

type AdminUser = {
  id: string
  fullName: string
  email: string
  role: string
  department?: string
  isAdmin?: boolean
}

const listingFilters: ListingFilter[] = ['All', 'Approved', 'Pending', 'Rejected']

const badgeClass = (status: string) => {
  if (status === 'Approved' || status === 'Admin') return 'bg-green-50 text-green-700'
  if (status === 'Pending' || status === 'Faculty') return 'bg-yellow-50 text-yellow-700'
  if (status === 'Rejected') return 'bg-red-50 text-red-700'
  return 'bg-blue-50 text-blue-900'
}

function AdminPage() {
  const [tab, setTab] = useState<Tab>('listings')
  const [listings, setListings] = useState<SkillListing[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [usersRestricted, setUsersRestricted] = useState(false)
  const [listingFilter, setListingFilter] = useState<ListingFilter>('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const [skillsSnap, testimonialsSnap] = await Promise.all([
          getDocs(collection(db, 'skills')),
          getDocs(collection(db, 'testimonials')),
        ])

        const skillsList = skillsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SkillListing, 'id'>),
        }))
        skillsList.sort((a, b) => b.createdAt - a.createdAt)
        setListings(skillsList)

        const reviewsList = testimonialsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, 'id'>),
        }))
        reviewsList.sort((a, b) => b.createdAt - a.createdAt)
        setTestimonials(reviewsList)

        try {
          const usersSnap = await getDocs(collection(db, 'users'))
          const usersList = usersSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AdminUser, 'id'>),
          }))
          setUsers(usersList)
        } catch {
          setUsersRestricted(true)
        }
      } catch (err) {
        console.error(err)
        setError('Could not load data from Firestore.')
      } finally {
        setLoading(false)
      }
    }

    loadAdminData()
  }, [])

  const getStatus = (listing: SkillListing): ListingStatus => listing.status ?? 'Approved'

  const approvedCount = listings.filter((listing) => getStatus(listing) === 'Approved').length
  const pendingCount = listings.filter((listing) => getStatus(listing) === 'Pending').length
  const rejectedCount = listings.filter((listing) => getStatus(listing) === 'Rejected').length

  const filteredListings = listings.filter(
    (listing) => listingFilter === 'All' || getStatus(listing) === listingFilter
  )

  const setListingStatus = async (id: string, status: ListingStatus) => {
    setActionError('')
    try {
      await updateDoc(doc(db, 'skills', id), { status })
      setListings((prev) =>
        prev.map((listing) => (listing.id === id ? { ...listing, status } : listing))
      )
    } catch (err) {
      console.error(err)
      setActionError('Could not update listing status. Check Firestore admin permissions.')
    }
  }

  const deleteListing = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return
    setActionError('')
    try {
      await deleteDoc(doc(db, 'skills', id))
      setListings((prev) => prev.filter((listing) => listing.id !== id))
    } catch (err) {
      console.error(err)
      setActionError('Could not delete listing. Check Firestore admin permissions.')
    }
  }

  const deleteReview = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this review?')) return
    setActionError('')
    try {
      await deleteDoc(doc(db, 'testimonials', id))
      setTestimonials((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      console.error(err)
      setActionError('Could not remove review. Check Firestore admin permissions.')
    }
  }

  const derivedProviders = Array.from(
    new Map(
      listings.map((item) => [
        item.ownerId,
        {
          id: item.ownerId,
          fullName: item.ownerName,
          email: item.ownerEmail || 'Not attached',
          role: item.ownerRole || 'Member',
          department: item.ownerDepartment || '—',
        },
      ])
    ).values()
  )

  const visibleUsers = usersRestricted ? derivedProviders : users

  const tabClass = (name: Tab) =>
    `px-5 py-2 rounded-lg font-medium ${
      tab === name
        ? 'bg-blue-900 text-white'
        : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-900'
    }`

  const stats = [
    { label: 'Total Listings', value: loading ? '…' : listings.length },
    { label: 'Approved Listings', value: loading ? '…' : approvedCount },
    { label: 'Pending / Rejected', value: loading ? '…' : pendingCount + rejectedCount },
    { label: 'Campus Reviews', value: loading ? '…' : testimonials.length },
  ]

  return (
    <div className="bg-gray-50 px-8 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-serif text-4xl font-bold text-blue-950">Admin Panel</h1>
        <p className="mt-2 text-gray-600">
          Manage real service listings, reviews, and providers stored in Firestore
        </p>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white p-6 rounded-2xl border border-gray-200 text-center">
              <p className="font-serif text-3xl font-bold text-blue-950">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {error && <p className="mt-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</p>}
        {actionError && (
          <p className="mt-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{actionError}</p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={() => setTab('listings')} className={tabClass('listings')}>
            Listings ({listings.length})
          </button>
          <button onClick={() => setTab('reviews')} className={tabClass('reviews')}>
            Reviews ({testimonials.length})
          </button>
          <button onClick={() => setTab('users')} className={tabClass('users')}>
            Providers & Users ({visibleUsers.length})
          </button>
        </div>

        {loading ? (
          <p className="mt-6 text-gray-600">Loading Firestore data...</p>
        ) : (
          <>
            {tab === 'listings' && (
              <div className="mt-6">
                <div className="flex flex-wrap gap-3">
                  {listingFilters.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setListingFilter(filter)}
                      className={`px-4 py-2 rounded-full text-sm font-medium border ${
                        listingFilter === filter
                          ? 'bg-blue-900 text-white border-blue-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-900'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="mt-4 bg-white rounded-2xl border border-gray-200 overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-sm text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Title</th>
                        <th className="px-4 py-3">Provider</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredListings.map((listing) => {
                        const status = getStatus(listing)
                        return (
                          <tr key={listing.id} className="border-t border-gray-200">
                            <td className="px-4 py-3 font-medium text-gray-900">{listing.title}</td>
                            <td className="px-4 py-3 text-gray-600">{listing.ownerName}</td>
                            <td className="px-4 py-3 text-gray-600">{listing.category}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass(
                                  status
                                )}`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-4 text-sm font-medium">
                                {status !== 'Approved' && (
                                  <button
                                    onClick={() => setListingStatus(listing.id, 'Approved')}
                                    className="text-green-700 hover:underline"
                                  >
                                    Approve
                                  </button>
                                )}
                                {status !== 'Rejected' && (
                                  <button
                                    onClick={() => setListingStatus(listing.id, 'Rejected')}
                                    className="text-yellow-700 hover:underline"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  onClick={() => deleteListing(listing.id)}
                                  className="text-red-600 hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>

                  {filteredListings.length === 0 && (
                    <p className="p-8 text-center text-gray-600">
                      No listings found in this category.
                    </p>
                  )}
                </div>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="mt-6 bg-white rounded-2xl border border-gray-200 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-sm text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Author</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Review</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testimonials.map((item) => (
                      <tr key={item.id} className="border-t border-gray-200">
                        <td className="px-4 py-3 font-medium text-gray-900">{item.authorName}</td>
                        <td className="px-4 py-3 text-gray-600">{item.authorRole}</td>
                        <td className="px-4 py-3 text-gray-700 max-w-md">{item.text}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteReview(item.id)}
                            className="text-sm font-medium text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {testimonials.length === 0 && (
                  <p className="p-8 text-center text-gray-600">No campus reviews submitted yet.</p>
                )}
              </div>
            )}

            {tab === 'users' && (
              <div className="mt-6">
                {usersRestricted && (
                  <p className="mb-4 p-3 rounded-lg bg-blue-50 text-blue-900 text-sm">
                    Showing active service providers from skill listings. To view all registered
                    accounts here, enable admin read access on the <code>users</code> collection in
                    Firestore Rules.
                  </p>
                )}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-sm text-gray-500">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Department</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleUsers.map((u) => (
                        <tr key={u.id} className="border-t border-gray-200">
                          <td className="px-4 py-3 font-medium text-gray-900">{u.fullName}</td>
                          <td className="px-4 py-3 text-gray-600">{u.email}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass(
                                u.role
                              )}`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{u.department || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {visibleUsers.length === 0 && (
                    <p className="p-8 text-center text-gray-600">No providers or users found yet.</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default AdminPage
