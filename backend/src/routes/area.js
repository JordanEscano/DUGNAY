import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../middleware/requireAuth.js'

// Finds the "Barangay, town" name of a map spot, and stops people from spamming the free lookup service.
// Its rules: https://operations.osmfoundation.org/policies/nominatim/
// Set GEOCODER_URL to use another service, or set it to nothing to turn the lookup off
const geocoder = process.env.GEOCODER_URL ?? 'https://nominatim.openstreetmap.org/reverse'
const agent = `DUGNAY/1.0 (${process.env.GEOCODER_CONTACT || process.env.CLIENT_URL})`

const PER_PERSON = 5 // new lookups each minute
const saved = new Map() // spot -> area name, so the same spot is only asked once
const recent = new Map() // user id -> times of their lookups in the last minute
let nextTurn = 0 // everyone shares one queue

const query = z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) })

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  const { lat, lng } = query.parse(req.query)
  const [la, ln] = [lat.toFixed(2), lng.toFixed(2)] // about 1 km
  const key = `${la},${ln}`
  if (saved.has(key)) return res.json({ area: saved.get(key) })
  if (!geocoder) return res.json({ area: '' })

  const now = Date.now()
  const times = (recent.get(req.profile.id) ?? []).filter((t) => now - t < 60_000)
  if (times.length >= PER_PERSON) return res.status(429).json({ error: 'Too many tries. Please wait a minute.' })

  // One lookup per second for the whole app. Do not let the line grow long
  const turn = Math.max(now, nextTurn)
  if (turn - now > 5000) return res.status(429).json({ error: 'The map is busy. Please try again.' })
  nextTurn = turn + 1100
  recent.set(req.profile.id, [...times, now])
  await new Promise((done) => setTimeout(done, turn - now))

  const reply = await fetch(`${geocoder}?format=jsonv2&lat=${la}&lon=${ln}&zoom=16&accept-language=en`, {
    headers: { 'User-Agent': agent },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null)
  if (!reply?.ok) return res.status(502).json({ error: 'Could not find the area name' })

  const a = (await reply.json()).address ?? {}
  const area = [a.village ?? a.suburb ?? a.quarter ?? a.neighbourhood, a.city ?? a.town ?? a.municipality].filter(Boolean).join(', ').slice(0, 80)
  if (saved.size >= 5000) saved.delete(saved.keys().next().value) // drop the oldest
  saved.set(key, area)
  res.json({ area })
})

export default router