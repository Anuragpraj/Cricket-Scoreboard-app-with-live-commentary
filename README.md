# 🏏 Live Cricket Scoreboard - Complete Beginner's Guide

## What is This Project?

This is a **Full-Stack Web Application** that lets you:
- **Admins**: Create cricket matches, update scores in real-time, add commentary
- **Users**: View live scores, watch match updates, read ball-by-ball commentary

## What is "Full-Stack"?

"Full-Stack" means the project has TWO parts:
1. **Frontend** (what you SEE in the browser) - Built with React
2. **Backend** (the engine running behind the scenes) - Built with Node.js + Express + MongoDB

Think of it like a restaurant:
- **Frontend** = The dining area (tables, menu, decor)
- **Backend** = The kitchen (chefs, ingredients, cooking)
- **Database** = The pantry (where everything is stored)

## Project Structure

```
cricket-scoreboard/
├── frontend/                          # REACT APP (what users see)
│   ├── public/
│   │   └── index.html                 # Main HTML file (the page frame)
│   ├── src/
│   │   ├── index.js                   # App starter (ignition key)
│   │   ├── App.js                     # Main component (the brain)
│   │   ├── App.css                    # Styles (colors, fonts, layout)
│   │   └── components/
│   │       ├── Login.js               # Login page
│   │       ├── Register.js            # Registration page
│   │       ├── AdminPanel.js          # Admin control center
│   │       ├── UserDashboard.js       # User viewing page
│   │       └── Profile.js             # User profile page
│   └── package.json                   # Frontend dependencies
│
└── backend/                           # SERVER (the engine)
    ├── server.js                      # Main server file
    └── package.json                   # Backend dependencies
```

## Technologies Used

### Frontend (React)
- **React** - JavaScript library for building user interfaces
- **React Router** - Page navigation without reloading
- **Axios** - HTTP requests to backend
- **CSS** - Styling and layout

### Backend (Node.js)
- **Node.js** - JavaScript runtime for servers
- **Express** - Web framework for Node.js
- **MongoDB** - Database for storing data
- **Mongoose** - MongoDB object modeling
- **Bcryptjs** - Password hashing (security)
- **JWT** - JSON Web Tokens (authentication)
- **CORS** - Cross-Origin Resource Sharing

## How to Run This Project

### Prerequisites (Install These First)

You need to install these programs on your computer:

1. **Node.js** (JavaScript runtime)
   - Download from: https://nodejs.org
   - Choose the LTS (Long Term Support) version
   - This also installs **npm** (Node Package Manager)

2. **MongoDB** (Database)
   - Download from: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud database) - free tier available

### Step 1: Start MongoDB

**Windows:**
```cmd
mongod
```

**Mac:**
```bash
mongod --dbpath /path/to/data/directory
```

**Linux:**
```bash
sudo systemctl start mongod
```

You should see: "Waiting for connections on port 27017"

### Step 2: Start the Backend Server

Open a terminal/command prompt:

```bash
# Navigate to backend folder
cd backend

# Install dependencies (first time only)
npm install

# Start the server
npm start
```

You should see: "Server running on port 5000"
"MongoDB Connected Successfully!"

The server is now running at: http://localhost:5000

### Step 3: Start the Frontend

Open a NEW terminal (keep the backend running):

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies (first time only)
npm install

