// ============================================================================
//  Profile.js - THE USER PROFILE PAGE (View and Edit Your Account)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This file contains the Profile page component. It allows logged-in users to:
//   1. View their profile information (username, email, role, join date)
//   2. Update their username
//   3. Update their email
//   4. Change their password (optional)
//
// WHAT DOES THIS COMPONENT DO?
// ----------------------------
// 1. Fetches user data from the backend when the page loads
// 2. Displays user info in a nice card layout
// 3. Shows a form for editing profile information
// 4. Validates all input before sending to server
// 5. Sends updates to the backend
// 6. Updates localStorage if username changed
// 7. Shows success/error messages
//
// WHAT IS A PROTECTED ROUTE?
// ---------------------------
// This page is "protected" - only logged-in users can access it.
// If you try to visit /profile without logging in, App.js redirects you to /login.
// This is handled in App.js with: user ? <Profile /> : <Navigate to="/login" />
//
// WHAT IS A GET REQUEST?
// ----------------------
// GET is an HTTP method used to READ data from the server.
// When you visit a webpage, your browser sends a GET request.
// In this component, we send a GET request to fetch the user's profile data.
//
// WHAT IS A PUT REQUEST?
// ----------------------
// PUT is an HTTP method used to UPDATE existing data.
// When you save your profile changes, we send a PUT request with the new data.
//
// WHAT IS .SELECT('-PASSWORD')?
// -----------------------------
// When fetching user data, we tell the server "don't include the password field".
// This is a security measure - we never need to see the password on the frontend.
// The server removes it before sending the response.
//
// WHAT IS OPTIONAL PASSWORD UPDATE?
// -----------------------------------
// The password field is optional when updating your profile.
// If you leave it blank, your password stays the same.
// If you enter a new password, it gets updated.
// This is convenient because you don't HAVE to change your password every time.
//
// ============================================================================

// Import React and hooks
import React, { useState, useEffect } from 'react';

// Import Axios for HTTP requests
import axios from 'axios';

// API URL - backend server address
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================================================
//  PROFILE COMPONENT
// ============================================================================

