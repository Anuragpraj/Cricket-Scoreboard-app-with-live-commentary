// ============================================================================
//  Register.js - THE REGISTRATION PAGE COMPONENT (Where Users Create Accounts)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This file contains the Registration page component. It's what users see
// when they want to create a new account. It shows a form with fields for
// username, email, password, confirm password, and role selection.
//
// WHAT DOES THIS COMPONENT DO?
// ----------------------------
// 1. Shows a registration form with 5 fields
// 2. Validates all input in real-time
// 3. Sends registration data to the backend server
// 4. Shows success message and redirects to login page
// 5. Handles and displays any errors from the server
//
// THE FORM FIELDS:
// ----------------
//   - Username: Unique name for login (3-30 chars, letters/numbers/underscores)
//   - Email: Valid email address (used for account recovery)
//   - Password: Secure password (6+ chars, must contain letter and number)
//   - Confirm Password: Must match the password exactly
//   - Role: Account type (User = view matches, Admin = manage matches)
//
// WHAT IS PASSWORD HASHING?
// -------------------------
// Passwords are NEVER stored in plain text. They're converted to a "hash"
// using a one-way mathematical function. Even if hackers steal the database,
// they can't reverse the hash to get the original password.
//
// This component doesn't do hashing - the backend does it before saving.
//
// WHAT IS EMAIL VALIDATION?
// --------------------------
// Email validation checks if the email format is correct:
//   - Has an @ symbol
//   - Has characters before @ (username)
//   - Has characters after @ (domain)
//   - Has a dot after domain (extension like .com, .org)
//
// Example valid emails: user@example.com, john.doe@company.co.uk
// Example invalid emails: user@, @example.com, user@.com
//
// WHAT IS PASSWORD STRENGTH?
// ---------------------------
// Strong passwords should:
//   - Be at least 6 characters long
//   - Contain at least one letter (a-z, A-Z)
//   - Contain at least one number (0-9)
//   - Not be a common word (like "password123")
//
// WHAT IS A ROLE?
// ---------------
// The role determines what the user can do:
//   - "user" = Can view matches, see scores, read commentary
//   - "admin" = Can create matches, update scores, add commentary, delete matches
//
// ============================================================================

// Import React and useState hook for managing form data
import React, { useState } from 'react';

// Import navigation hooks from React Router
import { useNavigate, Link } from 'react-router-dom';

// Import Axios for HTTP requests
import axios from 'axios';

// API URL - backend server address
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================================================
//  REGISTER COMPONENT
// ============================================================================