# Start the React app
npm start
```

Your browser should automatically open to: http://localhost:3000

### Step 4: Create an Admin Account

1. Click "Register" on the home page
2. Fill in the form:
   - Username: admin
   - Email: admin@example.com
   - Password: admin123
   - Account Type: **Admin**
3. Click "Create Account"
4. You'll be redirected to login after 2 seconds
5. Login with your credentials

### Step 5: Create a Match (Admin)

1. Go to "Admin Panel" in the navbar
2. Click "Matches" tab
3. Fill the "Create New Match" form:
   - Team A: India
   - Team B: Australia
   - Toss Winner: India
   - Chose to: Bat
   - Batsman 1: Rohit Sharma
   - Batsman 2: Virat Kohli
   - Bowler: Mitchell Starc
   - Status: Live
   - Team A Batting
4. Click "Create Match"

### Step 6: Update Scores (Admin)

1. Click "Update" on your created match
2. You'll be taken to the "Live Score" tab
3. Click score buttons:
   - "+1 Run" - adds 1 run
   - "+4 Runs" - adds 4 runs
   - "+6 Runs" - adds 6 runs
   - "Wicket!" - adds 1 wicket
   - "+0.1 Over" - advances the over
4. Add commentary in the form below
5. Watch the User Dashboard update in real-time!

### Step 7: View as User

1. Open an incognito/private browser window
2. Go to http://localhost:3000
3. Register as a regular User (not Admin)
4. Login
5. Go to "Dashboard"
6. See the live match with real-time updates!

## How the App Works (For Beginners)

### The Login Process

```
1. User types username + password
2. Frontend sends to backend: POST /api/auth/login
3. Backend checks database for user
4. Backend compares password with stored hash
5. If correct, backend creates JWT token
6. Backend sends token to frontend
7. Frontend saves token in localStorage
8. User is now logged in!
```

### Creating a Match

```
1. Admin fills match form
2. Frontend sends to backend: POST /api/matches
3. Backend validates data
4. Backend saves match to MongoDB
5. Backend sends back the new match
6. Frontend adds match to the list
```

### Live Score Updates

```
1. Admin clicks "+4 Runs" button
2. Frontend sends: PUT /api/matches/123 { scoreA: 24 }
3. Backend updates match in database
4. Backend sends back updated match
5. Frontend updates the display
6. User Dashboard auto-refreshes every 5 seconds
7. Users see the new score!
```

### Auto-Refresh (Real-Time Updates)

The User Dashboard automatically fetches new data every 5 seconds.
This means:
- Users don't need to refresh the page
- Scores update automatically
- Commentary appears in real-time
- It's like watching a live TV broadcast!

## Common Errors and Solutions

### "MongoDB Connection Error"
**Problem:** MongoDB is not running
**Solution:** Start MongoDB first (see Step 1)

### "Cannot find module 'react'"
**Problem:** Dependencies not installed
**Solution:** Run `npm install` in both frontend and backend folders

### "Port 5000 already in use"
**Problem:** Another program is using port 5000
**Solution:** Kill the other process or change the port

### "Proxy error: Could not proxy request"
**Problem:** Backend is not running
**Solution:** Make sure backend server is started (Step 2)

## Understanding the Code

Each file has detailed comments explaining:
- What the file does
- Why each part is needed
- How it works
- Key concepts explained

Read the comments in this order:
1. `index.html` - The page structure
2. `index.js` - Where React starts
3. `App.js` - The main app component
4. `App.css` - Styling explained
5. `Login.js` - Authentication flow
6. `Register.js` - Account creation
7. `AdminPanel.js` - Match management
8. `UserDashboard.js` - Live viewing
9. `Profile.js` - User profile
10. `server.js` - Backend API

## Key Concepts Explained

### What is React?
React is a JavaScript library for building user interfaces. It lets you create reusable "components" (like LEGO bricks) that combine to make a full website.

### What is a Component?
A component is a piece of code that displays something on screen. Examples: a button, a form, a navigation bar, an entire page.

### What is State?
State is data that changes over time and causes the UI to update. Example: when you type in a form, the state updates, and the input shows your typing.

### What is a Hook?
Hooks are special functions that let you use React features. The most common are:
- `useState` - Store changing data
- `useEffect` - Run side effects (like fetching data)
- `useNavigate` - Change pages

### What is an API?
API (Application Programming Interface) is a set of rules for how programs talk to each other. Our frontend uses the backend API to get and save data.

### What is a Database?
A database is a structured way to store data permanently. MongoDB stores data as "documents" (like JSON objects) in "collections" (like folders).

### What is Authentication?
Authentication is verifying who you are. We use:
- **Registration** - Create an account
- **Login** - Prove your identity
- **JWT Token** - Digital ID card that proves you're logged in

### What is Authorization?
Authorization is checking what you're ALLOWED to do. We use:
- **Role-based access** - Admins can manage matches, Users can only view
- **Middleware** - Code that checks permissions before processing requests

## Next Steps (Learning Path)

1. **Read all the comments** in each file to understand the code
2. **Try modifying things** - change colors, text, add new fields
3. **Add new features** - maybe player statistics, match history
4. **Learn more React** - hooks, context, Redux for state management
5. **Learn more backend** - authentication strategies, database optimization
6. **Deploy online** - use services like Heroku, Vercel, or Netlify

## Need Help?

- **React docs:** https://react.dev
- **Express docs:** https://expressjs.com
- **MongoDB docs:** https://docs.mongodb.com
- **Mongoose docs:** https://mongoosejs.com

## License

MIT License - Free to use, modify, and distribute!
