import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../AuthContext'

function MyTestimonial() {
  const { user, profile } = useAuth()
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!user) return

    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'testimonials', user.uid))
        if (snap.exists()) {
          setText(snap.data().text as string)
          setSaved(true)
        }
      } catch (err) {
        console.error(err)
        setError('Could not load your testimonial.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [user])

  if (!user || !profile) return null

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = text.trim()
    setMessage('')

    if (trimmed.length < 10) {
      setError('Write at least 10 characters')
      return
    }
    if (trimmed.length > 200) {
      setError('Testimonial must be 200 characters or less')
      return
    }

    setError('')
    setSaving(true)
    try {
      await setDoc(doc(db, 'testimonials', user.uid), {
        text: trimmed,
        authorName: profile.fullName,
        authorRole: profile.department ? `${profile.role}, ${profile.department}` : profile.role,
        ownerId: user.uid,
        createdAt: Date.now(),
      })
      setText(trimmed)
      setSaved(true)
      setMessage('Your testimonial is now visible on the Home page.')
    } catch (err) {
      console.error(err)
      setError('Could not save your testimonial. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async () => {
    setError('')
    setMessage('')
    try {
      await deleteDoc(doc(db, 'testimonials', user.uid))
      setText('')
      setSaved(false)
      setMessage('Your testimonial was removed.')
    } catch (err) {
      console.error(err)
      setError('Could not remove your testimonial. Please try again.')
    }
  }

  return (
    <div>
      <h2 className="mt-12 font-serif text-3xl font-bold text-blue-950">My Testimonial</h2>
      <p className="mt-1 text-sm text-gray-500">
        Share your experience with the platform. It will appear on the Home page.
      </p>

      <form
        onSubmit={handleSave}
        noValidate
        className="mt-6 bg-white p-6 rounded-2xl border border-gray-200"
      >
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : (
          <>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write one or two sentences about your experience..."
              className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:border-blue-900"
            />
            <div className="mt-1 text-right text-sm text-gray-500">{text.length}/200</div>

            {error && (
              <p className="mt-3 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</p>
            )}
            {message && (
              <p className="mt-3 p-3 rounded-lg bg-green-50 text-green-700 text-sm">{message}</p>
            )}

            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-800 disabled:opacity-60"
              >
                {saving ? 'Saving...' : saved ? 'Update Testimonial' : 'Post Testimonial'}
              </button>
              {saved && (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="border border-gray-300 text-red-600 font-semibold px-6 py-3 rounded-xl hover:bg-gray-50"
                >
                  Remove
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </div>
  )
}

export default MyTestimonial