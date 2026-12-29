# DUGNAY: changes in this pass

No database changes. Nothing in the schema was altered, so no new migration is needed.

## 1. Safety and correctness (backend)
- Facilities can now verify, fulfil or cancel only requests for their own hospital or blood center. Admins can still act on any request.
- Blocking now stops new chats and responses, not just messages in an existing chat.
- Requests whose needed-by time has passed are marked Expired every 5 minutes by a timer in server.js, not only when someone opens the list.
- Donors cannot respond to a request after its needed-by time.
- The Share QR button appears only on your own requests (shown to requesters and facilities, not donors).
- The share page shows "Waiting for verification" for pending requests instead of a QR code that would fail to open.

## 2. Sign-up and home
- Sign-up asks "What brings you here?" with plain choices: I want to donate / I need blood / Hospital or blood center (needs approval).
- A hospital or blood center sees a note that an admin must approve the account first.
- New Home page (/home) with three main actions for each role, a waiting message for pending facilities, and the glossary.
- Bottom menu starts with Home. Donors see "Needs near me" instead of "Requests".

## 3. Plain words
- Request statuses for users: Waiting for check, Open, Done, Closed (stored values are unchanged).
- Status bar shows three steps: Waiting for check, Open, Done.
- Explanations under the request QR code and the drive check-in QR code.
- Shared labels live in src/lib/labels.js.
- The "Mark fulfilled" button is now "Mark as done".
- The shared page button is "Sign in to respond" when you are signed out, and "Respond in DUGNAY" when you are signed in.
- Landing page role names and status names match the app.

## Not included
- Testing with real users, and the visual redesign.
- Drive editing or cancelling, email verification, and linking donation records to reminders.

## 4. Facility section (second pass)
- Hospitals and blood centers have their own section at /facility, with their own bottom menu and pages: Home, Requests, Drives, Messages, Profile. These pages do not use the donor or requester screens.
- Facilities see a "Your hospital" label and can act only on their own requests (backend adds a `reviewable` flag to GET /requests).
- While a facility is waiting for approval, only Home and Profile are open.
- Sign-in sends each role to its own home (src/lib/homePath.js).
- Home is no longer in the donor and requester bottom menu. Donors and requesters reach it from the Profile page (Home icon) or the DUGNAY logo on desktop.
- Messages and chat are the one shared screen. The Messages component now takes base and requestPath props, so facility chats stay inside /facility.
- Still shared: "Ask for blood" on the facility Requests page opens the normal request form (/requests/new) in the donor/requester section.

## 5. Two ways to ask, and donation appointments (third pass)
- New database migration: database/migrations/002_donation_appointments.sql. Run it once after 001_schema.sql. The new backend code will fail without it.
- Requesters choose one of two routes:
  - Ask the hospital or blood center: the request is checked first, then donors see it (as before).
  - Ask one donor directly: picked from the map with the new "Ask" button. Only that donor sees it, with no hospital check. The donor can say yes or no.
- Every request now has a donation date and time, the hospital address, and optional notes for donors.
- A donor who says "I can come" is booked. The request page shows the time, place, notes, and a Google Maps link. A donor can cancel their spot. A direct-request donor can decline.
- The donor's Home page shows "Your donation" with the time, place, and directions.
- Notifications remind a donor about bookings in the next 48 hours.
- The requester and the hospital see the list of donors who said yes, and can mark each one Donated or Did not come.
- Marking a donor Donated adds a donation record for them, which fixes the earlier gap between records and reminders.
