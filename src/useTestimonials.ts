import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from './firebase'
import type { Testimonial } from './data/services'

export function useTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, 'testimonials'))
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, 'id'>),
        }))
        list.sort((a, b) => b.createdAt - a.createdAt)
        setTestimonials(list)
      } catch (err) {
        console.error(err)
        setError('Could not load testimonials.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return { testimonials, loading, error }
}