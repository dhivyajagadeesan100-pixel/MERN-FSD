# MERN FSD - Exercise 1: User Management API

## Setup
1. Open this folder in VS Code.
2. Run `npm install` in the terminal.
3. Copy `.env.example` to a new file named `.env`.
4. Put your MongoDB Atlas connection string after `MONGO_URI=` in `.env`.
5. Run `npm run dev`.

The API runs on port 5000 by default. Health check: `GET http://localhost:5000/health`.

## User endpoints
- `POST /api/users` - create a user
- `GET /api/users` - list users
- `GET /api/users/:id` - get one user
- `PATCH /api/users/:id` - partially update a user
- `PUT /api/users/:id` - update (also supports partial fields)
- `DELETE /api/users/:id` - delete a user

Password must be at least 8 characters and include uppercase, lowercase and a special character. Age must be an integer of at least 18. Passwords are hashed before saving and are not returned in API responses.

Do not upload or commit your real `.env` file.
