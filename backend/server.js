// ============================================================================
//  server.js - THE BACKEND SERVER (The Engine Room of Your Application)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This is the BACKEND server - the "engine room" of your application.
// While the frontend (React) handles what users SEE, the backend handles:
//   1. Storing data in the database (MongoDB)
//   2. Checking passwords and creating login tokens
//   3. Processing requests from the frontend
//   4. Sending responses back to the frontend
//
// Think of it like a restaurant:
//   - Frontend = The dining area (what customers see and interact with)
//   - Backend = The kitchen (where the actual work happens)
//   - Database = The pantry (where ingredients are stored)
//
// WHAT IS NODE.JS?
// ----------------
// Node.js is a program that lets you run JavaScript on a computer/server,
// not just in a browser. Normally JavaScript only runs in browsers (Chrome,
// Firefox, etc.). Node.js changed that - now JavaScript can run anywhere.
//
// WHAT IS EXPRESS?
// ----------------
// Express is a "framework" for Node.js. A framework is like a pre-built
// template that makes common tasks easier. Express makes it easy to:
//   - Create a web server
//   - Handle HTTP requests (GET, POST, PUT, DELETE)
//   - Send responses back
//   - Add middleware (code that runs between request and response)
//
// WHAT IS A SERVER?
// -----------------
// A server is a computer program that waits for requests and sends responses.
// When you visit a website, your browser sends a request to the server,
// and the server sends back the webpage.
//
// WHAT IS AN API?
// ---------------
// API stands for Application Programming Interface. It's a set of rules
// that allows different programs to talk to each other.
// Our API has endpoints like:
//   - POST /api/auth/register = create new account
//   - POST /api/auth/login = sign in
//   - GET /api/matches = get all matches
//   - POST /api/matches = create new match
//
// WHAT IS MONGODB?
// ----------------
// MongoDB is a database - a place to store data permanently.
// Unlike spreadsheets or text files, databases are designed to:
//   - Store large amounts of data
//   - Search data quickly
//   - Handle multiple users at once
//   - Keep data safe and organized
//
// MongoDB is a "NoSQL" database, meaning it doesn't use tables like SQL.
// Instead, it stores data as "documents" (like JSON objects).
//
// WHAT IS MONGOOSE?
// -----------------
// Mongoose is a library that makes working with MongoDB easier.
// It provides:
//   - Schemas (blueprints for data structure)
//   - Models (ways to interact with the database)
//   - Validation (automatic data checking)
//   - Query building (easier database searches)
//
// WHAT IS CORS?
// -------------
// CORS = Cross-Origin Resource Sharing. It's a security feature in browsers.
// By default, browsers block requests from one website to another.
// CORS allows our frontend (localhost:3000) to talk to our backend (localhost:5000).
//
// WHAT IS BCRYPT?
// ----------------
// Bcrypt is a library for password hashing. Hashing is a one-way process
// that converts a password into a scrambled string. Even if hackers steal
// the database, they can't reverse the hash to get the original password.
//
// Example:
//   Original password: "mypassword123"
//   Hashed password: "$2a$12$N9qo8uLOickgx2ZMRZoMy.Mqr..."
//
// WHAT IS JWT?
// ------------
// JWT = JSON Web Token. It's a secure way to prove your identity.
// When you login, the server creates a JWT and sends it to you.
// You send this JWT with every request to prove you're logged in.
//
// A JWT looks like: header.payload.signature
// Example: eyJhbGciOiJIUzI1NiIs...eyJpZCI6IjEyMyJ9...SflKxwRJSMeKKF2QT4fwpMe
//
// WHAT IS MIDDLEWARE?
// -------------------
// Middleware is code that runs BETWEEN the request arriving and the response
// being sent. Think of it like a series of checkpoints:
//   1. Request arrives
//   2. CORS middleware checks if request is allowed
//   3. JSON middleware parses the request body
//   4. Auth middleware checks if user is logged in
//   5. Route handler processes the request
//   6. Response is sent back
//
// WHAT IS A ROUTE?
// ----------------
// A route is a URL path that the server responds to.
// Example: POST /api/auth/register
//   - POST = the HTTP method (action to perform)
//   - /api/auth/register = the URL path
//   - When someone sends a POST request to this URL, our code runs
//
// HTTP METHODS EXPLAINED:
// -----------------------
//   - GET = Read data (like viewing a webpage)
//   - POST = Create new data (like submitting a form)
//   - PUT = Update existing data (like editing a profile)
//   - DELETE = Remove data (like deleting an account)
//
// WHAT IS A SCHEMA?
// -----------------
// A schema is like a blueprint or template. It defines what fields a document
// should have and what rules apply to those fields.
//
// Example User Schema:
//   username: String (required, 3-30 chars)
//   email: String (required, must be valid email)
//   password: String (required, minimum 6 chars)
//   role: String (must be 'admin' or 'user')
//
// WHAT IS A MODEL?
// ----------------
// A model is a Mongoose object that lets you interact with the database.
// It provides methods like:
//   - find() = search for documents
//   - findById() = find one document by ID
//   - create() = create new document
//   - findByIdAndUpdate() = update a document
//   - findByIdAndDelete() = delete a document
//
// WHAT IS AN ENVIRONMENT VARIABLE?
// ---------------------------------
// Environment variables are configuration values set outside the code.
// They're used for things that change between environments:
//   - Development (your computer): localhost
//   - Production (live website): real domain
//   - Database connection strings
//   - Secret keys (never put these in code!)
//
// In Node.js, you access them with: process.env.VARIABLE_NAME
//
// WHAT IS A PORT?
// ----------------
// A port is like a "door" on a computer that programs use to communicate.
// Different programs use different ports:
//   - 80 = standard web traffic (HTTP)
//   - 443 = secure web traffic (HTTPS)
//   - 3000 = common for React development
//   - 5000 = common for Node.js/Express development
//   - 27017 = MongoDB default port
//
// WHAT IS LOCALHOST?
// -------------------
// localhost is a special name that means "this computer."
// When you run the server on your computer, it listens on localhost.
// Other computers can't access localhost - it's only for development.
//
// THE FLOW OF A REQUEST:
// ----------------------
// 1. Frontend sends HTTP request to backend
// 2. Express receives the request
// 3. Middleware processes the request (CORS, JSON parsing, auth check)
// 4. Route handler matches the URL and method
// 5. Route handler executes (queries database, processes data)
// 6. Route handler sends response back
// 7. Frontend receives response and updates the UI
//
// ============================================================================

