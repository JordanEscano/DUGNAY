import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

const schema = z.object({
  role: z.enum(['donor', 'requester', 'facility']), // admin can never be chosen
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: z.email('Enter a valid email'),
  password: z.string().min(8, 'Password needs at least 8 characters'),
  consent: z.literal(true, 'Please agree to the privacy notice'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']).optional(),
  facilityName: z.string().trim().min(2, 'Enter the facility name').optional(),
})
  .refine((d) => d.role !== 'donor' || d.bloodGroup, 'Choose your blood group')
  .refine((d) => d.role !== 'facility' || d.facilityName, 'Enter the facility name')

// Stop if Supabase returns an error
const check = ({ data, error }) => { if (error) throw error; return data }

router.post('/register', async (req, res) => {
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message })
  const d = parsed.data

  const { data, error } = await supabase.auth.admin.createUser({
    email: d.email, password: d.password, email_confirm: true,
  })
  if (error) return res.status(400).json({ error: error.message })
  const id = data.user.id

  try {
    let facilityId = null
    if (d.role === 'facility') {
      facilityId = check(await supabase.from('facilities').insert({ name: d.facilityName }).select('id').single()).id
    }
    check(await supabase.from('profiles').insert({
      id, role: d.role, full_name: d.fullName, facility_id: facilityId,
      status: d.role === 'facility' ? 'pending' : 'active',
      consented_at: new Date().toISOString(),
    }))
    if (d.role === 'donor') {
      check(await supabase.from('donor_profiles').insert({ user_id: id, blood_group: d.bloodGroup }))
    }
    res.status(201).json({ ok: true })
  } catch (err) {
    console.error(err)
    await supabase.auth.admin.deleteUser(id) // undo a half-made account
    res.status(500).json({ error: 'Could not create the account' })
  }
})

router.get('/me', requireAuth, (req, res) => res.json(req.profile))

router.post('/me', requireAuth, async (req, res) => {
  const d = z.object({
    fullName: z.string().trim().min(2),
    bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']).optional(),
  }).parse(req.body)
  check(await supabase.from('profiles').update({ full_name: d.fullName }).eq('id', req.profile.id))
  if (d.bloodGroup && req.profile.role === 'donor') {
    check(await supabase.from('donor_profiles').update({ blood_group: d.bloodGroup }).eq('user_id', req.profile.id))
  }
  res.json({ ok: true })
})

export default router
