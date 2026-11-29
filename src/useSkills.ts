import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from './firebase'
import type { SkillListing } from './data/services'

export function useSkills() {
  const [skills, setSkills] = useState<SkillListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, 'skills'))
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SkillListing, 'id'>),
        }))
        list.sort((a, b) => b.createdAt - a.createdAt)
        setSkills(list)
      } catch (err) {
        console.error(err)
        setError('Could not load services. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return { skills, loading, error }
}