// ============================================================================
//  IMPORT REQUIRED PACKAGES
// ============================================================================

// Express - web framework for Node.js
// Makes creating servers and handling requests easy
const express = require('express');

// Mongoose - MongoDB object modeling library
// Makes working with MongoDB easier and more structured
const mongoose = require('mongoose');

// CORS - Cross-Origin Resource Sharing
// Allows frontend and backend on different ports to communicate
const cors = require('cors');

// Bcryptjs - Password hashing library
// Secures passwords by converting them to irreversible hashes
const bcrypt = require('bcryptjs');

// JSON Web Token - Secure authentication tokens
// Creates and verifies tokens that prove user identity
const jwt = require('jsonwebtoken');

// ============================================================================
//  CREATE EXPRESS APPLICATION
// ============================================================================
//
// express() creates a new Express application.
// This is the main object we'll use to configure our server.
//
// ============================================================================

const app = express();

// ============================================================================
//  MIDDLEWARE SETUP
// ============================================================================
//
// Middleware functions run in the order they're added.
// We add them before routes so they process ALL requests.
//
// ============================================================================

// Enable CORS - allow frontend to communicate with backend
// Without this, the browser would block requests from localhost:3000 to localhost:5000
app.use(cors());

// Parse JSON request bodies
// When frontend sends JSON data (like { username: "john", password: "123" }),
// this middleware converts it to a JavaScript object
// Without this, req.body would be undefined
app.use(express.json());

// ============================================================================
//  DATABASE CONNECTION
// ============================================================================
//
// MongoDB Connection String:
// mongodb://localhost:27017/cricketDB
//   - mongodb:// = protocol (like http://)
//   - localhost = the database server location
//   - 27017 = MongoDB's default port
//   - cricketDB = the name of our database
//
// WHAT HAPPENS IF MONGODB IS NOT RUNNING?
// -----------------------------------------
// If MongoDB is not running, the connection will fail.
// The catch block handles this by logging the error and exiting.
// You need to start MongoDB before running the server.
//
// HOW TO START MONGODB:
// ---------------------
// Windows: mongod (in Command Prompt)
// Mac: mongod --dbpath /path/to/data
// Linux: sudo systemctl start mongod
//
// ============================================================================

const MONGO_URI = 'mongodb://localhost:27017/cricketDB';

const connectDB = async () => {
  try {
    // Connect to MongoDB
    // useNewUrlParser: true = use the new connection string parser
    // useUnifiedTopology: true = use the new connection engine
    // serverSelectionTimeoutMS: 5000 = fail if can't connect in 5 seconds
    // socketTimeoutMS: 45000 = close connection if idle for 45 seconds
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('MongoDB Connected Successfully to localhost:27017!');
    console.log('Database: cricketDB');
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    // Exit the process if database connection fails
    // We can't run without a database
    process.exit(1);
  }
};

