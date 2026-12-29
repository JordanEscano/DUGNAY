// Plain-language words used across the app.
// Keep these in line with the glossary shown on the Home page.

export const statusLabel = {
  pending_review: 'Waiting for check',
  verified: 'Open',
  receiving_responses: 'Open',
  fulfilled: 'Done',
  cancelled: 'Closed',
  expired: 'Closed',
}

export const statusTone = {
  pending_review: 'bg-amber-50 text-amber-800',
  verified: 'bg-green-50 text-green-800',
  receiving_responses: 'bg-blue-50 text-blue-800',
  fulfilled: 'bg-stone-100 text-stone-700',
  cancelled: 'bg-stone-100 text-muted',
  expired: 'bg-stone-100 text-muted',
}

export const roleLabel = {
  donor: 'Donor',
  requester: 'Requester',
  facility: 'Hospital or blood center',
  admin: 'Administrator',
}

export const glossary = [
  ['Verified', 'An admin, or the hospital or blood center the request is for, has checked it.'],
  ['Waiting for check', 'The request is sent but not yet verified. Donors cannot see it yet.'],
  ['Open', 'Verified and still needed. Donors can respond.'],
  ['Done', 'The requester marked the blood as found.'],
  ['Closed', 'The request was cancelled, or its needed-by time has passed.'],
  ['Donor', 'Someone who can give blood. Donors choose when they can be contacted.'],
  ['Drive', 'A donation event posted by an admin or a hospital or blood center.'],
  ['Check-in', 'Recording that you came to a drive by scanning its QR code at the venue.'],
]

export const requestQrHelp = 'Share this QR code or link so people can see this request and reply in DUGNAY. It shows no phone numbers or patient details.'
export const driveQrHelp = 'Show this at the venue. People scan it to check in.'
