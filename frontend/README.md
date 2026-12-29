# DUGNAY

A community-based blood donation and request mapping platform.

- **Frontend:** React, Vite, Tailwind CSS, Leaflet
- **Backend:** Node.js, Express
- **Database and login:** Supabase

## What you need

- [Node.js](https://nodejs.org) 22.12 or newer (LTS)
- [Git](https://git-scm.com)
- VS Code or any code editor
- A free [Supabase](https://supabase.com) account

## Folder structure

```
dugnay/
├── backend/        Express API
├── frontend/       React app
├── database/
│   └── migrations/001_schema.sql
└── .gitignore      must list node_modules, .env and dist
```

## 1. Get the code

```bash
git clone <your-repo-url>
cd dugnay
```

## 2. Set up Supabase

**Using the team's existing project?** Skip this step and ask the project manager for the URL and keys.

1. Create a new project named `dugnay` in the **Asia-Pacific** region. Save the database password.
2. Under **Data access**, check **Enable Data API** and **Enable RLS on new tables**. Leave **Grant API access to new tables automatically** unchecked.
3. Open **SQL Editor**, paste all of `database/migrations/001_schema.sql` and click **Run**. Run it only once.
4. Open **Authentication → URL Configuration** and add `http://localhost:5173/reset-password` to the redirect URLs.

## 3. Create the .env files

The **Project URL** is under the **Connect** button. The keys are in **Project Settings → API Keys**.

`backend/.env`

```
PORT=5000
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```

`frontend/.env`

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_API_URL=http://localhost:5000/api
```

> Never push `.env` files to GitHub or show the secret key in screenshots. Share keys with teammates privately.

## 4. Install and run

Open two terminals in the `dugnay` folder.

**Terminal 1 (backend)**

```bash
cd backend
npm install
npm run dev
```

**Terminal 2 (frontend)**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To check the backend, open http://localhost:5000/api/health, which should show `{"ok":true}`.

## 5. Create an admin

Register in the app as a **Requester** using a separate email. Then run this in the Supabase SQL Editor, with that email in lowercase:

```sql
update public.profiles set role = 'admin', status = 'active'
where id = (select id from auth.users where email = 'you@example.com')
returning full_name, role;
```

Refresh the app to see the admin menu.

## 6. Check that it works

1. Register a donor, a requester and a facility.
2. As admin, approve the facility.
3. As the donor, set **Available** and tap **Use my location**.
4. As the requester, post a blood request and pin the facility on the map.
5. As admin, verify the request.
6. As the donor, respond to it, then send a chat message.
7. As the facility, post a donation drive.

## Optional: open it on a phone with ngrok

1. Add this inside `defineConfig({ ... })` in `frontend/vite.config.js`:

```js
server: {
  allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev'],
  proxy: { '/api': 'http://localhost:5000' },
},
```

2. In `frontend/.env`, set `VITE_API_URL=/api`, then restart the frontend.
3. With both servers running, run `ngrok http 5173` and open the `https` link it gives you.
4. For password reset, add `https://<your-ngrok-link>/reset-password` to the Supabase redirect URLs.

## Troubleshooting

| Problem | Fix |
|---|---|
| `node: .env: not found` | Create `backend/.env`. |
| `Cannot GET /` on port 5000 | This is normal. Use `/api/health`. |
| "Failed to fetch" in the app | Start the backend and check `VITE_API_URL`. |
| `.env` changes have no effect | Stop the server and run it again. |
| `type "user_role" already exists` | The SQL was already run. |
| Facility cannot post | An admin must approve it first. |
| Request is not on the map | It must be verified and pinned. |
| Donor is not on the map | Set availability and use **Use my location**. |
| Reset email does not arrive | Supabase's built-in email is very limited. Test with your Supabase account email, or set up custom SMTP. |

## Not included yet

Installable app (PWA) support and online deployment.