// Call the connect function immediately
connectDB();

// ============================================================================
//  DATABASE SCHEMAS (Blueprints for Data)
// ============================================================================
//
// Schemas define the structure of documents in MongoDB.
// They specify:
//   - What fields exist
//   - What type each field is (String, Number, Date, etc.)
//   - Which fields are required
//   - Validation rules (minlength, maxlength, enum, etc.)
//
// MongoDB is "schemaless" by nature, but Mongoose schemas add structure
// and validation on top of it.
//
// WHAT IS A DOCUMENT?
// -------------------
// A document is a single record in MongoDB. It's like a row in a spreadsheet
// or a JSON object. Example user document:
// {
//   _id: "64f8a2b3c9d8e7f6a5b4c3d2",
//   username: "rahul",
//   email: "rahul@example.com",
//   password: "$2a$12$N9qo8uLOickgx2Z...",
//   role: "user",
//   createdAt: "2023-09-06T10:30:00.000Z"
// }
//
// WHAT IS A COLLECTION?
// ---------------------
// A collection is a group of related documents. It's like a table in SQL.
// MongoDB automatically pluralizes model names:
//   - User model → users collection
//   - Match model → matches collection
//
// ============================================================================

// ---------------------------------------------------------------------------
// USER SCHEMA - Defines what a user document looks like
// ---------------------------------------------------------------------------
// Fields:
//   username: String (required, unique, 3-30 chars, trimmed)
//   email: String (required, unique, trimmed, stored as lowercase)
//   password: String (required, minimum 6 chars)
//   role: String (must be 'admin' or 'user', defaults to 'user')
//   createdAt: Date (automatically set when document is created)
//
// trim: true = removes leading and trailing spaces automatically
// lowercase: true = converts to lowercase before storing
// enum: ['admin', 'user'] = only these two values are allowed
// default: Date.now = automatically set to current time
//
// ---------------------------------------------------------------------------

const UserSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true, 
    minlength: 3, 
    maxlength: 30 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true, 
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true, 
    minlength: 6 
  },
  role: { 
    type: String, 
    enum: ['admin', 'user'], 
    default: 'user' 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// ---------------------------------------------------------------------------
// MATCH SCHEMA - Defines what a match document looks like
// ---------------------------------------------------------------------------
// Fields:
//   teamA, teamB = team names (required, trimmed)
//   tossWinner, tossChoice = toss information
//   batsman1, batsman2, bowler = current players
//   scoreA, wicketsA, oversA = Team A's statistics
//   scoreB, wicketsB, oversB = Team B's statistics
//   status = match status (live, completed, upcoming)
//   currentInnings = which team is batting (A or B)
//   createdAt, updatedAt = timestamps
//
// min: 0 = score can't be negative
// max: 10 = wickets can't exceed 10
// default: 0 = start at zero
//
// ---------------------------------------------------------------------------

const MatchSchema = new mongoose.Schema({
  teamA: { type: String, required: true, trim: true },
  teamB: { type: String, required: true, trim: true },
  tossWinner: { type: String, trim: true },
  tossChoice: { type: String, enum: ['bat', 'field'] },
  batsman1: { type: String, trim: true },
  batsman2: { type: String, trim: true },
  bowler: { type: String, trim: true },
  scoreA: { type: Number, default: 0, min: 0 },
  wicketsA: { type: Number, default: 0, min: 0, max: 10 },
  oversA: { type: Number, default: 0, min: 0 },
  scoreB: { type: Number, default: 0, min: 0 },
  wicketsB: { type: Number, default: 0, min: 0, max: 10 },
  oversB: { type: Number, default: 0, min: 0 },
  status: { 
    type: String, 
    enum: ['live', 'completed', 'upcoming'], 
    default: 'upcoming' 
  },
  currentInnings: { 
    type: String, 
    enum: ['A', 'B'], 
    default: 'A' 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// ---------------------------------------------------------------------------
// COMMENTARY SCHEMA - Defines what a commentary entry looks like
// ---------------------------------------------------------------------------
// Fields:
//   matchId = reference to the match this commentary belongs to
//   over, ball = which over and ball
//   text = the commentary text
//   timestamp = when the commentary was added
//
// ref: 'Match' = creates a relationship to the Match model
// required: true = this field must be provided
//
// ---------------------------------------------------------------------------

const CommentarySchema = new mongoose.Schema({
  matchId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Match', 
    required: true 
  },
  over: { type: Number, min: 0 },
  ball: { type: Number, min: 0, max: 6 },
  text: { 
    type: String, 
    required: true, 
    trim: true, 
    minlength: 1, 
    maxlength: 500 
  },
  timestamp: { type: Date, default: Date.now }
});

// ---------------------------------------------------------------------------
// SETTINGS SCHEMA - Defines admin settings
// ---------------------------------------------------------------------------
// Fields:
//   showCricAPI = whether to show CricAPI matches to users
//   allowRedirect = whether to allow clicking through to CricketData.org
//   cricAPIKey = the API key for CricAPI (sensitive!)
//
// ---------------------------------------------------------------------------

const SettingsSchema = new mongoose.Schema({
  showCricAPI: { type: Boolean, default: false },
  allowRedirect: { type: Boolean, default: false },
  cricAPIKey: { type: String, default: '', trim: true }
});

// ============================================================================
//  CREATE MODELS - Database interaction objects
// ============================================================================
//
// Models are created from schemas. They provide methods to interact with
// the database collection.
//
// mongoose.model('Name', Schema):
//   - 'Name' = the model name (MongoDB pluralizes it for the collection)
//   - Schema = the blueprint for documents in this collection
//
// Example usage:
//   User.find() = find all users
//   Match.create({...}) = create new match
//   Commentary.findById(id) = find commentary by ID
//
// ============================================================================

const User = mongoose.model('User', UserSchema);
const Match = mongoose.model('Match', MatchSchema);
const Commentary = mongoose.model('Commentary', CommentarySchema);
const Settings = mongoose.model('Settings', SettingsSchema);

// ============================================================================
//  VALIDATION HELPERS - Reusable validation functions
// ============================================================================
//
// These functions check if data meets our requirements.
// We validate on BOTH frontend and backend for security.
// Frontend validation gives instant feedback.
// Backend validation prevents malicious requests.
//
// WHAT IS REGEX (REGULAR EXPRESSION)?
// -------------------------------------
// A regex is a pattern for matching text. It's like a super-powered search.
// Example: /^[a-zA-Z0-9_]{3,30}$/ means:
//   ^ = start of string
//   [a-zA-Z0-9_] = allowed characters
//   {3,30} = between 3 and 30 characters
//   $ = end of string
//
// ============================================================================

const validateEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

const validateUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
};

const validatePassword = (password) => {
  return password && password.length >= 6 && password.length <= 50;
};

// ============================================================================
//  AUTHENTICATION MIDDLEWARE - Protect routes
// ============================================================================
//
// These middleware functions check if requests are authorized.
// They run BEFORE route handlers.
//
// WHAT IS A JWT SECRET?
// ---------------------
// The JWT secret is a private key used to sign (create) and verify tokens.
// It must be kept secret - if someone knows it, they can forge tokens.
// In production, this should be a long random string stored securely.
//
// process.env.JWT_SECRET reads from environment variables.
// || 'your-secret-key...' provides a default for development.
//
// WHAT IS verifyToken?
// --------------------
// This middleware checks if the request includes a valid JWT token.
// It runs before protected routes.
//
// HOW IT WORKS:
//   1. Get Authorization header from request
//   2. Extract the token (remove "Bearer " prefix)
//   3. Verify the token using JWT secret
//   4. If valid, attach user info to request object
//   5. If invalid, send 401 Unauthorized error
//
// WHAT IS isAdmin?
// ----------------
// This middleware checks if the user has admin role.
// It runs AFTER verifyToken (so req.user is already set).
//
// ============================================================================

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const verifyToken = (req, res, next) => {
  // Get Authorization header
  // Format: "Bearer eyJhbGciOiJIUzI1NiIs..."
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ msg: 'Access denied. No token provided.' });
  }

  // Extract token (remove "Bearer " prefix)
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ msg: 'Access denied. Invalid token format.' });
  }

  // Verify the token
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ msg: 'Session expired. Please login again.' });
      }
      return res.status(401).json({ msg: 'Invalid token. Please login again.' });
    }

    // Token is valid! Attach user info to request
    req.user = decoded;
    next(); // Continue to the route handler
  });
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Access denied. Admin privileges required.' });
  }
  next();
};

// ============================================================================
//  AUTH ROUTES - User authentication (register, login, profile)
// ============================================================================
//
// These routes handle user account management.
// They all start with /api/auth
//
// WHAT IS req.body?
// -----------------
// req.body contains data sent by the frontend in the request.
// For POST requests, this is usually JSON data.
// Example: { username: "john", password: "secret123" }
//
// WHAT IS res.status()?
// ---------------------
// res.status() sets the HTTP status code of the response.
// Common codes:
//   200 = OK (success)
//   201 = Created (successfully created new resource)
//   400 = Bad Request (client sent invalid data)
//   401 = Unauthorized (not logged in)
//   403 = Forbidden (logged in but not allowed)
//   404 = Not Found (resource doesn't exist)
//   500 = Server Error (something went wrong on server)
//
// WHAT IS res.json()?
// -------------------
// res.json() sends a JSON response back to the frontend.
// It automatically sets Content-Type to application/json.
//
// ============================================================================

