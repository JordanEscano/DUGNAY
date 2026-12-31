import { Router } from 'express'
import { z } from 'zod'
import { supabase } from '../config/supabase.js'
import { requireAuth } from '../middleware/requireAuth.js'

import { openChat, blockedBetween } from './chat.js'
import { logAction } from '../lib/log.js'

const router = Router()
router.use(requireAuth)

const check = ({ data, error }) => { if (error) throw error; return data }
const open = ['verified', 'receiving_responses']
const active = ['pending_review', ...open]
const live = ['accepted', 'donated', 'no_show']   // donor responses that still count
const isReviewer = (p) => p.role === 'admin' || (p.role === 'facility' && p.status === 'active')
const deny = (res, error = 'You cannot do that') => res.status(403).json({ error })
const byId = async (id) => check(await supabase.from('blood_requests')
  .select('status, requester_id, facility_name, needed_by, route, target_donor_id, donate_at').eq('id', id).single())
const setRow = async (id, changes) => check(await supabase.from('blood_requests').update(changes).eq('id', id))
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
const manilaDate = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })

// Requests whose needed-by time has passed become Expired.
// Called on a timer (server.js) and before each list is loaded.
export async function expireOverdue() {
  check(await supabase.from('blood_requests').update({ status: 'expired' })
    .lt('needed_by', new Date().toISOString()).in('status', active))
}

// Admins can review any request. An approved facility can review only
// requests for its own hospital or blood center.
async function mayReview(profile, facilityName) {
  if (!isReviewer(profile)) return false
  if (profile.role === 'admin') return true
  const own = check(await supabase.from('profiles').select('facilities(name)').eq('id', profile.id).single())
  return Boolean(own.facilities?.name) && sameName(own.facilities.name, facilityName)
}

const schema = z.object({
  blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'], 'Choose a blood group'),
  bags: z.number().int().min(1).max(20),
  facility_name: z.string().trim().min(3, 'Enter the facility').max(120),
  needed_by: z.iso.datetime().refine((d) => new Date(d) > new Date(), 'Choose a future date and time'),
  donate_at: z.iso.datetime().refine((d) => new Date(d) > new Date(), 'Choose a future date and time for the donation'),
  place_address: z.string().trim().min(5, 'Enter the hospital address').max(200),
  instructions: z.string().trim().max(500).optional(),
  lat: z.number('Tap the map to pin the facility').min(-90).max(90),
  lng: z.number().min(-180).max(180),
  route: z.enum(['facility', 'donor']).default('facility'),
  target_donor_id: z.uuid().optional(),
}).refine((d) => d.route !== 'donor' || d.target_donor_id, 'Choose the donor to ask')

router.get('/', async (req, res) => {
  const me = req.profile
  await expireOverdue()
  // Who can see which requests:
  // - admins: all active requests
  // - facilities: active facility requests
  // - donors: open facility requests, plus direct requests sent to them
  // - everyone: their own requests
  // Donors keep seeing requests they answered, even after those are finished
  const answered = me.role === 'donor'
    ? check(await supabase.from('request_responses').select('request_id').eq('donor_id', me.id))
    : []
  const scope = [
    me.role === 'admin' ? `status.in.(${active})`
      : isReviewer(me) ? `and(status.in.(${active}),route.eq.facility)`
        : `and(status.in.(${open}),route.eq.facility)`,
    ...(me.role === 'donor' ? [`and(status.in.(${open}),target_donor_id.eq.${me.id})`] : []),
    ...(answered.length ? [`id.in.(${answered.map((a) => a.request_id)})`] : []),
    `requester_id.eq.${me.id}`,
  ].join(',')
  // Facilities see which requests belong to their own hospital or blood center
  const ownName = me.role === 'facility'
    ? check(await supabase.from('profiles').select('facilities(name)').eq('id', me.id).single()).facilities?.name
    : null
  const canReview = (facilityName) => me.role === 'admin' || (isReviewer(me) && Boolean(ownName) && sameName(ownName, facilityName))
  const rows = check(await supabase.from('blood_requests').select('*, request_responses(donor_id, status)')
    .or(scope).order('needed_by'))
  res.json(rows.map(({ requester_id, reviewed_by, request_responses: r, ...row }) => {
    const counted = r.filter((x) => live.includes(x.status))
    return {
      ...row,
      mine: requester_id === me.id,
      responses: counted.length,
      responded: counted.some((x) => x.donor_id === me.id),
      reviewable: canReview(row.facility_name),
    }
  }))
})

