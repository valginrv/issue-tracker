# Issue Tracker

A full-stack issue tracking application built with MongoDB, Express, React, and Node.js using TypeScript.

## What it does

This is a simple issue tracker where teams can manage tasks and bugs. Admins can create and assign issues to team members, who can then update the status as they work. It includes authentication, role-based permissions, and filtering.

## Tech used

**Backend:** Node.js, Express, MongoDB, TypeScript, JWT  
**Frontend:** React, TypeScript, Tailwind CSS, Axios  
**Tools:** Vite, ESLint, Prettier

## Getting started

You'll need Node.js (v18+) and MongoDB (v5+) installed.

### Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit the `.env` file with your settings:

```
MONGODB_URI=mongodb://127.0.0.1:27017/issue-tracker
JWT_SECRET=put-a-long-random-string-here
PORT=5000
```

Start the server:

```bash
npm run dev
```

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will open at http://localhost:3000

## Using the app

1. Register a new account
2. Login with your email and password
3. You'll see the dashboard with any assigned issues

To make yourself an admin (so you can create issues), open MongoDB and run:

```javascript
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "ADMIN" } }
)
```

Then logout and login again.

## How it works

**For regular users:**
- See only issues assigned to them
- Can update issue status (Open → In Progress → Closed)
- Can edit issue details

**For admins:**
- See all issues in the system
- Can create new issues
- Can assign issues to team members
- Can delete issues
- Can filter by status and priority

## API endpoints

All endpoints use `/api` as the base path.

**Authentication:**
- `POST /auth/register` - Create account
- `POST /auth/login` - Get JWT token
- `GET /auth/me` - Get current user info
- `GET /auth/users` - List all users (for assignment)

**Issues:**
- `POST /issues` - Create issue (admin only)
- `GET /issues` - List issues with filters
- `GET /issues/:id` - Get single issue
- `PATCH /issues/:id` - Update issue
- `DELETE /issues/:id` - Delete issue (admin only)

All issue endpoints require the JWT token in the Authorization header:
```
Authorization: Bearer your-token-here
```

## Environment variables

### Backend (.env)

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/issue-tracker
JWT_SECRET=your-secret-key-minimum-32-characters
JWT_EXPIRES_IN=7d
ALLOWED_ORIGINS=http://localhost:3000
```

The `JWT_SECRET` should be a long random string. You can generate one with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:5000/api
```

## Project structure

```
backend/
  src/
    controllers/  - Handle requests
    models/       - MongoDB schemas
    routes/       - API endpoints
    middleware/   - Auth, validation, errors
    utils/        - Helper functions
    app.ts        - Express setup
    server.ts     - Start server

frontend/
  src/
    api/          - API calls
    components/   - Reusable UI
    pages/        - Main views
    context/      - Auth state
    App.tsx
    main.tsx
```

## Security notes

- Passwords are hashed with bcrypt before saving
- JWT tokens expire after 7 days
- Rate limiting prevents brute force (5 login attempts per 15 min)
- Input validation on both frontend and backend
- CORS configured for allowed origins

## Design decisions

**Why JWT in localStorage?**  
It's simpler than cookies for a demo project. In production, you'd want httpOnly cookies for better security.

**Why client-side filtering for search?**  
The dataset is small enough that it's faster to filter in the browser. For larger apps, you'd implement server-side search.

**Why no email verification?**  
Keeps the setup simple - no email service needed. Easy to add later with something like SendGrid.

**Why no file uploads?**  
Didn't want to deal with S3 or file storage for this demo. Could add it with multer and AWS S3.

**User sees only assigned issues**  
This was a requirement - regular users should only see tasks assigned to them, not everything in the system.

## Common issues

**MongoDB not connecting:**
- Check if MongoDB is running: `mongod --version`
- Try using `127.0.0.1` instead of `localhost` in the connection string
- Make sure the port (27017) isn't blocked

**CORS errors:**
- Check that `ALLOWED_ORIGINS` in backend .env includes your frontend URL
- Restart both servers after changing .env files

**Token expired:**
- Just login again to get a new token
- Tokens last 7 days by default

**Can't delete issues:**
- Only admins can delete - check your role in MongoDB
- Make sure you logged out and back in after changing to admin

## Running in production

You'll want to:
- Use environment variables for all secrets (never commit .env)
- Enable MongoDB authentication
- Use HTTPS (get SSL certificate)
- Set `NODE_ENV=production`
- Use a process manager like PM2
- Set up proper logging
- Configure CORS for your actual domain

## Scripts

**Backend:**
```bash
npm run dev      # Development with auto-reload
npm run build    # Compile TypeScript
npm start        # Run production build
```

**Frontend:**
```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Test production build
```

## What's missing (known limitations)

- No forgot password flow
- No email notifications
- No file attachments on issues
- No real-time updates (need to refresh)
- No audit log of changes
- No dark mode
- Search only works on loaded issues

These are deliberate omissions to keep the project focused. They're all relatively easy to add if needed.

## License

MIT - use it however you want.