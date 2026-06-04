hey, so this is my submission for the fullstack intern challenge. let me just quickly explain what i did and why.

---

so for the frontend i used Next.js with React. i know the task just said ReactJs but Next.js is basically React with routing and stuff built in, so it felt like the right call instead of setting up react router manually. for styling i used Tailwind CSS because honestly writing plain CSS for a whole app would take forever and tailwind just makes things fast.

for the backend i went with Express.js + TypeScript on Node.js. the database is PostgreSQL hosted on Supabase. for auth i used JWT tokens stored in cookies, passwords are hashed with bcrypt. validation is done with Zod on both the backend (api level) and the frontend has its own form validation too.

---

here's what i actually built:

**three roles** — admin, normal user, and store owner. each one sees a completely different UI when they log in.

**admin** can:
- see a dashboard with total users, stores, and ratings count
- add new users (including other admins and store owners)
- add new stores and link them to an owner
- view a full list of users with filters (name, email, address, role) and sorting
- click on any user to see their details (if they're a store owner it shows their rating too)
- view all stores with their ratings

**normal user** can:
- register and log in
- browse all stores, search by name or address, sort by any column
- see the overall rating of each store AND their own submitted rating
- submit a rating (1-5 stars) or modify it later (it's an upsert so one rating per store per user)

**store owner** can:
- log in and see their own dashboard
- see a list of everyone who rated their store, their rating, and the date
- see their store's average rating

**all roles** can update their password from the settings page.

---

form validations are exactly as specified — name 20-60 chars, address max 400, password 8-16 with uppercase and special character, standard email format. all tables have ascending/descending sorting on the column headers.

the api is clean REST — /api/auth, /api/admin, /api/stores, /api/ratings, /api/owner. everything is protected by JWT middleware and role-based guards so users can't hit routes they're not supposed to.

---

that's pretty much it. lmk if anything needs clarification.

email: arbatatharva130@gmail.com