// Never send donor names to the map
router.get('/donors', async (req, res) => {
  const rows = check(await supabase.from('donor_profiles')
    .select('user_id, blood_group, availability, approx_lat, approx_lng, area, contact_days, contact_start, contact_end')
    .neq('availability', 'unavailable').not('approx_lat', 'is', null))
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Manila' }))
  const day = now.getDay() || 7
  const time = now.toTimeString().slice(0, 8)
  res.json(rows.map(({ contact_days: days, contact_start: from, contact_end: to, ...d }) => {
    const inHours = !from || !to || (from <= to ? time >= from && time <= to : time >= from || time <= to)
    const inDays = !days.length || days.includes(day)
    return d.availability === 'available' && !(inHours && inDays) ? { ...d, availability: 'outside_hours' } : d
  }))
})

router.post('/', async (req, res) => {
  const { role, status, id } = req.profile
  if (!['requester', 'facility'].includes(role) || status !== 'active') return deny(res, 'Only requesters and approved facilities can post requests')
  const data = schema.parse(req.body)
  const { target_donor_id, ...rest } = data
  if (data.route === 'donor') {
    if (target_donor_id === id) return res.status(400).json({ error: 'You cannot ask yourself' })
    const donor = check(await supabase.from('donor_profiles').select('user_id')
      .eq('user_id', target_donor_id).neq('availability', 'unavailable').maybeSingle())
    if (!donor) return res.status(400).json({ error: 'This donor is not available right now' })
  }
  // A direct request goes straight to the chosen donor. No facility check is needed,
  // because only that one donor can see it and can say no.
  const row = data.route === 'donor' ? { ...rest, target_donor_id, status: 'verified' } : rest
  res.status(201).json(check(await supabase.from('blood_requests').insert({ ...row, requester_id: id }).select('id').single()))
})

router.post('/:id/status', async (req, res) => {
  const { status, reason } = z.object({ status: z.enum(['verified', 'fulfilled', 'cancelled']), reason: z.string().trim().max(300).optional() }).parse(req.body)
  const row = await byId(req.params.id)
  const reviewer = await mayReview(req.profile, row.facility_name)
  const manager = reviewer || row.requester_id === req.profile.id
  const ok = status === 'verified' ? reviewer && row.status === 'pending_review'
    : manager && (status === 'fulfilled' ? open : active).includes(row.status)
  if (!ok) return deny(res, status === 'verified' ? 'Only an admin or the request\'s own hospital or blood center can verify it' : undefined)
  const review = status === 'verified' ? { reviewed_by: req.profile.id, reviewed_at: new Date().toISOString() } : {}
  const byAdmin = req.profile.role === 'admin'
  if (byAdmin && status === 'cancelled' && row.requester_id !== req.profile.id && !reason) return res.status(400).json({ error: 'Type a reason for rejecting this request' })
  await setRow(req.params.id, { status, ...review })
  if (byAdmin) await logAction(req.profile, { verified: 'Verified request', fulfilled: 'Marked request fulfilled', cancelled: 'Rejected request' }[status], req.params.id, `${row.blood_group} · ${row.facility_name}`, reason)
  res.json({ ok: true })
})

// A donor says "I can come"
router.post('/:id/respond', async (req, res) => {
  if (req.profile.role !== 'donor') return deny(res, 'Only donors can respond')
  const row = await byId(req.params.id)
  if (row.route === 'donor' && row.target_donor_id !== req.profile.id) return deny(res, 'This request was not sent to you')
  if (!open.includes(row.status)) return deny(res, 'This request is closed')
  if (new Date(row.needed_by) < new Date()) return deny(res, 'This request has passed its needed-by time')
  if (await blockedBetween(req.profile.id, row.requester_id)) return deny(res, 'You cannot respond to this request')
  await openChat(req.profile.id, row.requester_id, req.params.id)
  check(await supabase.from('request_responses').upsert({
    request_id: req.params.id, donor_id: req.profile.id, status: 'accepted', donated_at: null,
  }))
  await setRow(req.params.id, { status: 'receiving_responses' })
  res.json({ ok: true })
})

