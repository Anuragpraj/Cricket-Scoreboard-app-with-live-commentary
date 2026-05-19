// ============================================================================
//  index.js - THE APPLICATION ENTRY POINT (Where Everything Starts)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This is the VERY FIRST JavaScript file that runs when your website loads.
// Think of it as the "ignition key" that starts your car. Without this file,
// nothing else would run.
//
// WHAT DOES THIS FILE DO?
// -------------------------
// 1. Imports React (the library that builds the UI)
// 2. Imports ReactDOM (the library that puts React into the browser)
// 3. Imports BrowserRouter (handles page navigation without reloading)
// 4. Imports App component (the main component from App.js)
// 5. Creates a "root" element where React will render everything
// 6. Renders the App component inside the root
//
// THE FLOW:
// ---------
// Browser loads index.html
//   → index.html loads JavaScript bundles
//     → index.js runs first
//       → Creates React root in <div id="root">
//         → Renders App component
//           → App renders Navbar + Routes
//             → Routes render Login, Register, Dashboard, etc.
//
// WHAT IS REACTDOM?
// -----------------
// ReactDOM is React's partner that handles the actual DOM (Document Object Model).
// The DOM is the browser's internal representation of the HTML page.
// ReactDOM takes React components and converts them to real HTML in the browser.
//
// WHAT IS createRoot?
// -------------------
// createRoot is the modern way to start a React app (React 18+).
// It creates a "root" where React can render components.
// We pass it the DOM element where we want React to live (the <div id="root">).
//
// WHAT IS React.StrictMode?
// -------------------------
// StrictMode is a development tool that helps find potential problems.
// It doesn't affect the production build (users won't see it).
// It helps catch:
//   - Unsafe lifecycle methods
//   - Side effects in render
//   - Deprecated API usage
// Think of it as a "linting" tool for React.
//
// WHAT IS BrowserRouter?
// ----------------------
// BrowserRouter is from React Router. It enables navigation between pages
// without reloading the entire page. It uses the browser's history API
// to change the URL and handle back/forward buttons.
//
// WHAT IS THE DOM?
// ----------------
// DOM stands for Document Object Model. It's the browser's internal
// representation of the HTML page as a tree of objects.
// When you see a webpage, the browser has created a DOM tree from the HTML.
// React works with a "virtual DOM" - a lightweight copy - and only updates
// the real DOM when necessary (this is why React is fast).
//
// ============================================================================

// Import React - the core library for building user interfaces
import React from 'react';

// Import ReactDOM - the library that renders React to the browser's DOM
// createRoot is the modern React 18 way to render (replaces ReactDOM.render)
import ReactDOM from 'react-dom/client';

// Import BrowserRouter - enables page navigation without full page reloads
// This is what makes a Single Page Application (SPA) possible
import { BrowserRouter } from 'react-router-dom';

// Import App component - the main component that contains everything else
import App from './App';

// ============================================================================
//  CREATE THE ROOT AND RENDER THE APP
// ============================================================================
//
// Step 1: Find the <div id="root"> element in index.html
// document.getElementById('root') searches the HTML for an element with id="root"
// This is the empty container where React will put everything
//
// Step 2: Create a React root attached to that element
// ReactDOM.createRoot(rootElement) creates a React "root" - the starting point
//
// Step 3: Render the App component inside BrowserRouter
// root.render(...) tells React what to display
// We wrap App in:
//   - React.StrictMode (development helper)
//   - BrowserRouter (enables navigation)
//
// WHY WRAP IN BROWSERROUTER?
// --------------------------
// BrowserRouter must wrap the entire app because it provides routing context.
// Without it, <Link> and <Route> components won't work.
// It's like a "router blanket" that covers the whole app.
//
// ============================================================================

// Find the root element in the HTML (the <div id="root"></div>)
const rootElement = document.getElementById('root');

// Create a React root attached to that element
const root = ReactDOM.createRoot(rootElement);

// Render the application
root.render(
  // StrictMode helps find problems during development
  <React.StrictMode>
    {/* BrowserRouter enables navigation between pages */}
    <BrowserRouter>
      {/* App is the main component that contains everything */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// ============================================================================
//  WHAT HAPPENS AFTER THIS?
// ============================================================================
//
// After this code runs:
//   1. React creates a virtual DOM tree
//   2. ReactDOM converts it to real HTML
//   3. The HTML is inserted into <div id="root">
//   4. App.js loads and renders the Navbar
//   5. App.js checks localStorage for login status
//   6. The appropriate page is shown based on the URL
//   7. Event listeners are attached for user interactions
//
// From this point on, React is in control of the page.
// Any changes to state will trigger a re-render (update the UI).
//
// ============================================================================