import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { supabase } from './config/supabase.js'
import chat from './routes/chat.js'
import admin from './routes/admin.js'
import drives from './routes/drives.js'
import notifications from './routes/notifications.js'
import auth from './routes/auth.js'
import donor from './routes/donor.js'
import area from './routes/area.js'
import requests, { expireOverdue } from './routes/requests.js'

const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL }))
app.use(express.json())
app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', auth)
app.use('/api/donor', donor)
app.use('/api/area', area)
app.use('/api/requests', requests)
app.use('/api/chats', chat)
app.use('/api/drives', drives)
app.use('/api/admin', admin)
app.use('/api/notifications', notifications)

// Public: only what the QR card shows
app.get('/api/share/:code', async (req, res) => {
  const { data } = await supabase.from('blood_requests')
    .select('id, blood_group, bags, facility_name, needed_by')
    .eq('share_code', req.params.code).in('status', ['verified', 'receiving_responses'])
    .gt('needed_by', new Date().toISOString()).maybeSingle()
  if (!data) return res.status(404).json({ error: 'This request is closed or does not exist' })
  res.json(data)
})

app.use((err, req, res, next) => {
  const invalid = err.name === 'ZodError'
  if (!invalid) console.error(err)
  res.status(invalid ? 400 : 500).json({ error: invalid ? err.issues[0].message : 'Something went wrong' })
})

const port = process.env.PORT || 5000
app.listen(port, () => console.log(`API running on http://localhost:${port}`))

// Mark overdue requests as Expired every 5 minutes, even when nobody is browsing
setInterval(() => expireOverdue().catch((err) => console.error('expiry check failed', err)), 5 * 60 * 1000)