// A donor says "no" to a direct request. The request closes.
router.post('/:id/decline', async (req, res) => {
  if (req.profile.role !== 'donor') return deny(res, 'Only donors can decline')
  const row = await byId(req.params.id)
  if (row.route !== 'donor' || row.target_donor_id !== req.profile.id) return deny(res, 'This request was not sent to you')
  if (!open.includes(row.status)) return deny(res, 'This request is closed')
  check(await supabase.from('request_responses').upsert({ request_id: req.params.id, donor_id: req.profile.id, status: 'declined' }))
  await setRow(req.params.id, { status: 'cancelled' })
  res.json({ ok: true })
})

// A donor who said yes changes their mind
router.post('/:id/cancel-response', async (req, res) => {
  if (req.profile.role !== 'donor') return deny(res, 'Only donors can cancel')
  const row = await byId(req.params.id)
  if (!open.includes(row.status)) return deny(res, 'This request is closed')
  check(await supabase.from('request_responses').update({ status: 'cancelled' })
    .eq('request_id', req.params.id).eq('donor_id', req.profile.id).eq('status', 'accepted'))
  if (row.route === 'donor') await setRow(req.params.id, { status: 'cancelled' })
  res.json({ ok: true })
})

// The list of donors for a request. Only the requester or the reviewer can see it.
router.get('/:id/responders', async (req, res) => {
  const row = await byId(req.params.id)
  const manager = row.requester_id === req.profile.id || await mayReview(req.profile, row.facility_name)
  if (!manager) return deny(res)
  const rows = check(await supabase.from('request_responses')
    .select('donor_id, status, donated_at, created_at, profiles(full_name)')
    .eq('request_id', req.params.id).order('created_at'))
  res.json(rows.map((r) => ({
    donor_id: r.donor_id,
    name: r.profiles?.full_name ?? 'Donor',
    status: r.status,
    donated_at: r.donated_at,
  })))
})

// A donor who said yes opens the private chat with the requester
router.post('/:id/chat', async (req, res) => {
  const me = req.profile.id
  const row = await byId(req.params.id)
  const response = check(await supabase.from('request_responses').select('status')
    .eq('request_id', req.params.id).eq('donor_id', me).maybeSingle())
  if (!live.includes(response?.status)) return deny(res, 'You can only message about requests you said yes to')
  if (await blockedBetween(me, row.requester_id)) return deny(res, 'You cannot message this person')
  res.json(await openChat(me, row.requester_id, req.params.id))
})

// The requester opens the private chat with a donor who said yes
router.post('/:id/responders/:donorId/chat', async (req, res) => {
  const donorId = z.uuid().parse(req.params.donorId)
  const me = req.profile.id
  const row = await byId(req.params.id)
  if (row.requester_id !== me) return deny(res, 'Only the person who posted this request can message the donor')
  const response = check(await supabase.from('request_responses').select('status')
    .eq('request_id', req.params.id).eq('donor_id', donorId).maybeSingle())
  if (!['accepted', 'donated'].includes(response?.status)) return deny(res, 'You can only message donors who said yes')
  if (await blockedBetween(me, donorId)) return deny(res, 'You cannot message this person')
  res.json(await openChat(me, donorId, req.params.id))
})

// Mark a donor as donated (or no-show). "Donated" also adds a donation record for the donor.
router.post('/:id/responders/:donorId', async (req, res) => {
  const { status } = z.object({ status: z.enum(['donated', 'no_show']) }).parse(req.body)
  const donorId = z.uuid().parse(req.params.donorId)
  const row = await byId(req.params.id)
  const manager = row.requester_id === req.profile.id || await mayReview(req.profile, row.facility_name)
  if (!manager) return deny(res)
  const response = check(await supabase.from('request_responses').select('status')
    .eq('request_id', req.params.id).eq('donor_id', donorId).maybeSingle())
  if (response?.status !== 'accepted') return deny(res, 'Only donors who said yes can be marked')
  const donated = status === 'donated'
  check(await supabase.from('request_responses')
    .update({ status, donated_at: donated ? new Date().toISOString() : null })
    .eq('request_id', req.params.id).eq('donor_id', donorId))
  if (donated) {
    check(await supabase.from('donation_records').insert({
      donor_id: donorId,
      donated_on: manilaDate(row.donate_at ?? new Date()),
      place: row.facility_name,
    }))
  }
  res.json({ ok: true })
})

router.post('/:id/report', async (req, res) => {
  const { reason } = z.object({ reason: z.string().trim().min(3, 'Describe the problem').max(500) }).parse(req.body)
  check(await supabase.from('reports').insert({ reporter_id: req.profile.id, target_type: 'request', target_id: req.params.id, reason }))
  res.json({ ok: true })
})

export default router