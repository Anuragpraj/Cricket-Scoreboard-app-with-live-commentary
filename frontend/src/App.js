// ============================================================================
//  App.js - THE MAIN APPLICATION COMPONENT (The Brain of Your Website)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This is the MOST IMPORTANT file in your React application. Think of it as
// the "brain" or "control center" of your website. Every other component
// (Login, Register, Dashboard, etc.) connects to this file.
//
// WHAT IS REACT?
// --------------
// React is a JavaScript library created by Facebook (now Meta) that makes
// building user interfaces easier. Instead of writing HTML for every page,
// you create "components" - reusable building blocks that can display data
// and respond to user interactions.
//
// WHAT IS A COMPONENT?
// --------------------
// A component is like a LEGO brick. It's a piece of code that can display
// something on screen and handle user interactions. Components can be:
//   - Simple (a button, a text field)
//   - Complex (an entire login form, a dashboard page)
//   - Reusable (used in multiple places)
//
// WHAT IS JSX?
// ------------
// JSX is a special syntax that looks like HTML but is actually JavaScript.
// It makes writing React components more intuitive.
//
// Example:
//   const element = <h1>Hello World</h1>;
// This looks like HTML, but it's JavaScript that React converts to real HTML.
//
// WHAT IS A HOOK?
// ---------------
// Hooks are special functions that let you use React features in function
// components. The most common hooks are:
//   - useState: Store data that changes over time (like a counter, form input)
//   - useEffect: Run side effects (like fetching data, setting up timers)
//   - useNavigate: Change pages programmatically
//
// WHAT IS STATE?
// --------------
// State is data that can change and cause the UI to update. When state changes,
// React automatically re-renders (redraws) the component to show the new data.
//
// Example: When you type in a password field, the state updates, and React
// shows the new characters you typed.
//
// WHAT IS REACT ROUTER?
// ---------------------
// React Router is a library that handles navigation between pages WITHOUT
// reloading the entire page. In a normal website, clicking a link reloads
// everything. With React Router, only the content changes - the page doesn't
// blink or reload.
//
// KEY CONCEPTS:
//   - Routes = Define which URL shows which component
//   - Route = A single URL path and its component
//   - Navigate = Programmatically go to a different page
//   - Link = A clickable link (like <a> tag but without page reload)
//
// WHAT IS AXIOS?
// --------------
// Axios is a library for making HTTP requests (API calls). It helps your
// frontend talk to your backend server.
//
// HTTP METHODS:
//   - GET = Read data from server
//   - POST = Send new data to server
//   - PUT = Update existing data
//   - DELETE = Remove data
//
// WHAT IS LOCALSTORAGE?
// ---------------------
// localStorage is the browser's built-in storage. It saves data permanently
// (until the user clears it). We use it to store:
//   - JWT Token (so user stays logged in after closing browser)
//   - User role (admin or user)
//   - Username (to display in navbar)
//
// WHAT IS A JWT TOKEN?
// --------------------
// JWT (JSON Web Token) is like a digital ID card. When you login, the server
// gives you a token. You send this token with every request to prove you're
// logged in. The token expires after 24 hours for security.
//
// WHAT IS AN INTERCEPTOR?
// -----------------------
// An interceptor is a function that runs BEFORE or AFTER every HTTP request.
// We use it to automatically attach the JWT token to every request.
//
// THE FLOW OF THIS APP:
// ----------------------
// 1. Browser loads index.html
// 2. index.js starts React
// 3. App.js loads and checks if user is already logged in (localStorage)
// 4. App.js renders the Navbar and Routes
// 5. User clicks a link → React Router changes the page
// 6. Component loads → might fetch data from backend
// 7. User interacts → state updates → UI re-renders
//
// ============================================================================

// Import React core functions
// useState = Store data that changes (like user login status)
// useEffect = Run code when component loads or updates
import React, { useState, useEffect } from 'react';

// Import React Router functions for navigation
// Routes = Container for all routes
// Route = Single route (URL path + component)
// Navigate = Redirect to another page
// Link = Clickable link (no page reload)
// useNavigate = Programmatic navigation (like after login)
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';

