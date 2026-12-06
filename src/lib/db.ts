import { isSupabaseConfigured, supabase } from './supabase'
import type { Gift, GiftInput, Member, MemberInput } from './types'

/* -------------------------------------------------------------------------- */
/*  Modo local (localStorage)                                                 */
/* -------------------------------------------------------------------------- */

const LS_KEY = 'lista-regalos:v1'

type LocalState = {
  members: Member[]
  gifts: Gift[]
}

function loadLocal(): LocalState {
  if (typeof localStorage === 'undefined') return { members: [], gifts: [] }
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return seedLocal()
    const parsed = JSON.parse(raw) as Partial<LocalState>
    return { members: parsed.members ?? [], gifts: parsed.gifts ?? [] }
  } catch {
    return seedLocal()
  }
}

function saveLocal(state: LocalState): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(LS_KEY, JSON.stringify(state))
}

function seedLocal(): LocalState {
  const now = new Date().toISOString()
  const josueId = crypto.randomUUID()
  const state: LocalState = {
    members: [
      { id: josueId, slug: 'josue', name: 'Josue', emoji: '🎁', createdAt: now },
    ],
    gifts: [
      {
        id: crypto.randomUUID(),
        memberId: josueId,
        title: 'Ejemplo: Auriculares inalámbricos',
        url: null,
        price: 120000,
        note: 'Pegá el link del producto y la imagen se carga sola.',
        imageUrl: null,
        position: 0,
        createdAt: now,
      },
    ],
  }
  saveLocal(state)
  return state
}

/* -------------------------------------------------------------------------- */
/*  Mapeo de filas de Supabase                                                */
/* -------------------------------------------------------------------------- */

type MemberRow = {
  id: string
  slug: string
  name: string
  emoji: string | null
  created_at: string
}

type GiftRow = {
  id: string
  member_id: string
  title: string
  url: string | null
  price: number | null
  note: string | null
  image_url: string | null
  position: number
  created_at: string
}

function toMember(row: MemberRow): Member {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    emoji: row.emoji,
    createdAt: row.created_at,
  }
}

function toGift(row: GiftRow): Gift {
  return {
    id: row.id,
    memberId: row.member_id,
    title: row.title,
    url: row.url,
    price: row.price === null ? null : Number(row.price),
    note: row.note,
    imageUrl: row.image_url,
    position: row.position,
    createdAt: row.created_at,
  }
}

function throwIfError(error: unknown): void {
  if (error) throw error instanceof Error ? error : new Error(String(error))
}

/* -------------------------------------------------------------------------- */
/*  API                                                                       */
/* -------------------------------------------------------------------------- */

export async function listMembers(): Promise<Member[]> {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocal().members.sort((a, b) => a.name.localeCompare(b.name))
  }
  const { data, error } = await supabase.from('members').select('*').order('created_at')
  throwIfError(error)
  return ((data ?? []) as MemberRow[]).map(toMember)
}

export async function getMemberBySlug(slug: string): Promise<Member | null> {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocal().members.find((m) => m.slug === slug) ?? null
  }
  const { data, error } = await supabase.from('members').select('*').eq('slug', slug).maybeSingle()
  throwIfError(error)
  return data ? toMember(data as MemberRow) : null
}

export async function createMember(input: MemberInput): Promise<Member> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    const member: Member = {
      id: crypto.randomUUID(),
      slug: input.slug,
      name: input.name,
      emoji: input.emoji ?? null,
      createdAt: new Date().toISOString(),
    }
    saveLocal({ ...state, members: [...state.members, member] })
    return member
  }
  const { data, error } = await supabase
    .from('members')
    .insert({ slug: input.slug, name: input.name, emoji: input.emoji ?? null })
    .select()
    .single()
  throwIfError(error)
  return toMember(data as MemberRow)
}

export async function updateMember(
  id: string,
  patch: Partial<Pick<Member, 'name' | 'slug' | 'emoji'>>,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    saveLocal({
      ...state,
      members: state.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    })
    return
  }
  const payload: Record<string, unknown> = {}
  if (patch.name !== undefined) payload.name = patch.name
  if (patch.slug !== undefined) payload.slug = patch.slug
  if (patch.emoji !== undefined) payload.emoji = patch.emoji
  const { error } = await supabase.from('members').update(payload).eq('id', id)
  throwIfError(error)
}

