export type ListingStatus = 'Pending' | 'Approved' | 'Rejected'

export type SkillListing = {
  id: string
  title: string
  category: string
  price: string
  description: string
  ownerId: string
  ownerName: string
  ownerEmail?: string
  ownerRole?: string
  ownerDepartment?: string
  status?: ListingStatus
  createdAt: number
}

export type Testimonial = {
  id: string
  text: string
  authorName: string
  authorRole: string
  ownerId: string
  createdAt: number
}

export const categories = [
  'All',
  'Art & Beauty',
  'Media & Content',
  'Academic & Tech',
  'Creative & Craft',
]