// Import Axios for HTTP requests (talking to backend)
import axios from 'axios';

// Import our page components (each is a separate file)
import Login from './components/Login';           // Login page component
import Register from './components/Register';     // Register page component
import AdminPanel from './components/AdminPanel'; // Admin dashboard component
import UserDashboard from './components/UserDashboard'; // User dashboard component
import Profile from './components/Profile';       // Profile page component

// Import CSS styles for the entire app
import './App.css';

// ============================================================================
//  AXIOS INTERCEPTORS - Automatic token attachment
// ============================================================================
//
// WHAT IS AN INTERCEPTOR?
// -----------------------
// An interceptor is like a security guard that checks every request before
// it leaves and every response before it arrives. We use two interceptors:
//
// 1. REQUEST INTERCEPTOR: Attaches JWT token to every outgoing request
// 2. RESPONSE INTERCEPTOR: Handles errors (like expired token)
//
// WHY DO WE NEED THIS?
// --------------------
// Without interceptors, you'd have to manually add the token to every single
// API call. With interceptors, it happens automatically for ALL requests.
//
// WHAT IS A HEADER?
// -----------------
// HTTP headers are like "metadata" sent with every request. They contain
// information about the request, not the actual data.
// Example: Authorization header tells the server "I am user XYZ"
//
// WHAT IS "BEARER"?
// -------------------
// "Bearer" is a standard prefix for JWT tokens. It means "I bear this token
// as proof of my identity." The full header looks like:
//   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
//
// ============================================================================