export async function deleteMember(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    saveLocal({
      members: state.members.filter((m) => m.id !== id),
      gifts: state.gifts.filter((g) => g.memberId !== id),
    })
    return
  }
  const { error } = await supabase.from('members').delete().eq('id', id)
  throwIfError(error)
}

/** Cantidad de regalos por integrante */
export async function listGiftCounts(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured || !supabase) {
    const counts: Record<string, number> = {}
    for (const gift of loadLocal().gifts) {
      counts[gift.memberId] = (counts[gift.memberId] ?? 0) + 1
    }
    return counts
  }
  const { data, error } = await supabase.from('gifts').select('member_id')
  throwIfError(error)
  const counts: Record<string, number> = {}
  for (const row of (data ?? []) as { member_id: string }[]) {
    counts[row.member_id] = (counts[row.member_id] ?? 0) + 1
  }
  return counts
}

export async function listGifts(memberId: string): Promise<Gift[]> {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocal()
      .gifts.filter((g) => g.memberId === memberId)
      .sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt))
  }
  const { data, error } = await supabase
    .from('gifts')
    .select('*')
    .eq('member_id', memberId)
    .order('position')
  throwIfError(error)
  return ((data ?? []) as GiftRow[]).map(toGift)
}

export async function createGift(memberId: string, input: GiftInput): Promise<Gift> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    const siblings = state.gifts.filter((g) => g.memberId === memberId)
    const gift: Gift = {
      id: crypto.randomUUID(),
      memberId,
      title: input.title,
      url: input.url ?? null,
      price: input.price ?? null,
      note: input.note ?? null,
      imageUrl: input.imageUrl ?? null,
      position: siblings.length,
      createdAt: new Date().toISOString(),
    }
    saveLocal({ ...state, gifts: [...state.gifts, gift] })
    return gift
  }
  const { data, error } = await supabase
    .from('gifts')
    .insert({
      member_id: memberId,
      title: input.title,
      url: input.url ?? null,
      price: input.price ?? null,
      note: input.note ?? null,
      image_url: input.imageUrl ?? null,
      position: 0,
    })
    .select()
    .single()
  throwIfError(error)
  return toGift(data as GiftRow)
}

export async function updateGift(id: string, patch: Partial<GiftInput>): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    saveLocal({
      ...state,
      gifts: state.gifts.map((g) =>
        g.id === id
          ? {
              ...g,
              ...(patch.title !== undefined ? { title: patch.title } : {}),
              ...(patch.url !== undefined ? { url: patch.url } : {}),
              ...(patch.price !== undefined ? { price: patch.price } : {}),
              ...(patch.note !== undefined ? { note: patch.note } : {}),
              ...(patch.imageUrl !== undefined ? { imageUrl: patch.imageUrl } : {}),
            }
          : g,
      ),
    })
    return
  }
  const payload: Record<string, unknown> = {}
  if (patch.title !== undefined) payload.title = patch.title
  if (patch.url !== undefined) payload.url = patch.url
  if (patch.price !== undefined) payload.price = patch.price
  if (patch.note !== undefined) payload.note = patch.note
  if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl
  const { error } = await supabase.from('gifts').update(payload).eq('id', id)
  throwIfError(error)
}

export async function deleteGift(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    saveLocal({ ...state, gifts: state.gifts.filter((g) => g.id !== id) })
    return
  }
  const { error } = await supabase.from('gifts').delete().eq('id', id)
  throwIfError(error)
}

/** Sube o baja un regalo dentro de la lista */
export async function moveGift(memberId: string, giftId: string, direction: -1 | 1): Promise<void> {
  const gifts = await listGifts(memberId)
  const index = gifts.findIndex((g) => g.id === giftId)
  const target = index + direction
  if (index === -1 || target < 0 || target >= gifts.length) return
  const reordered = [...gifts]
  const [moved] = reordered.splice(index, 1)
  reordered.splice(target, 0, moved)

  if (!isSupabaseConfigured || !supabase) {
    const state = loadLocal()
    const positions = new Map(reordered.map((g, i) => [g.id, i]))
    saveLocal({
      ...state,
      gifts: state.gifts.map((g) => (positions.has(g.id) ? { ...g, position: positions.get(g.id)! } : g)),
    })
    return
  }

  const client = supabase
  const updates = reordered.map((gift, index) => ({
    id: gift.id,
    position: index,
  }))
  await Promise.all(
    updates.map((item) =>
      client.from('gifts').update({ position: item.position }).eq('id', item.id),
    ),
  )
}