// ---------------------------------------------------------------------------
// REGISTER ROUTE - Create new user account
// ---------------------------------------------------------------------------
// Method: POST
// URL: /api/auth/register
// Body: { username, email, password, role }
// Public: Yes (anyone can register)
//
// Steps:
//   1. Validate required fields
//   2. Validate username format
//   3. Validate email format
//   4. Validate password length
//   5. Check if username/email already exists
//   6. Hash the password
//   7. Create user document
//   8. Save to database
//   9. Send success response
//
// ---------------------------------------------------------------------------

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Check required fields
    if (!username || !email || !password) {
      return res.status(400).json({ 
        msg: 'All fields are required: username, email, password' 
      });
    }

    // Validate username
    if (!validateUsername(username)) {
      return res.status(400).json({ 
        msg: 'Username must be 3-30 characters and contain only letters, numbers, underscores' 
      });
    }

    // Validate email
    if (!validateEmail(email)) {
      return res.status(400).json({ 
        msg: 'Please enter a valid email address (e.g., user@example.com)' 
      });
    }

    // Validate password
    if (!validatePassword(password)) {
      return res.status(400).json({ 
        msg: 'Password must be between 6 and 50 characters' 
      });
    }

    // Check if username or email already exists
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      if (existing.email === email.toLowerCase()) {
        return res.status(400).json({ msg: 'An account with this email already exists' });
      }
      return res.status(400).json({ msg: 'Username is already taken' });
    }

    // Hash the password
    // bcrypt.hash(password, 12) = hash with 12 salt rounds
    // More salt rounds = more secure but slower
    const hashed = await bcrypt.hash(password, 12);

    // Create new user
    const user = new User({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: hashed,
      role: role === 'admin' ? 'admin' : 'user'
    });

    // Save to database
    await user.save();

    // Send success response
    res.status(201).json({ msg: 'Account created successfully! Please login.' });

  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ msg: 'Server error during registration. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// LOGIN ROUTE - Authenticate user and create token
// ---------------------------------------------------------------------------
// Method: POST
// URL: /api/auth/login
// Body: { username, password }
// Public: Yes
// Response: { token, role, username, email }
//
// Steps:
//   1. Validate input
//   2. Find user by username
//   3. Compare password with stored hash
//   4. Create JWT token
//   5. Send token and user info
//
// ---------------------------------------------------------------------------

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ msg: 'Username and password are required' });
    }

    // Find user by username
    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid username or password' });
    }

    // Compare password with stored hash
    // bcrypt.compare() hashes the input password and compares with stored hash
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ msg: 'Invalid username or password' });
    }

    // Create JWT token
    // jwt.sign(payload, secret, options)
    // payload = data to include in token (user ID, username, role)
    // expiresIn: '24h' = token expires after 24 hours
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Send response with token and user info
    res.json({
      token,
      role: user.role,
      username: user.username,
      email: user.email,
      msg: 'Login successful!'
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error during login. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// UPDATE PROFILE ROUTE - Edit user profile
// ---------------------------------------------------------------------------
// Method: PUT
// URL: /api/auth/profile
// Headers: Authorization: Bearer <token>
// Protected: Yes (requires login)
//
// Steps:
//   1. Verify token (done by verifyToken middleware)
//   2. Validate fields
//   3. Check for duplicates
//   4. Hash password if changing
//   5. Update database
//
// ---------------------------------------------------------------------------

app.put('/api/auth/profile', verifyToken, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const updates = {};

    // Update username if provided
    if (username !== undefined) {
      if (!validateUsername(username)) {
        return res.status(400).json({ 
          msg: 'Username must be 3-30 characters and contain only letters, numbers, underscores' 
        });
      }
      // Check if new username is taken (by someone else)
      const existing = await User.findOne({ 
        username: username.trim(), 
        _id: { $ne: req.user.id } 
      });
      if (existing) return res.status(400).json({ msg: 'Username is already taken' });
      updates.username = username.trim();
    }

    // Update email if provided
    if (email !== undefined) {
      if (!validateEmail(email)) {
        return res.status(400).json({ msg: 'Please enter a valid email address' });
      }
      const existing = await User.findOne({ 
        email: email.trim().toLowerCase(), 
        _id: { $ne: req.user.id } 
      });
      if (existing) return res.status(400).json({ msg: 'An account with this email already exists' });
      updates.email = email.trim().toLowerCase();
    }

    // Update password if provided
    if (password !== undefined) {
      if (!validatePassword(password)) {
        return res.status(400).json({ msg: 'Password must be between 6 and 50 characters' });
      }
      updates.password = await bcrypt.hash(password, 12);
    }

    // Check if anything to update
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ msg: 'No valid fields to update' });
    }

    // Update in database
    await User.findByIdAndUpdate(req.user.id, updates);
    res.json({ msg: 'Profile updated successfully!' });

  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ msg: 'Server error while updating profile' });
  }
});

