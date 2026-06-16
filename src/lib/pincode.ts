// India Post free PIN code lookup. No auth, CORS-friendly.
// Docs: https://api.postalpincode.in/

export interface PostalArea {
  name: string
  district: string
  state: string
}

interface ApiPostOffice {
  Name: string
  District: string
  State: string
}

interface ApiResp {
  Status: string
  Message?: string
  PostOffice: ApiPostOffice[] | null
}

const cache = new Map<string, PostalArea | null>()

export async function lookupPincode(pin: string): Promise<PostalArea | null> {
  if (!/^\d{6}$/.test(pin)) return null
  if (cache.has(pin)) return cache.get(pin) ?? null

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
    if (!res.ok) return null
    const data = (await res.json()) as ApiResp[]
    const first = data?.[0]
    if (!first || first.Status !== 'Success' || !first.PostOffice?.length) {
      cache.set(pin, null)
      return null
    }
    const po = first.PostOffice[0]
    const area: PostalArea = {
      name: po.Name,
      district: po.District,
      state: po.State,
    }
    cache.set(pin, area)
    return area
  } catch {
    return null
  }
}
