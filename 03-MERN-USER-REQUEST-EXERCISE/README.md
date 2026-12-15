# 03 MERN User and Request (Bank Loan Requests)

## Run in VS Code
1. Put this folder inside your `MERN-FSD` folder, next to the Exercise 1 and 2 folders.
2. Open `MERN-FSD` in VS Code, then open a terminal (Terminal > New Terminal).
3. Install and create `.env`:

       cd 03-MERN-USER-REQUEST-EXERCISE
       npm install
       cp .env.example .env
       node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

4. Paste the long value after `JWT_SECRET=` in `.env`.
5. Make sure MongoDB is running, then:

       node scripts/createAdmin.js
       node index.js

6. Remove the `ADMIN_PASSWORD` line from `.env` after the admin is created.

## Test in Postman
1. Import `postman/MERN-FSD_Bank_Requests.postman_collection.json`.
2. Start with an empty `mern_fsd_bank_requests` database, apart from the ADMIN.
3. Run the whole collection in order (Run collection). Numbers match Section 9 of the problem statement.

Running it a second time needs the users and requests removed first (keep the ADMIN),
because USER B stays registered. If your admin email or password differs,
change the collection variables.

## Check in MongoDB Compass (Section 10)
- Two collections: `users`, `requests`
- `requests.user` is an ObjectId
- Passwords are bcrypt hashes
- Exactly one ADMIN

## Commit
    git add .
    git commit -m "feat: add user and request models with request lifecycle"
    git push

Do not run `git init`.
