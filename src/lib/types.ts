export type Member = {
  id: string
  slug: string
  name: string
  emoji: string | null
  createdAt: string
}

export type Gift = {
  id: string
  memberId: string
  title: string
  url: string | null
  price: number | null
  note: string | null
  imageUrl: string | null
  position: number
  createdAt: string
}

export type GiftInput = {
  title: string
  url?: string | null
  price?: number | null
  note?: string | null
  imageUrl?: string | null
}

export type MemberInput = {
  name: string
  slug: string
  emoji?: string | null
}
