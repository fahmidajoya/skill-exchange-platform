export type SkillListing = {
  id: string
  title: string
  category: string
  price: string
  description: string
  ownerId: string
  ownerName: string
  createdAt: number
}

export const categories = [
  'All',
  'Art & Beauty',
  'Media & Content',
  'Academic & Tech',
  'Creative & Craft',
]