// REQUEST INTERCEPTOR - Runs BEFORE every request is sent
// This automatically adds the JWT token to the Authorization header
axios.interceptors.request.use((config) => {
  // Get the token from browser storage
  // localStorage.getItem('key') retrieves a value stored earlier
  const token = localStorage.getItem('token');

  // If token exists, add it to the request headers
  if (token) {
    // config.headers = the headers object of the request
    // Authorization = the standard header for authentication
    // `Bearer ${token}` = the token with the Bearer prefix
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Return the modified config so the request continues
  return config;
});

// RESPONSE INTERCEPTOR - Runs AFTER every response is received
// This handles errors, especially 401 (Unauthorized = token expired)
axios.interceptors.response.use(
  // Success handler: just return the response as-is
  (response) => response,

  // Error handler: check if it's a 401 error
  (error) => {
    // error.response?.status = the HTTP status code
    // ?. is "optional chaining" - safely access nested properties
    // If error.response is undefined, it returns undefined instead of crashing
    if (error.response?.status === 401) {
      // 401 = Unauthorized. The token is expired or invalid.
      // Clear all stored data
      localStorage.clear();
      // Redirect to login page using browser navigation
      window.location.href = '/login';
    }
    // Return the error so individual components can handle it too
    return Promise.reject(error);
  }
);

// ============================================================================
//  MAIN APP COMPONENT
// ============================================================================
//
// This is the root component that wraps everything. It:
//   1. Manages the user login state
//   2. Renders the Navbar (always visible)
//   3. Renders the correct page based on the URL
//
// WHAT IS A FUNCTION COMPONENT?
// -----------------------------
// In modern React, we write components as functions (not classes).
// The function returns JSX (HTML-like code) that React renders.
//
// WHAT ARE PROPS?
// ---------------
// Props (properties) are like function arguments. They let you pass data
// from a parent component to a child component.
// Example: <Login setUser={setUser} /> passes the setUser function to Login
//
// ============================================================================

function App() {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES - Data that changes and triggers UI updates
  // --------------------------------------------------------------------------
  //
  // useState(null) creates a state variable with initial value null
  // user = the current value (null means no one is logged in)
  // setUser = function to update the user value
  //
  // When setUser is called, React re-renders the component with the new value
  //
  // --------------------------------------------------------------------------

  // user state: stores the logged-in user's info (token, role, username)
  // null = no user logged in (guest visitor)
  const [user, setUser] = useState(null);

  // loading state: true while checking if user is already logged in
  // We check localStorage when the app first loads
  const [loading, setLoading] = useState(true);

  // useNavigate hook: lets us programmatically change pages
  // Example: after logout, navigate to home page
  const navigate = useNavigate();

  // --------------------------------------------------------------------------
  //  useEffect HOOK - Runs when component mounts (first loads)
  // --------------------------------------------------------------------------
  //
  // useEffect is for "side effects" - things that happen outside the
  // component rendering, like:
  //   - Fetching data from a server
  //   - Setting up timers or subscriptions
  //   - Reading from browser storage
  //
  // The empty array [] means "only run once when component first loads"
  // If you put variables in the array, it runs whenever those variables change
  //
  // WHAT DOES "MOUNT" MEAN?
  // ------------------------
  // "Mount" means when a component is first created and added to the page.
  // "Unmount" means when it's removed from the page.
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    // Check if user was previously logged in (stored in localStorage)
    const token = localStorage.getItem('token');      // Get saved token
    const role = localStorage.getItem('role');        // Get saved role
    const username = localStorage.getItem('username'); // Get saved username

    // If all three exist, user was previously logged in
    if (token && role && username) {
      // Update the user state with the stored info
      // This makes the app think the user is logged in
      setUser({ token, role, username });
    }

    // Done checking, hide the loading spinner
    setLoading(false);
  }, []); // Empty array = run only once on mount

  // --------------------------------------------------------------------------
  //  LOGOUT FUNCTION - Signs the user out
  // --------------------------------------------------------------------------
  //
  // When user clicks "Logout", this function:
  //   1. Clears all data from localStorage (token, role, username)
  //   2. Sets user state to null (triggers re-render, navbar changes)
  //   3. Navigates to home page
  //
  // --------------------------------------------------------------------------

  const logout = () => {
    localStorage.clear();    // Remove ALL stored data
    setUser(null);           // Set user to null (logged out)
    navigate('/');           // Go to home page
  };

  // --------------------------------------------------------------------------
  //  LOADING SCREEN - Show spinner while checking login status
  // --------------------------------------------------------------------------
  //
  // If loading is true, show a spinner instead of the app.
  // This prevents showing a flash of "logged out" state before we know
  // if the user is actually logged in.
  //
  // --------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  //  MAIN JSX - The HTML-like structure React renders
  // --------------------------------------------------------------------------
  //
  // JSX looks like HTML but is actually JavaScript. React converts it to
  // real HTML that the browser can display.
  //
  // KEY JSX RULES:
  //   - Use className instead of class (class is a reserved JS keyword)
  //   - Use htmlFor instead of for (for is a reserved JS keyword)
  //   - All tags must be closed (or self-closing like <img />)
  //   - Use curly braces {} for JavaScript expressions
  //   - Comments use {/* */} (not <!-- -->)
  //
  // CONDITIONAL RENDERING:
  // ------------------------
  // {user ? (<>...</>) : (<>...</>)} = if user exists, show first block,
  // otherwise show second block.
  //
  // SHORT-CIRCUIT RENDERING:
  // ------------------------
  // {user?.role === 'admin' && (<Link...>)} = only show if user is admin
  // The && operator works like "if condition is true, show this"
  //
  // --------------------------------------------------------------------------

  return (
    <div className="app">
      {/* ================================================================ */}
      {/*  NAVBAR - Top menu bar, visible on EVERY page                     */}
      {/* ================================================================ */}
      {/* The navbar shows different links based on login status:           */}
      {/*   - Logged in: Profile, Dashboard/Admin Panel, Logout             */}
      {/*   - Logged out: Login, Register                                   */}
      {/* ================================================================ */}
      <nav className="navbar">
        {/* Logo - clicking goes to home page */}
        <Link to="/" className="logo">
          <span className="logo-icon">🏏</span>
          <span>Live Cricket</span>
        </Link>

        {/* Navigation links - right side */}
        <div className="nav-links">
          {user ? (
            // USER IS LOGGED IN - Show user-specific links
            <>
              {/* Role badge - shows "ADMIN" in red or "USER" in green */}
              <span className={`role-badge ${user.role}`}>
                {user.role.toUpperCase()}
              </span>

              {/* Profile link - goes to profile page */}
              <Link to="/profile" className="nav-link">Profile</Link>

              {/* Conditional links based on role */}
              {/* Only show Admin Panel if user is admin */}
              {user.role === 'admin' && (
                <Link to="/admin" className="nav-link">Admin Panel</Link>
              )}
              {/* Only show Dashboard if user is regular user */}
              {user.role === 'user' && (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}

              {/* Logout button - calls the logout function */}
              <button onClick={logout} className="logout-btn">Logout</button>
            </>
          ) : (
            // USER IS NOT LOGGED IN - Show login/register links
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link nav-link-primary">Register</Link>
            </>
          )}
        </div>
      </nav>

      {/* ================================================================ */}
      {/*  MAIN CONTENT AREA - Page content changes based on URL            */}
      {/* ================================================================ */}
      {/* Routes is like a switch statement: it checks the URL and renders   */}
      {/* the matching Route's component.                                   */}
      {/* ================================================================ */}
      <div className="container">
        <Routes>
          {/* Home page - shows when URL is / */}
          <Route path="/" element={<Home user={user} />} />

          {/* Login page - passes setUser so Login can update login state */}
          <Route path="/login" element={<Login setUser={setUser} />} />

          {/* Register page */}
          <Route path="/register" element={<Register />} />

          {/* Profile page - PROTECTED ROUTE */}
          {/* If user is logged in, show Profile. Otherwise, redirect to login */}
          <Route
            path="/profile"
            element={user ? <Profile /> : <Navigate to="/login" />}
          />

          {/* Admin Panel - ADMIN ONLY ROUTE */}
          {/* If user is admin, show AdminPanel. Otherwise, redirect to home */}
          <Route
            path="/admin"
            element={user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />}
          />

          {/* User Dashboard - USER ONLY ROUTE */}
          {/* If user is regular user, show UserDashboard. Otherwise, redirect */}
          <Route
            path="/dashboard"
            element={user?.role === 'user' ? <UserDashboard /> : <Navigate to="/" />}
          />
        </Routes>
      </div>
    </div>
  );
}

