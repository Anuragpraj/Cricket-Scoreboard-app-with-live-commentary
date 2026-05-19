// ============================================================================
//  Login.js - THE LOGIN PAGE COMPONENT (Where Users Sign In)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This file contains the Login page component. It's what users see when they
// want to sign in to their account. It shows a form with username and password
// fields, validates the input, sends it to the server, and handles the response.
//
// WHAT DOES THIS COMPONENT DO?
// ----------------------------
// 1. Shows a login form (username + password inputs)
// 2. Validates user input (checks for errors before sending)
// 3. Sends login data to the backend server
// 4. Receives a JWT token if login is successful
// 5. Saves the token to localStorage (so user stays logged in)
// 6. Updates the app state to show user is logged in
// 7. Redirects to the appropriate page (admin or user dashboard)
//
// WHAT IS FORM VALIDATION?
// ------------------------
// Form validation checks if the user entered correct/valid data BEFORE
// sending it to the server. This:
//   - Prevents unnecessary server requests
//   - Gives instant feedback to the user
//   - Reduces server load
//
// VALIDATION RULES IN THIS FORM:
//   - Username: required, 3-30 characters, only letters/numbers/underscores
//   - Password: required, 6-50 characters
//
// WHAT IS A CONTROLLED INPUT?
// ----------------------------
// A controlled input is an input field whose value is controlled by React state.
// The input's value comes from state, and when the user types, it updates state.
// This gives React full control over the input.
//
// HOW IT WORKS:
//   1. User types in input field
//   2. onChange event fires
//   3. handleChange function updates the form state
//   4. React re-renders with the new value
//   5. The input shows the new value
//
// WHAT IS onBlur?
// ---------------
// onBlur is an event that fires when the user leaves an input field
// (clicks elsewhere, presses Tab, etc.). We use it to validate the field
// after the user finishes typing.
//
// WHAT IS e.preventDefault()?
// ---------------------------
// When you submit a form, the browser's default behavior is to reload the page.
// e.preventDefault() stops this default behavior so we can handle the submit
// with JavaScript instead (sending an AJAX request).
//
// WHAT IS localStorage?
// ---------------------
// localStorage is the browser's permanent storage. Data saved here persists
// even after closing the browser. We store:
//   - token: JWT token for authentication
//   - role: user's role (admin/user)
//   - username: user's display name
//   - email: user's email address
//
// WHAT IS A PROP?
// ---------------
// Props (properties) are how parent components pass data to child components.
// This component receives "setUser" from App.js so it can update the login state.
//
// WHAT IS ASYNC/AWAIT?
// --------------------
// async/await is modern JavaScript for handling asynchronous operations
// (operations that take time, like API calls).
//   - async = this function contains asynchronous code
//   - await = wait for this promise to complete before continuing
//
// WHAT IS A PROMISE?
// ------------------
// A Promise is an object representing a future value. When you make an API call,
// you get a Promise that will eventually contain the response.
//   - Pending: waiting for the response
//   - Fulfilled: got the response successfully
//   - Rejected: got an error
//
// WHAT IS TRY/CATCH/FINALLY?
// --------------------------
// try/catch/finally is error handling:
//   - try: attempt this code
//   - catch: if an error occurs, run this code
//   - finally: always run this code (success or error)
//
// ============================================================================

// Import React and useState hook
// useState lets us store data that changes (like form values, errors)
import React, { useState } from 'react';

// Import navigation hooks from React Router
// useNavigate = programmatically change pages
// Link = clickable link (like <a> but without page reload)
import { useNavigate, Link } from 'react-router-dom';

// Import Axios for making HTTP requests to the backend
import axios from 'axios';