// ---------------------------------------------------------------------------
// GET PROFILE ROUTE - View user profile
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/auth/profile
// Headers: Authorization: Bearer <token>
// Protected: Yes
//
// .select('-password') = exclude password field from response
//
// ---------------------------------------------------------------------------

app.get('/api/auth/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching profile' });
  }
});

// ============================================================================
//  MATCH ROUTES - Cricket match CRUD operations
// ============================================================================
//
// CRUD = Create, Read, Update, Delete
// These routes handle everything related to cricket matches.
//
// ============================================================================

// ---------------------------------------------------------------------------
// CREATE MATCH - Add new match (Admin only)
// ---------------------------------------------------------------------------
// Method: POST
// URL: /api/matches
// Middleware: verifyToken + isAdmin
// Body: { teamA, teamB, tossWinner?, tossChoice?, ... }
//
// ---------------------------------------------------------------------------

app.post('/api/matches', verifyToken, isAdmin, async (req, res) => {
  try {
    const { teamA, teamB, tossWinner, tossChoice, batsman1, batsman2, bowler, status, currentInnings } = req.body;

    // Validation
    if (!teamA || !teamB) {
      return res.status(400).json({ msg: 'Team A and Team B names are required' });
    }
    if (teamA.trim() === teamB.trim()) {
      return res.status(400).json({ msg: 'Team A and Team B cannot have the same name' });
    }
    if (tossWinner && tossWinner !== teamA.trim() && tossWinner !== teamB.trim()) {
      return res.status(400).json({ msg: 'Toss winner must be one of the two teams' });
    }

    // Create match
    const match = new Match({
      teamA: teamA.trim(),
      teamB: teamB.trim(),
      tossWinner: tossWinner ? tossWinner.trim() : undefined,
      tossChoice,
      batsman1: batsman1 ? batsman1.trim() : undefined,
      batsman2: batsman2 ? batsman2.trim() : undefined,
      bowler: bowler ? bowler.trim() : undefined,
      status: status || 'upcoming',
      currentInnings: currentInnings || 'A'
    });

    await match.save();
    res.status(201).json(match);

  } catch (err) {
    console.error('Match creation error:', err);
    res.status(500).json({ msg: 'Server error while creating match' });
  }
});

// ---------------------------------------------------------------------------
// GET ALL MATCHES - View all matches (Public)
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/matches
// Public: Yes
// Sort: createdAt: -1 = newest first
//
// ---------------------------------------------------------------------------

app.get('/api/matches', async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    res.json(matches);
  } catch (err) {
    console.error('Matches fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching matches' });
  }
});

// ---------------------------------------------------------------------------
// GET SINGLE MATCH - View one match (Public)
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/matches/:id
// Public: Yes
//
// ---------------------------------------------------------------------------

app.get('/api/matches/:id', async (req, res) => {
  try {
    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid match ID format' });
    }
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    res.json(match);
  } catch (err) {
    console.error('Match fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching match' });
  }
});

// ---------------------------------------------------------------------------
// UPDATE MATCH - Edit match (Admin only)
// ---------------------------------------------------------------------------
// Method: PUT
// URL: /api/matches/:id
// Middleware: verifyToken + isAdmin
//
// ---------------------------------------------------------------------------

app.put('/api/matches/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid match ID format' });
    }

    const updates = { ...req.body, updatedAt: new Date() };

    // Range validation
    if (updates.scoreA !== undefined && (updates.scoreA < 0 || updates.scoreA > 999)) {
      return res.status(400).json({ msg: 'Score must be between 0 and 999' });
    }
    if (updates.scoreB !== undefined && (updates.scoreB < 0 || updates.scoreB > 999)) {
      return res.status(400).json({ msg: 'Score must be between 0 and 999' });
    }
    if (updates.wicketsA !== undefined && (updates.wicketsA < 0 || updates.wicketsA > 10)) {
      return res.status(400).json({ msg: 'Wickets must be between 0 and 10' });
    }
    if (updates.wicketsB !== undefined && (updates.wicketsB < 0 || updates.wicketsB > 10)) {
      return res.status(400).json({ msg: 'Wickets must be between 0 and 10' });
    }
    if (updates.oversA !== undefined && (updates.oversA < 0 || updates.oversA > 100)) {
      return res.status(400).json({ msg: 'Overs must be between 0 and 100' });
    }
    if (updates.oversB !== undefined && (updates.oversB < 0 || updates.oversB > 100)) {
      return res.status(400).json({ msg: 'Overs must be between 0 and 100' });
    }

    // Update and return new document
    const match = await Match.findByIdAndUpdate(req.params.id, updates, { 
      new: true, 
      runValidators: true 
    });
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    res.json(match);

  } catch (err) {
    console.error('Match update error:', err);
    res.status(500).json({ msg: 'Server error while updating match' });
  }
});

