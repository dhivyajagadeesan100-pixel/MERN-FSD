# Exercise 05: Loan Request Workflow

React (Vercel) + Express (Render) + MongoDB Atlas.

## Run locally
1. `cd server`, `npm install`, copy `.env.example` to `.env` and fill it in.
2. `node scripts/createAdmin.js` (once), then delete `ADMIN_PASSWORD` from `.env`.
3. `npm start` and check http://localhost:5000/health
4. In a second terminal: `cd client`, `npm install`, `npm run dev`, open http://localhost:5173

## Deploy
- Render: Root Directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`, Build `npm install`, Start `npm start`.
  Variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `NODE_ENV=production`.
- Put the Render URL in `client/vercel.json`, commit and push.
- Vercel: Root Directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`, preset Vite.