// ============================================================================
//  API URL CONFIGURATION
// ============================================================================
//
// This is the address of your backend server.
// In development (on your computer), it's usually http://localhost:5000
// In production (live website), it's your domain name.
//
// process.env.REACT_APP_API_URL reads an environment variable.
// Environment variables are configuration values set outside the code.
// The || 'http://localhost:5000' part means "use the environment variable
// if it exists, otherwise use localhost:5000 as default."
//
// ============================================================================

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================================================
//  LOGIN COMPONENT
// ============================================================================
//
// Props:
//   setUser = function from App.js that updates the user login state
//
// ============================================================================

function Login({ setUser }) {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES
  // --------------------------------------------------------------------------
  //
  // form state: stores the current values of username and password inputs
  // Initial values are empty strings (form starts empty)
  //
  // form = { username: '', password: '' }
  // setForm = function to update the form values
  //
  // --------------------------------------------------------------------------
  const [form, setForm] = useState({ username: '', password: '' });

  // errors state: stores validation error messages for each field
  // Example: { username: 'Username is required', password: '' }
  // Empty string means no error for that field
  const [errors, setErrors] = useState({});

  // serverError state: stores error messages from the server
  // Example: "Invalid username or password"
  const [serverError, setServerError] = useState('');

  // loading state: true while form is being submitted
  // Used to disable the button and show "Logging in..." text
  const [loading, setLoading] = useState(false);

  // useNavigate hook: allows us to redirect to another page
  const navigate = useNavigate();

  // --------------------------------------------------------------------------
  //  VALIDATE FIELD FUNCTION - Check a single field for errors
  // --------------------------------------------------------------------------
  //
  // This function checks one specific field and returns an error message
  // if there's a problem, or an empty string if it's valid.
  //
  // Parameters:
  //   name = the field name ('username' or 'password')
  //   value = the current value of that field
  //
  // WHY VALIDATE ON THE FRONTEND?
  // -------------------------------
  // Frontend validation gives instant feedback and reduces server load.
  // But we ALSO validate on the backend because frontend validation can
  // be bypassed (someone could send requests directly to the API).
  //
  // --------------------------------------------------------------------------

  const validateField = (name, value) => {
    switch (name) {
      case 'username':
        // Check if username is empty (after removing spaces)
        // trim() removes spaces from the beginning and end
        if (!value.trim()) return 'Username is required';

        // Check minimum length
        if (value.trim().length < 3) return 'Username must be at least 3 characters';

        // Check maximum length
        if (value.trim().length > 30) return 'Username must be at most 30 characters';

        // Check allowed characters using Regular Expression (regex)
        // ^ = start of string
        // [a-zA-Z0-9_] = allowed characters (letters, numbers, underscores)
        // + = one or more characters
        // $ = end of string
        // test() returns true if the string matches the pattern
        if (!/^[a-zA-Z0-9_]+$/.test(value.trim())) {
          return 'Username can only contain letters, numbers, and underscores';
        }
        return ''; // No error

      case 'password':
        // Check if password is empty
        if (!value) return 'Password is required';

        // Check minimum length
        if (value.length < 6) return 'Password must be at least 6 characters';

        // Check maximum length
        if (value.length > 50) return 'Password must be at most 50 characters';
        return ''; // No error

      default:
        return '';
    }
  };

  // --------------------------------------------------------------------------
  //  HANDLE CHANGE FUNCTION - When user types in an input
  // --------------------------------------------------------------------------
  //
  // This function runs EVERY TIME the user types a character.
  // It updates the form state and clears any errors for that field.
  //
  // e.target = the input element that triggered the event
  // e.target.name = the "name" attribute of the input ('username' or 'password')
  // e.target.value = the current text in the input
  //
  // SPREAD OPERATOR (...):
  // ----------------------
  // { ...prev, [name]: value } means:
  //   1. Copy all properties from the previous state (...prev)
  //   2. Update the property matching 'name' with the new 'value'
  //   3. Keep all other properties unchanged
  //
  // COMPUTED PROPERTY NAMES ([name]):
  // ----------------------------------
  // [name] uses the VALUE of the variable 'name' as the property name.
  // If name = 'username', this becomes { username: value }
  // If name = 'password', this becomes { password: value }
  //
  // --------------------------------------------------------------------------

  const handleChange = (e) => {
    // Destructure name and value from the event target (the input element)
    const { name, value } = e.target;

    // Update the form state with the new value
    // Keep all other fields unchanged
    setForm(prev => ({ ...prev, [name]: value }));

    // Clear the error for this field (user is typing, so error is fixed)
    setErrors(prev => ({ ...prev, [name]: '' }));

    // Clear server error (new attempt, old error is irrelevant)
    setServerError('');
  };

  // --------------------------------------------------------------------------
  //  HANDLE BLUR FUNCTION - When user leaves an input field
  // --------------------------------------------------------------------------
  //
  // This runs when the user clicks away from an input or presses Tab.
  // It validates the field to show any errors immediately.
  //
  // WHY BOTH onChange AND onBlur?
  // -----------------------------
  // onChange: Updates the value as user types (real-time)
  // onBlur: Validates after user finishes typing (shows errors)
  // Together they provide a good user experience.
  //
  // --------------------------------------------------------------------------

  const handleBlur = (e) => {
    const { name, value } = e.target;
    // Validate this specific field
    const error = validateField(name, value);
    // Update errors state with the validation result
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // --------------------------------------------------------------------------
  //  VALIDATE FORM FUNCTION - Check all fields before submitting
  // --------------------------------------------------------------------------
  //
  // This runs when the user clicks the Login button.
  // It validates ALL fields and returns true only if all are valid.
  //
  // Object.keys(form) returns an array of property names: ['username', 'password']
  // forEach loops through each property name
  //
  // --------------------------------------------------------------------------

  const validateForm = () => {
    const newErrors = {};
    // Loop through each field in the form
    Object.keys(form).forEach(key => {
      // Validate this field
      const error = validateField(key, form[key]);
      // If there's an error, add it to newErrors
      if (error) newErrors[key] = error;
    });
    // Update the errors state
    setErrors(newErrors);
    // Return true if no errors (empty object means valid)
    return Object.keys(newErrors).length === 0;
  };

  // --------------------------------------------------------------------------
  //  HANDLE SUBMIT FUNCTION - When user clicks the Login button
  // --------------------------------------------------------------------------
  //
  // This is the main function that handles the login process.
  // It runs when the form is submitted (user clicks Login or presses Enter).
  //
  // STEPS:
  //   1. Prevent default form submission (page reload)
  //   2. Clear previous server errors
  //   3. Validate all fields
  //   4. Show loading state (disable button, show spinner)
  //   5. Send login request to backend
  //   6. If successful: save token, update state, redirect
  //   7. If failed: show error message
  //   8. Hide loading state
  //
  // WHAT IS A JWT TOKEN?
  // --------------------
  // JWT (JSON Web Token) is a secure string that proves your identity.
  // It's like a digital ID card. The server creates it when you login,
  // and you send it with every request to prove you're logged in.
  //
  // TOKEN STRUCTURE:
  //   header.payload.signature
  //   Example: eyJhbGciOiJIUzI1NiIs...eyJpZCI6IjEyMyJ9...SflKxwRJSMeKKF2QT4fwpMe
  //
  // --------------------------------------------------------------------------

  const handleSubmit = async (e) => {
    // Step 1: Prevent the browser's default form submission
    // Without this, the page would reload and we'd lose all state
    e.preventDefault();

    // Step 2: Clear any previous server error
    setServerError('');

    // Step 3: Validate all fields
    // If validation fails, stop here (don't send to server)
    if (!validateForm()) return;

    // Step 4: Start loading state
    // This disables the button and shows "Logging in..."
    setLoading(true);

    try {
      // Step 5: Send login request to backend
      // axios.post(url, data) sends a POST request
      // POST is used to send data to the server
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        username: form.username.trim(),  // Remove leading/trailing spaces
        password: form.password            // Send password as-is
      });

      // Step 6: Login successful! Extract data from response
      // res.data contains the server's response
      const { token, role, username, email } = res.data;

      // Step 7: Save to localStorage (persists after browser close)
      localStorage.setItem('token', token);         // Save JWT token
      localStorage.setItem('role', role);             // Save user role
      localStorage.setItem('username', username);     // Save username
      localStorage.setItem('email', email);           // Save email

      // Step 8: Update the app state (triggers re-render of navbar)
      // setUser comes from App.js via props
      setUser({ token, role, username });

      // Step 9: Redirect based on role
      // Admin goes to Admin Panel, User goes to Dashboard
      if (role === 'admin') {
        navigate('/admin');      // Go to admin panel
      } else {
        navigate('/dashboard');  // Go to user dashboard
      }

    } catch (err) {
      // Step 10: Login failed - show error message
      // err.response?.data?.msg = error message from server
      // ?. = optional chaining (safely access nested properties)
      // || 'Login failed...' = fallback message if server didn't send one
      setServerError(err.response?.data?.msg || 'Login failed. Please try again.');
    } finally {
      // Step 11: Always stop loading (whether success or failure)
      // finally runs regardless of try/catch outcome
      setLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  //  JSX - The HTML-like structure that React renders
  // --------------------------------------------------------------------------
  //
  // This is what the user actually sees on the login page.
  // It includes:
  //   - Header with icon and title
  //   - Error message area (shows if there's an error)
  //   - Username input field
  //   - Password input field
  //   - Submit button
  //   - Link to register page
  //
  // JSX RULES:
  //   - className instead of class
  //   - htmlFor instead of for
  //   - All tags must close
  //   - {} for JavaScript expressions
  //
  // CONDITIONAL RENDERING:
  // ----------------------
  // {serverError && <div...>} = only show if serverError exists
  // {errors.username && <span...>} = only show if there's a username error
  // {loading ? 'Logging in...' : 'Login'} = show different text based on state
  //
  // CONTROLLED INPUTS:
  // ------------------
  // value={form.username} = input value comes from state
  // onChange={handleChange} = typing updates state
  // onBlur={handleBlur} = leaving field validates it
  //
  // --------------------------------------------------------------------------

  return (
    <div className="auth-container">
      <div className="auth-form">
        {/* Header with lock emoji, title, and subtitle */}
        <div className="auth-header">
          <span className="auth-icon">🔐</span>
          <h2>Welcome Back</h2>
          <p>Login to access your cricket dashboard</p>
        </div>

        {/* Server error message - only shows if there's an error */}
        {serverError && (
          <div className="alert alert-error">
            {serverError}
          </div>
        )}

        {/* Login form */}
        {/* noValidate prevents browser's default validation (we do our own) */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Username field */}
          <div className="form-group">
            {/* htmlFor connects label to input (clicking label focuses input) */}
            <label htmlFor="username">Username</label>
            <input
              id="username"                    // Unique ID for this input
              name="username"                  // Name used in form data
              type="text"                      // Text input (not password, not number)
              placeholder="Enter your username" // Hint text shown when empty
              value={form.username}            // Controlled: value from state
              onChange={handleChange}          // Update state when typing
              onBlur={handleBlur}              // Validate when leaving field
              className={errors.username ? 'input-error' : ''}  // Red border if error
              autoComplete="username"            // Help browser autofill
            />
            {/* Error message - only shows if there's an error */}
            {errors.username && (
              <span className="field-error">{errors.username}</span>
            )}
          </div>

          {/* Password field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"                  // Password input (hides characters)
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.password ? 'input-error' : ''}
              autoComplete="current-password"   // Help browser autofill
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </div>

          {/* Submit button */}
          {/* disabled={loading} = can't click while submitting */}
          <button 
            type="submit" 
            className="btn btn-primary btn-full" 
            disabled={loading}
          >
            {/* Show different text based on loading state */}
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Footer link to registration page */}
        <div className="auth-footer">
          <p>New user? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
//  EXPORT - Make this component available to other files
// ============================================================================

export default Login;