// ---------------------------------------------------------------------------
// DELETE MATCH - Remove match (Admin only)
// ---------------------------------------------------------------------------
// Method: DELETE
// URL: /api/matches/:id
// Middleware: verifyToken + isAdmin
// Also deletes associated commentary
//
// ---------------------------------------------------------------------------

app.delete('/api/matches/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid match ID format' });
    }
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) return res.status(404).json({ msg: 'Match not found' });

    // Delete all commentary for this match
    await Commentary.deleteMany({ matchId: req.params.id });

    res.json({ msg: 'Match and associated commentary deleted successfully' });
  } catch (err) {
    console.error('Match deletion error:', err);
    res.status(500).json({ msg: 'Server error while deleting match' });
  }
});

// ============================================================================
//  COMMENTARY ROUTES - Ball-by-ball commentary
// ============================================================================

// ---------------------------------------------------------------------------
// ADD COMMENTARY - Add new entry (Admin only)
// ---------------------------------------------------------------------------
// Method: POST
// URL: /api/commentary
// Middleware: verifyToken + isAdmin
// Body: { matchId, over?, ball?, text }
//
// ---------------------------------------------------------------------------

app.post('/api/commentary', verifyToken, isAdmin, async (req, res) => {
  try {
    const { matchId, over, ball, text } = req.body;

    if (!matchId || !text) {
      return res.status(400).json({ msg: 'Match ID and commentary text are required' });
    }
    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({ msg: 'Invalid match ID format' });
    }

    // Check if match exists
    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ msg: 'Match not found' });

    // Validate over and ball ranges
    if (over !== undefined && (over < 0 || over > 100)) {
      return res.status(400).json({ msg: 'Over must be between 0 and 100' });
    }
    if (ball !== undefined && (ball < 0 || ball > 6)) {
      return res.status(400).json({ msg: 'Ball must be between 0 and 6' });
    }

    // Create commentary
    const commentary = new Commentary({
      matchId,
      over: over !== undefined ? parseInt(over) : undefined,
      ball: ball !== undefined ? parseInt(ball) : undefined,
      text: text.trim()
    });

    await commentary.save();
    res.status(201).json(commentary);

  } catch (err) {
    console.error('Commentary creation error:', err);
    res.status(500).json({ msg: 'Server error while adding commentary' });
  }
});

// ---------------------------------------------------------------------------
// GET COMMENTARY - View match commentary (Public)
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/commentary/:matchId
// Public: Yes
// Sort: timestamp: -1 = newest first
//
// ---------------------------------------------------------------------------

app.get('/api/commentary/:matchId', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.matchId)) {
      return res.status(400).json({ msg: 'Invalid match ID format' });
    }
    const commentary = await Commentary.find({ matchId: req.params.matchId })
      .sort({ timestamp: -1 });
    res.json(commentary);
  } catch (err) {
    console.error('Commentary fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching commentary' });
  }
});

// ---------------------------------------------------------------------------
// DELETE COMMENTARY - Remove entry (Admin only)
// ---------------------------------------------------------------------------
// Method: DELETE
// URL: /api/commentary/:id
// Middleware: verifyToken + isAdmin
//
// ---------------------------------------------------------------------------

app.delete('/api/commentary/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid commentary ID format' });
    }
    const commentary = await Commentary.findByIdAndDelete(req.params.id);
    if (!commentary) return res.status(404).json({ msg: 'Commentary not found' });
    res.json({ msg: 'Commentary deleted successfully' });
  } catch (err) {
    console.error('Commentary deletion error:', err);
    res.status(500).json({ msg: 'Server error while deleting commentary' });
  }
});

// ============================================================================
//  SETTINGS ROUTES - Admin configuration
// ============================================================================

// ---------------------------------------------------------------------------
// GET PUBLIC SETTINGS - Safe settings for users (no API key)
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/settings
// Public: Yes
// Returns: { showCricAPI, allowRedirect }
//
// ---------------------------------------------------------------------------

app.get('/api/settings', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    // Create default settings if none exist
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    // Only return safe settings (no API key)
    const safeSettings = { 
      showCricAPI: settings.showCricAPI, 
      allowRedirect: settings.allowRedirect 
    };
    res.json(safeSettings);
  } catch (err) {
    console.error('Settings fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching settings' });
  }
});

