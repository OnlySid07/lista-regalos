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

type SeedGift = {
  title: string
  price: number
  note?: string
  url?: string
}

type SeedMember = {
  name: string
  slug: string
  emoji: string
  gifts: SeedGift[]
}

/**
 * Datos de ejemplo para que la vista previa no arranque vacía.
 * Solo se usan cuando todavía no hay nada guardado en localStorage.
 */
const DEMO: SeedMember[] = [
  {
    name: 'Jamelith',
    slug: 'jamelith',
    emoji: '🦌',
    gifts: [
      { title: 'Set de skincare', price: 180000, note: 'Rutina de noche, piel mixta' },
      { title: 'Pijama navideña', price: 120000, note: 'Talla M, algodón suave' },
      { title: 'Audífonos Bluetooth', price: 320000, note: 'Con cancelación de ruido' },
      { title: 'Vela aromática', price: 65000, note: 'Vainilla y canela' },
      { title: 'Libro Cien años de soledad', price: 89900, note: 'Edición ilustrada' },
      { title: 'Bolso tejido', price: 150000, note: 'Color crema' },
      { title: 'Taza térmica', price: 95000, note: 'Para el café de la oficina' },
      { title: 'Perfume floral', price: 260000, note: 'Notas de jazmín' },
      { title: 'Bufanda de lana', price: 85000, note: 'Roja o crema' },
      { title: 'Set de tés', price: 70000, note: 'Infusiones navideñas' },
      { title: 'Organizador de escritorio', price: 110000, note: 'Madera clara' },
      { title: 'Bata de baño', price: 130000, note: 'Suave, talla S/M' },
      { title: 'Collar de plata', price: 210000, note: 'Cadena corta' },
      { title: 'Bocinas portátiles', price: 240000, note: 'Para las reuniones' },
    ],
  },
  {
    name: 'Josue',
    slug: 'josue',
    emoji: '🎅',
    gifts: [
      { title: 'Auriculares inalámbricos', price: 320000, note: 'Para trabajar con música' },
      { title: 'Teclado mecánico', price: 280000, note: 'Switches cafés' },
      { title: 'Café de origen', price: 55000, note: 'Grano entero, tueste medio' },
      { title: 'Mochila para portátil', price: 190000, note: 'Negra, 15 pulgadas' },
      { title: 'Chocolatinas surtidas', price: 45000, note: 'Caja navideña' },
      { title: 'Sudadera con capota', price: 160000, note: 'Talla L' },
    ],
  },
  {
    name: 'Mamá',
    slug: 'mama',
    emoji: '🍪',
    gifts: [
      { title: 'Juego de sartenes', price: 350000, note: 'Antiaderentes' },
      { title: 'Orquídea blanca', price: 90000, note: 'Con matera de cerámica' },
      { title: 'Cobija de invierno', price: 140000, note: 'Gris perla' },
      { title: 'Libro de recetas', price: 75000, note: 'Cocina colombiana' },
      { title: 'Set de velas', price: 60000, note: 'Aromas frutales' },
    ],
  },
  {
    name: 'Papá',
    slug: 'papa',
    emoji: '🎄',
    gifts: [
      { title: 'Herramienta multiuso', price: 170000, note: 'Para el garaje' },
      { title: 'Camisa de lino', price: 130000, note: 'Talla M, azul' },
      { title: 'Whisky de reserva', price: 290000, note: 'Botella de 750 ml' },
      { title: 'Billetera de cuero', price: 95000, note: 'Marrón oscuro' },
    ],
  },
  {
    name: 'Abuela',
    slug: 'abuela',
    emoji: '🕯️',
    gifts: [
      { title: 'Chal de lana', price: 110000, note: 'Color vino' },
      { title: 'Álbum de fotos', price: 80000, note: 'Para las fotos de la familia' },
      { title: 'Set de cremas', price: 70000, note: 'Manos y cuerpo' },
    ],
  },
  {
    name: 'Sofía',
    slug: 'sofia',
    emoji: '⭐',
    gifts: [
      { title: 'Set de acuarelas', price: 85000, note: 'Con pinceles y papel' },
      { title: 'Mochila escolar', price: 120000, note: 'Estampado de estrellas' },
      { title: 'Rompecabezas 1000 piezas', price: 60000, note: 'Paisaje nevado' },
      { title: 'Patineta', price: 220000, note: 'Casco incluido' },
      { title: 'Diario con candado', price: 45000, note: 'Portada roja' },
    ],
  },
  {
    name: 'Lucas',
    slug: 'lucas',
    emoji: '🧦',
    gifts: [
      { title: 'Balón de fútbol', price: 95000, note: 'Talla 5' },
      { title: 'Bloques de construcción', price: 140000, note: 'Set de 500 piezas' },
      { title: 'Cuento de dinosaurios', price: 50000, note: 'Tapa dura' },
      { title: 'Pijama de navidad', price: 85000, note: 'Talla 8 años' },
    ],
  },
  {
    name: 'Familia',
    slug: 'familia',
    emoji: '🎁',
    gifts: [
      { title: 'Cena de Navidad', price: 400000, note: 'Pollo, tamales y postres' },
      { title: 'Juego de mesa', price: 110000, note: 'Para jugar todos' },
    ],
  },
]

function seedLocal(): LocalState {
  const now = new Date().toISOString()
  const members: Member[] = []
  const gifts: Gift[] = []

  for (const person of DEMO) {
    const memberId = crypto.randomUUID()
    members.push({
      id: memberId,
      slug: person.slug,
      name: person.name,
      emoji: person.emoji,
      createdAt: now,
    })
    person.gifts.forEach((item, position) => {
      gifts.push({
        id: crypto.randomUUID(),
        memberId,
        title: item.title,
        url: item.url ?? null,
        price: item.price,
        note: item.note ?? null,
        imageUrl: null,
        position,
        createdAt: now,
      })
    })
  }

  const state: LocalState = { members, gifts }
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
