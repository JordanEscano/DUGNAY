import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
router.use(requireAuth)
const check = ({ data, error }) => { if (error) throw error; return data }

router.get('/', async (req, res) => {
  const me = req.profile
  const rows = check(await supabase.from('drives')
    .select('*, drive_registrations(user_id, checked_in_at), poster:profiles!drives_posted_by_fkey(facilities(name))')
    .gte('ends_at', new Date().toISOString()).order('starts_at'))
  res.json(rows.map(({ posted_by, check_in_code, drive_registrations: r, poster, ...d }) => ({
    ...d,
    poster: poster?.facilities?.name ?? 'DUGNAY Administrator',
    interested: r.some((x) => x.user_id === me.id),
    count: r.length,
    attended: r.filter((x) => x.checked_in_at).length,
    code: me.role === 'admin' || posted_by === me.id ? check_in_code : null,
  })))
})

router.post('/', async (req, res) => {
  const { role, status, id } = req.profile
  if (role !== 'admin' && !(role === 'facility' && status === 'active')) return res.status(403).json({ error: 'Only admins and approved facilities can post drives' })
  const data = z.object({
    title: z.string().trim().min(3, 'Enter a title'),
    venue: z.string().trim().min(3, 'Enter the venue'),
    starts_at: z.iso.datetime(),
    ends_at: z.iso.datetime(),
  }).refine((d) => new Date(d.ends_at) > new Date(d.starts_at), 'End time must be after the start').parse(req.body)
  check(await supabase.from('drives').insert({ ...data, posted_by: id }))
  res.status(201).json({ ok: true })
})

router.post('/checkin', async (req, res) => {
  const { code } = z.object({ code: z.string() }).parse(req.body)
  const drive = check(await supabase.from('drives').select('id, title, starts_at, ends_at').eq('check_in_code', code).single())
  const now = Date.now()
  // Opens one hour before the drive starts
  if (now < new Date(drive.starts_at) - 3600000 || now > new Date(drive.ends_at)) return res.status(400).json({ error: 'Check-in is not open for this drive' })
  check(await supabase.from('drive_registrations').upsert({ drive_id: drive.id, user_id: req.profile.id, checked_in_at: new Date().toISOString() }))
  res.json({ title: drive.title })
})

router.post('/:id/interest', async (req, res) => {
  check(await supabase.from('drive_registrations').upsert({ drive_id: req.params.id, user_id: req.profile.id }))
  res.json({ ok: true })
})

export default router