// ---------------------------------------------------------------------------
// UPDATE SETTINGS - Change admin settings (Admin only)
// ---------------------------------------------------------------------------
// Method: PUT
// URL: /api/settings
// Middleware: verifyToken + isAdmin
// Body: { showCricAPI?, allowRedirect?, cricAPIKey? }
//
// ---------------------------------------------------------------------------

app.put('/api/settings', verifyToken, isAdmin, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    // Update fields if provided
    if (req.body.showCricAPI !== undefined) {
      settings.showCricAPI = !!req.body.showCricAPI;
    }
    if (req.body.allowRedirect !== undefined) {
      settings.allowRedirect = !!req.body.allowRedirect;
    }
    if (req.body.cricAPIKey !== undefined) {
      settings.cricAPIKey = req.body.cricAPIKey.trim();
    }

    await settings.save();
    res.json({ msg: 'Settings updated successfully!' });
  } catch (err) {
    console.error('Settings update error:', err);
    res.status(500).json({ msg: 'Server error while updating settings' });
  }
});

// ---------------------------------------------------------------------------
// GET ADMIN SETTINGS - Full settings including API key (Admin only)
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/settings/admin
// Middleware: verifyToken + isAdmin
// Returns: Full settings object including cricAPIKey
//
// ---------------------------------------------------------------------------

app.get('/api/settings/admin', verifyToken, isAdmin, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();
    res.json(settings);
  } catch (err) {
    console.error('Admin settings fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching admin settings' });
  }
});

// ============================================================================
//  CRICAPI PROXY - External cricket data
// ============================================================================
//
// Why proxy through backend instead of calling directly from frontend?
//   1. API key security - keep key hidden from users
//   2. CORS handling - avoid cross-origin issues
//   3. Rate limiting - control request frequency
//   4. Data transformation - format data before sending to frontend
//
// ============================================================================

// ---------------------------------------------------------------------------
// GET CRICAPI MATCHES - Fetch from external API
// ---------------------------------------------------------------------------
// Method: GET
// URL: /api/cricapi/matches
// Middleware: verifyToken (requires login)
//
// ---------------------------------------------------------------------------

app.get('/api/cricapi/matches', verifyToken, async (req, res) => {
  try {
    const settings = await Settings.findOne();
    if (!settings || !settings.showCricAPI) {
      return res.status(403).json({ msg: 'CricAPI is disabled by admin' });
    }

    // Use admin's key or default key
    const API_KEY = settings.cricAPIKey || 'c2bac66d-7a80-4d63-8afb-b899206e60a2';

    // Fetch from CricAPI
    const response = await fetch(
      `https://api.cricapi.com/v1/currentMatches?apikey=${API_KEY}&offset=0`
    );

    if (!response.ok) {
      return res.status(502).json({ 
        msg: 'Failed to fetch from CricAPI. Please check your API key.' 
      });
    }

    const data = await response.json();
    res.json(data);

  } catch (err) {
    console.error('CricAPI fetch error:', err);
    res.status(500).json({ msg: 'Server error while fetching CricAPI data' });
  }
});

// ============================================================================
//  HEALTH CHECK - Monitor server status
// ============================================================================
//
// This route is used by monitoring tools to check if the server is running.
// It returns a simple OK response with the current timestamp.
//
// ============================================================================

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================================================
//  GLOBAL ERROR HANDLER - Catch any unhandled errors
// ============================================================================
//
// This is the last middleware. If any error reaches here, it means no other
// middleware handled it. We log the error and send a generic response.
//
// WHY NOT SEND THE FULL ERROR?
// ----------------------------
// We don't send the full error details to the client because:
//   1. Security - error details might reveal system information
//   2. User experience - technical errors confuse users
//   3. We log the full error on the server for debugging
//
// ============================================================================

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ msg: 'An unexpected error occurred. Please try again.' });
});

// ============================================================================
//  START THE SERVER
// ============================================================================
//
// app.listen() starts the server and makes it listen for incoming requests.
// process.env.PORT = use environment variable or default to 5000
//
// WHAT HAPPENS WHEN THE SERVER STARTS?
// -------------------------------------
// 1. Server starts listening on the specified port
// 2. It waits for incoming HTTP requests
// 3. When a request arrives, Express routes it to the appropriate handler
// 4. The handler processes the request and sends a response
// 5. The cycle repeats for each request
//
// HOW TO ACCESS THE SERVER?
// --------------------------
// Once running, you can access it at:
//   - http://localhost:5000 (on your computer)
//   - http://your-domain.com:5000 (on a live server)
//
// ============================================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Export for testing
module.exports = app;