function Profile() {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES
  // --------------------------------------------------------------------------
  //
  // user state: stores the user's profile data from the server
  // null initially, gets filled after fetching from backend
  //
  // --------------------------------------------------------------------------
  const [user, setUser] = useState(null);

  // form state: stores the editable form values
  // Initially empty, gets filled with user's current data
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // errors state: validation errors for each field
  const [errors, setErrors] = useState({});

  // message state: success or error message to display
  const [message, setMessage] = useState('');

  // loading state: true while updating profile
  const [loading, setLoading] = useState(false);

  // fetchLoading state: true while initially loading profile data
  const [fetchLoading, setFetchLoading] = useState(true);

  // --------------------------------------------------------------------------
  //  useEffect - Fetch profile when page loads
  // --------------------------------------------------------------------------
  //
  // This runs ONCE when the component first mounts (page loads).
  // It fetches the user's profile data from the backend.
  //
  // WHY USE useEffect?
  // ------------------
  // We can't fetch data directly during rendering because:
  //   1. Rendering should be fast and synchronous
  //   2. Data fetching is asynchronous (takes time)
  //   3. useEffect runs AFTER rendering, so it doesn't block the UI
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    fetchProfile();
  }, []); // Empty array = run only once on mount

  // --------------------------------------------------------------------------
  //  FETCH PROFILE FUNCTION - Get user data from server
  // --------------------------------------------------------------------------
  //
  // This function sends a GET request to the backend to fetch the user's
  // profile information. The JWT token is automatically attached by the
  // Axios interceptor we set up in App.js.
  //
  // The server responds with:
  //   { _id, username, email, role, createdAt }
  // (password is excluded for security)
  //
  // --------------------------------------------------------------------------

  const fetchProfile = async () => {
    try {
      // GET /api/auth/profile - fetch user profile
      // Token is automatically added to headers by interceptor
      const res = await axios.get(`${API_URL}/api/auth/profile`);

      // Save the user data to state
      setUser(res.data);

      // Fill the form with current values (so user can edit them)
      setForm({
        username: res.data.username,
        email: res.data.email,
        password: '',        // Leave empty (optional field)
        confirmPassword: ''  // Leave empty
      });
    } catch (err) {
      // Show error if fetch fails
      setMessage(err.response?.data?.msg || 'Failed to load profile');
    } finally {
      // Done loading (whether success or failure)
      setFetchLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  //  VALIDATE FIELD FUNCTION - Check a single field
  // --------------------------------------------------------------------------
  //
  // Same validation rules as Register.js, but password is optional here.
  // If password is empty, we skip password validation.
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
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$/.test(value.trim())) {
          return 'Please enter a valid email address';
        }
        return '';

      case 'password':
        // Password is optional for updates
        if (!value) return '';  // Empty is OK
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (value.length > 50) return 'Password must be at most 50 characters';
        if (!/(?=.*[a-zA-Z])(?=.*d)/.test(value)) {
          return 'Password must contain at least one letter and one number';
        }
        return '';

      case 'confirmPassword':
        // Only validate if password is being changed
        if (!form.password) return '';  // Skip if no new password
        if (!value) return 'Please confirm your new password';
        if (value !== form.password) return 'Passwords do not match';
        return '';

      default:
        return '';
    }
  };

  // --------------------------------------------------------------------------
  //  HANDLE CHANGE FUNCTION - When user types in any input
  // --------------------------------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
    setMessage('');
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

  const validateForm = () => {
    const newErrors = {};
    Object.keys(form).forEach(key => {
      const error = validateField(key, form[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --------------------------------------------------------------------------
  //  HANDLE SUBMIT FUNCTION - Save profile changes
  // --------------------------------------------------------------------------
  //
  // This function:
  //   1. Validates all fields
  //   2. Checks if anything actually changed
  //   3. Sends only changed fields to the server
  //   4. Updates localStorage if username changed
  //   5. Refreshes the profile data
  //
  // WHY ONLY SEND CHANGED FIELDS?
  // -----------------------------
  // Sending only changed fields is more efficient and prevents unnecessary
  // database updates. The server only updates what needs to change.
  //
  // --------------------------------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      // Build updates object with only changed fields
      const updates = {};

      // Only include username if it changed
      if (form.username !== user.username) {
        updates.username = form.username.trim();
      }

      // Only include email if it changed
      if (form.email !== user.email) {
        updates.email = form.email.trim();
      }

      // Only include password if user entered one
      if (form.password) {
        updates.password = form.password;
      }

      // If nothing changed, show message and stop
      if (Object.keys(updates).length === 0) {
        setMessage('No changes detected');
        setLoading(false);
        return;
      }

      // Send PUT request to update profile
      await axios.put(`${API_URL}/api/auth/profile`, updates);

      // If username changed, update localStorage too
      if (updates.username) {
        localStorage.setItem('username', updates.username);
      }

      // Show success message
      setMessage('Profile updated successfully!');

      // Refresh profile data to show updated info
      fetchProfile();

    } catch (err) {
      setMessage(err.response?.data?.msg || 'Update failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  //  LOADING STATE - Show spinner while fetching profile
  // --------------------------------------------------------------------------

  if (fetchLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  //  JSX - Profile page UI
  // --------------------------------------------------------------------------

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* Profile header with gradient background */}
        <div className="profile-header">
          {/* Avatar circle with first letter of username */}
          <div className="profile-avatar">
            {user?.username?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            {/* Username */}
            <h2>{user?.username}</h2>

            {/* Role badge - shows ADMIN or USER */}
            <span className={`role-badge ${user?.role}`}>
              {user?.role?.toUpperCase()}
            </span>

            {/* Member since date */}
            <p className="member-since">
              Member since {new Date(user?.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
        </div>

        {/* Success or error message */}
        {message && (
          <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
            {message}
          </div>
        )}

        {/* Update form */}
        <form onSubmit={handleSubmit} noValidate className="profile-form">
          <h3>Update Profile</h3>

          {/* Username field */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.username ? 'input-error' : ''}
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
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          {/* Password field (optional) */}
          <div className="form-group">
            <label htmlFor="password">
              New Password <span className="hint">(leave blank to keep current)</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Min 6 chars, include letter & number"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.password ? 'input-error' : ''}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {/* Confirm password - only shows if password field has value */}
          {form.password && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter new password"
                value={form.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={errors.confirmPassword ? 'input-error' : ''}
              />
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>
          )}

          {/* Submit button */}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;