function Register() {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES
  // --------------------------------------------------------------------------
  //
  // form state: stores all form field values
  // confirmPassword is separate so we can compare it with password
  // role defaults to 'user' (most common case)
  //
  // --------------------------------------------------------------------------
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'  // Default role = regular user
  });

  // errors state: validation errors for each field
  const [errors, setErrors] = useState({});

  // serverError state: error message from the backend
  const [serverError, setServerError] = useState('');

  // success state: success message to show after registration
  const [success, setSuccess] = useState('');

  // loading state: true while form is being submitted
  const [loading, setLoading] = useState(false);

  // useNavigate hook: for redirecting after successful registration
  const navigate = useNavigate();

  // --------------------------------------------------------------------------
  //  VALIDATE FIELD FUNCTION - Check a single field
  // --------------------------------------------------------------------------
  //
  // This function validates ONE field at a time.
  // It uses a switch statement to handle different validation rules
  // for each field type.
  //
  // WHAT IS A SWITCH STATEMENT?
  // ----------------------------
  // A switch statement is like multiple if/else checks. It compares a value
  // against multiple cases and runs the matching one.
  //
  // WHAT IS A REGULAR EXPRESSION (REGEX)?
  // --------------------------------------
  // A regex is a pattern for matching text. It's like a search pattern.
  // Example: /^[a-zA-Z0-9_]+$/ means:
  //   ^ = start of string
  //   [a-zA-Z0-9_] = allowed characters (letters, numbers, underscores)
  //   + = one or more characters
  //   $ = end of string
  //
  // EMAIL REGEX EXPLAINED:
  // ----------------------
  // /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  //   ^[a-zA-Z0-9._%+-]+ = username part (letters, numbers, dots, etc.)
  //   @ = the @ symbol
  //   [a-zA-Z0-9.-]+ = domain name (letters, numbers, dots, hyphens)
  //   \. = literal dot
  //   [a-zA-Z]{2,} = domain extension (at least 2 letters like com, org, io)
  //   $ = end of string
  //
  // PASSWORD REGEX EXPLAINED:
  // --------------------------
  // /(?=.*[a-zA-Z])(?=.*\d)/
  //   (?=.*[a-zA-Z]) = lookahead: must contain at least one letter
  //   (?=.*\d) = lookahead: must contain at least one digit (number)
  //   Lookaheads check for patterns without consuming characters
  //
  // --------------------------------------------------------------------------

  const validateField = (name, value) => {
    switch (name) {
      case 'username':
        if (!value.trim()) return 'Username is required';
        if (value.trim().length < 3) return 'Username must be at least 3 characters';
        if (value.trim().length > 30) return 'Username must be at most 30 characters';
        if (!/^[a-zA-Z0-9_]+$/.test(value.trim())) {
          return 'Username can only contain letters, numbers, and underscores';
        }
        return '';

      case 'email':
        if (!value.trim()) return 'Email is required';
        // Email regex pattern
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value.trim())) {
          return 'Please enter a valid email address';
        }
        return '';

      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (value.length > 50) return 'Password must be at most 50 characters';
        // Must contain at least one letter and one number
        if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
          return 'Password must contain at least one letter and one number';
        }
        return '';

      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        // Check if it matches the password field
        if (value !== form.password) return 'Passwords do not match';
        return '';

      default:
        return '';
    }
  };

  // --------------------------------------------------------------------------
  //  HANDLE CHANGE FUNCTION - When user types in any input
  // --------------------------------------------------------------------------
  //
  // Same pattern as Login.js - updates form state and clears errors
  //
  // --------------------------------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  // --------------------------------------------------------------------------
  //  HANDLE BLUR FUNCTION - When user leaves an input field
  // --------------------------------------------------------------------------

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // --------------------------------------------------------------------------
  //  VALIDATE FORM FUNCTION - Check all fields before submitting
  // --------------------------------------------------------------------------
  //
  // We only validate the 4 text fields (not role, since it's a dropdown)
  //
  // --------------------------------------------------------------------------

  const validateForm = () => {
    const newErrors = {};
    // Validate only these 4 fields
    ['username', 'email', 'password', 'confirmPassword'].forEach(key => {
      const error = validateField(key, form[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --------------------------------------------------------------------------
  //  HANDLE SUBMIT FUNCTION - When user clicks Create Account
  // --------------------------------------------------------------------------
  //
  // STEPS:
  //   1. Prevent default form submission
  //   2. Clear previous errors and success messages
  //   3. Validate all fields
  //   4. Show loading state
  //   5. Send registration data to backend
  //   6. If successful: show success message, wait 2 seconds, redirect to login
  //   7. If failed: show error message
  //   8. Hide loading state
  //
  // WHY WAIT 2 SECONDS BEFORE REDIRECTING?
  // ----------------------------------------
  // We show a success message for 2 seconds so the user knows their account
  // was created successfully before being redirected to the login page.
  //
  // setTimeout(() => navigate('/login'), 2000) means:
  //   "After 2000 milliseconds (2 seconds), navigate to /login"
  //
  // --------------------------------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      // Send registration data to backend
      await axios.post(`${API_URL}/api/auth/register`, {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role
      });

      // Registration successful!
      setSuccess('Account created successfully! Redirecting to login...');

      // Wait 2 seconds, then redirect to login page
      setTimeout(() => navigate('/login'), 2000);

    } catch (err) {
      // Registration failed - show error
      setServerError(err.response?.data?.msg || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  //  JSX - The registration form UI
  // --------------------------------------------------------------------------

  return (
    <div className="auth-container">
      <div className="auth-form">
        {/* Header with pen emoji, title, and subtitle */}
        <div className="auth-header">
          <span className="auth-icon">📝</span>
          <h2>Create Account</h2>
          <p>Join the Live Cricket Scoreboard community</p>
        </div>

        {/* Error messages - only show if they exist */}
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* Username field */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Choose a username (3-30 chars)"
              value={form.username}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.username ? 'input-error' : ''}
              autoComplete="username"
            />
            {errors.username && <span className="field-error">{errors.username}</span>}
          </div>

          {/* Email field */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.email ? 'input-error' : ''}
              autoComplete="email"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          {/* Password field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Min 6 chars, include letter & number"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.password ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {/* Confirm Password field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.confirmPassword ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
          </div>

          {/* Role selection dropdown */}
          <div className="form-group">
            <label htmlFor="role">Account Type</label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="user">User (View Matches)</option>
              <option value="admin">Admin (Manage Matches)</option>
            </select>
          </div>

          {/* Submit button */}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Link to login page */}
        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Register;