// ============================================================================
//  HOME COMPONENT - The landing page
// ============================================================================
//
// This component shows the welcome page when someone visits the website.
// It displays:
//   - A big heading
//   - A subtitle
//   - 3 feature cards (Live Updates, Match Stats, CricAPI)
//   - Action buttons (Login/Register or Dashboard/Admin Panel)
//
// PROPS:
//   user = the current user object (null if not logged in)
//
// ============================================================================

function Home({ user }) {
  return (
    <div className="home">
      <div className="home-hero">
        {/* Main heading with cricket bat emoji */}
        <h1>🏏 Live Cricket Scoreboard</h1>

        {/* Subtitle explaining what the app does */}
        <p className="home-subtitle">
          Real-time scores, commentary, and match updates — all in one place
        </p>

        {/* Feature cards grid - 3 cards in a row */}
        <div className="home-features">
          <div className="feature-card">
            <span className="feature-icon">⚡</span>
            <h3>Live Updates</h3>
            <p>Real-time score updates with ball-by-ball commentary</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📊</span>
            <h3>Match Stats</h3>
            <p>Detailed scorecards and player statistics</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🌍</span>
            <h3>CricAPI Integration</h3>
            <p>Access global cricket matches from CricketData.org</p>
          </div>
        </div>

        {/* Action buttons - change based on login status */}
        <div className="home-buttons">
          {!user && (
            // GUEST USER - Show login and register buttons
            <>
              <Link to="/login" className="btn btn-primary btn-large">Login</Link>
              <Link to="/register" className="btn btn-secondary btn-large">Create Account</Link>
            </>
          )}
          {user?.role === 'admin' && (
            // ADMIN - Show Admin Panel button
            <Link to="/admin" className="btn btn-primary btn-large">Go to Admin Panel</Link>
          )}
          {user?.role === 'user' && (
            // USER - Show Dashboard button
            <Link to="/dashboard" className="btn btn-primary btn-large">View Dashboard</Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
//  EXPORT - Make this component available to other files
// ============================================================================
//
// export default means "this is the main thing this file exports".
// When another file does: import App from './App'
// It gets this App component.
//
// ============================================================================

export default App;