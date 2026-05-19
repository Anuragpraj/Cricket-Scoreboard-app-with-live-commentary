// ============================================================================
//  UserDashboard.js - THE USER VIEWING PAGE (Watch Live Cricket Scores)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This is the User Dashboard - the page where regular users (not admins)
// view cricket matches, scores, and commentary. It's like the "TV screen"
// where fans watch the match.
//
// WHAT DOES THIS COMPONENT DO?
// ----------------------------
// 1. Shows live matches with real-time score updates
// 2. Shows upcoming matches
// 3. Shows completed matches
// 4. Allows clicking on matches to view commentary
// 5. Shows CricAPI matches (if admin enabled them)
// 6. Auto-refreshes every 5 seconds to show latest scores
//
// WHO CAN ACCESS THIS?
// --------------------
// ONLY users with role="user" can access this page.
// App.js checks: user?.role === 'user' ? <UserDashboard /> : <Navigate to="/" />
// Admins are redirected to the home page (they use Admin Panel instead).
//
// WHAT IS AUTO-REFRESH?
// ---------------------
// The dashboard automatically fetches new data every 5 seconds.
// This means scores update in real-time without the user refreshing the page.
// It's like a live TV broadcast that updates automatically.
//
// HOW AUTO-REFRESH WORKS:
// -----------------------
// 1. setInterval creates a timer that runs every 5000ms (5 seconds)
// 2. The timer calls fetchMatches() to get latest scores
// 3. If CricAPI is enabled, it also fetches those matches
// 4. If a match is selected, it refreshes commentary too
// 5. When component unmounts (user leaves page), clearInterval stops the timer
//    This prevents memory leaks (timer running forever)
//
// WHAT IS A MEMORY LEAK?
// ----------------------
// A memory leak happens when code keeps running even after it's no longer needed.
// If we didn't clear the interval, it would keep running forever, using memory.
// The cleanup function (return () => clearInterval) prevents this.
//
// WHAT IS CRICAPI?
// ----------------
// CricAPI (cricketdata.org) is a third-party service that provides real
// cricket match data from around the world. It's like getting live scores
// from an external source instead of manually entering them.
//
// The admin controls whether users see CricAPI matches through settings.
//
// WHAT IS A MATCH CARD?
// ---------------------
// A match card is a visual component that displays match information:
//   - Team names
//   - Current scores
//   - Match status (live/upcoming/completed)
//   - Current batsmen and bowler (for live matches)
//   - Click to expand and see commentary
//
// WHAT IS TOGGLE BEHAVIOR?
// ------------------------
// When you click a match card:
//   - If it's already expanded → collapse it (hide commentary)
//   - If it's collapsed → expand it (show commentary)
// This is called "toggle" behavior - it switches between two states.
//
// WHAT IS FILTERING?
// ------------------
// We filter matches by status to show them in different sections:
//   - liveMatches = matches where status === 'live'
//   - upcomingMatches = matches where status === 'upcoming'
//   - completedMatches = matches where status === 'completed'
//
// Array.filter() creates a new array with only items that pass the test.
//
// ============================================================================

// Import React and hooks
import React, { useState, useEffect, useCallback } from 'react';

// Import Axios for HTTP requests
import axios from 'axios';

// API URL - backend server address
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================================================
//  USER DASHBOARD COMPONENT
// ============================================================================

function UserDashboard() {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES
  // --------------------------------------------------------------------------
  //
  // matches = all matches from our database
  // selectedMatch = the match whose commentary is currently shown
  // commentary = commentary entries for the selected match
  // cricAPIMatches = matches from external CricAPI
  // settings = admin settings (showCricAPI, allowRedirect)
  // activeTab = which tab is open ('live' or 'cricapi')
  // loading = loading states for different operations
  // error = error messages for different operations
  //
  // --------------------------------------------------------------------------

  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [commentary, setCommentary] = useState([]);
  const [cricAPIMatches, setCricAPIMatches] = useState([]);
  const [settings, setSettings] = useState({ 
    showCricAPI: false, 
    allowRedirect: false 
  });
  const [activeTab, setActiveTab] = useState('live');
  const [loading, setLoading] = useState({ 
    matches: false, 
    commentary: false, 
    cricapi: false 
  });
  const [error, setError] = useState({ 
    matches: '', 
    cricapi: '' 
  });

  // --------------------------------------------------------------------------
  //  FETCH MATCHES - Get all matches from backend
  // --------------------------------------------------------------------------
  //
  // This sends a GET request to /api/matches (public route).
  // It fetches all matches regardless of status.
  //
  // --------------------------------------------------------------------------

  const fetchMatches = useCallback(async () => {
    setLoading(prev => ({ ...prev, matches: true }));
    setError(prev => ({ ...prev, matches: '' }));
    try {
      const res = await axios.get(`${API_URL}/api/matches`);
      setMatches(res.data);
    } catch (err) {
      setError(prev => ({ 
        ...prev, 
        matches: 'Failed to load matches. Please try again.' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, matches: false }));
    }
  }, []);

  // --------------------------------------------------------------------------
  //  FETCH SETTINGS - Get public settings (no API key)
  // --------------------------------------------------------------------------
  //
  // This sends a GET request to /api/settings (public route).
  // It gets safe settings (showCricAPI, allowRedirect) without the API key.
  //
  // --------------------------------------------------------------------------

  const fetchSettings = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/settings`);
      setSettings(res.data);
    } catch {
      console.log('Settings fetch error');
    }
  }, []);

  // --------------------------------------------------------------------------
  //  FETCH CRICAPI MATCHES - Get matches from external API
  // --------------------------------------------------------------------------
  //
  // This sends a GET request to /api/cricapi/matches.
  // This route is PROTECTED (requires login) because it uses the admin's
  // API key, which we don't want to expose publicly.
  //
  // --------------------------------------------------------------------------

  const fetchCricAPIMatches = useCallback(async () => {
    setLoading(prev => ({ ...prev, cricapi: true }));
    setError(prev => ({ ...prev, cricapi: '' }));
    try {
      const res = await axios.get(`${API_URL}/api/cricapi/matches`);
      if (res.data?.data) {
        setCricAPIMatches(res.data.data);
      } else {
        setCricAPIMatches([]);
      }
    } catch (err) {
      setError(prev => ({ 
        ...prev, 
        cricapi: err.response?.data?.msg || 'Failed to load CricAPI matches' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, cricapi: false }));
    }
  }, []);

  // --------------------------------------------------------------------------
  //  FETCH COMMENTARY - Get commentary for a specific match
  // --------------------------------------------------------------------------

  const fetchCommentary = useCallback(async (matchId) => {
    setLoading(prev => ({ ...prev, commentary: true }));
    try {
      const res = await axios.get(`${API_URL}/api/commentary/${matchId}`);
      setCommentary(res.data);
    } catch {
      setCommentary([]);
    } finally {
      setLoading(prev => ({ ...prev, commentary: false }));
    }
  }, []);

  // --------------------------------------------------------------------------
  //  useEffect 1 - Load initial data
  // --------------------------------------------------------------------------
  //
  // Runs once when component mounts. Fetches matches and settings.
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    fetchMatches();
    fetchSettings();
  }, [fetchMatches, fetchSettings]);

  // --------------------------------------------------------------------------
  //  useEffect 2 - Fetch CricAPI matches when enabled
  // --------------------------------------------------------------------------
  //
  // Only fetches CricAPI matches if admin has enabled them.
  // This runs when settings.showCricAPI changes from false to true.
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    if (settings.showCricAPI) fetchCricAPIMatches();
  }, [settings.showCricAPI, fetchCricAPIMatches]);

  // --------------------------------------------------------------------------
  //  useEffect 3 - AUTO REFRESH every 5 seconds
  // --------------------------------------------------------------------------
  //
  // This is the most important effect for live scores.
  // It creates a timer that refreshes data every 5 seconds.
  //
  // setInterval(function, milliseconds) creates a repeating timer.
  // clearInterval(timerId) stops the timer.
  //
  // The return function is a "cleanup function" that runs when:
  //   1. The component unmounts (user leaves the page)
  //   2. The dependencies change (causing the effect to re-run)
  //
  // WHY 5000 MILLISECONDS?
  // ----------------------
  // 5 seconds is a good balance between:
  //   - Real-time feel (scores update quickly)
  //   - Server load (not too many requests)
  //   - Battery life (on mobile devices)
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    const interval = setInterval(() => {
      fetchMatches();  // Refresh local matches
      if (settings.showCricAPI) fetchCricAPIMatches();  // Refresh CricAPI
      if (selectedMatch) fetchCommentary(selectedMatch._id);  // Refresh commentary
    }, 5000);  // 5000ms = 5 seconds

    // Cleanup function - stop the timer when component unmounts
    return () => clearInterval(interval);
  }, [settings.showCricAPI, selectedMatch, fetchMatches, fetchCricAPIMatches, fetchCommentary]);

  // --------------------------------------------------------------------------
  //  HANDLE MATCH CLICK - Toggle commentary display
  // --------------------------------------------------------------------------
  //
  // When user clicks a match card:
  //   - If already selected → deselect it (hide commentary)
  //   - If not selected → select it and fetch commentary
  //
  // --------------------------------------------------------------------------

  const handleMatchClick = (match) => {
    if (selectedMatch?._id === match._id) {
      setSelectedMatch(null);  // Deselect
      setCommentary([]);
    } else {
      setSelectedMatch(match);  // Select
      fetchCommentary(match._id);
    }
  };

  // --------------------------------------------------------------------------
  //  HANDLE CRICAPI CLICK - Open match on CricketData.org
  // --------------------------------------------------------------------------
  //
  // When user clicks a CricAPI match card (if redirect is enabled):
  //   - Opens the match page on cricketdata.org in a new tab
  //
  // window.open(url, '_blank', 'noopener,noreferrer') opens a new tab.
  //   - '_blank' = new tab
  //   - 'noopener' = prevents the new page from accessing this page
  //   - 'noreferrer' = don't send referrer information (privacy)
  //
  // --------------------------------------------------------------------------

  const handleCricAPIClick = (match) => {
    if (settings.allowRedirect && match.id) {
      const cricUrl = `https://cricketdata.org/match/${match.id}`;
      window.open(cricUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // --------------------------------------------------------------------------
  //  FILTER MATCHES - Separate by status
  // --------------------------------------------------------------------------
  //
  // We use Array.filter() to create three separate arrays:
  //   - liveMatches = currently playing
  //   - upcomingMatches = scheduled to play
  //   - completedMatches = finished playing
  //
  // --------------------------------------------------------------------------

  const liveMatches = matches.filter(m => m.status === 'live');
  const upcomingMatches = matches.filter(m => m.status === 'upcoming');
  const completedMatches = matches.filter(m => m.status === 'completed');

  // ==========================================================================
  //  JSX - User Dashboard UI
  // ==========================================================================

  return (
    <div className="user-dashboard">
      <h2>Live Cricket Dashboard</h2>

      {/* Tabs - Live Matches and CricAPI Matches */}
      <div className="tabs">
        <button 
          className={activeTab === 'live' ? 'active' : ''} 
          onClick={() => setActiveTab('live')}
        >
          Live Matches 
          {liveMatches.length > 0 && <span className="badge">{liveMatches.length}</span>}
        </button>

        {/* Only show CricAPI tab if admin enabled it */}
        {settings.showCricAPI && (
          <button 
            className={activeTab === 'cricapi' ? 'active' : ''} 
            onClick={() => setActiveTab('cricapi')}
          >
            CricAPI Matches
          </button>
        )}
      </div>

      {/* ==================== TAB 1: LOCAL MATCHES ==================== */}
      {activeTab === 'live' && (
        <div className="tab-content">
          {/* LIVE MATCHES SECTION */}
          <section className="match-section">
            <h3>Live Matches</h3>
            {loading.matches && <div className="loading-inline">Loading matches...</div>}
            {error.matches && <div className="alert alert-error">{error.matches}</div>}

            <div className="matches-grid">
              {/* Show message if no live matches */}
              {liveMatches.length === 0 && !loading.matches && (
                <div className="empty-state">
                  <span className="empty-icon">No live matches</span>
                  <p>No live matches at the moment. Check back later!</p>
                </div>
              )}

              {/* Show live match cards */}
              {liveMatches.map(m => (
                <MatchCard
                  key={m._id}
                  match={m}
                  isSelected={selectedMatch?._id === m._id}
                  onClick={() => handleMatchClick(m)}
                  commentary={commentary}
                  loadingComm={loading.commentary}
                />
              ))}
            </div>
          </section>

          {/* UPCOMING MATCHES SECTION */}
          {upcomingMatches.length > 0 && (
            <section className="match-section">
              <h3>Upcoming Matches</h3>
              <div className="matches-list">
                {upcomingMatches.map(m => (
                  <div key={m._id} className="match-card upcoming">
                    <div className="match-header">
                      <h4>{m.teamA} vs {m.teamB}</h4>
                      <span className="status upcoming">Upcoming</span>
                    </div>
                    {m.tossWinner && (
                      <p className="toss-info">
                        Toss: {m.tossWinner} chose to {m.tossChoice}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* COMPLETED MATCHES SECTION */}
          {completedMatches.length > 0 && (
            <section className="match-section">
              <h3>Completed Matches</h3>
              <div className="matches-grid">
                {completedMatches.map(m => (
                  <MatchCard
                    key={m._id}
                    match={m}
                    isSelected={selectedMatch?._id === m._id}
                    onClick={() => handleMatchClick(m)}
                    commentary={commentary}
                    loadingComm={loading.commentary}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ==================== TAB 2: CRICAPI MATCHES ==================== */}
      {activeTab === 'cricapi' && (
        <div className="tab-content">
          <h3>Live Matches from CricAPI</h3>
          <p className="section-hint">Powered by CricketData.org</p>

          {loading.cricapi && <div className="loading-inline">Loading CricAPI matches...</div>}
          {error.cricapi && <div className="alert alert-error">{error.cricapi}</div>}

          <div className="matches-grid">
            {cricAPIMatches.length === 0 && !loading.cricapi && (
              <div className="empty-state">
                <span className="empty-icon">No matches</span>
                <p>No matches found from CricAPI.</p>
              </div>
            )}

            {cricAPIMatches.map((m, idx) => (
              <div
                key={idx}
                className={`match-card cricapi ${settings.allowRedirect ? 'clickable' : ''}`}
                onClick={() => handleCricAPIClick(m)}
                style={{ cursor: settings.allowRedirect ? 'pointer' : 'default' }}
              >
                <div className="match-header">
                  <h4>{m.name || 'Match'}</h4>
                  <span className={`status ${m.status?.toLowerCase() || 'upcoming'}`}>
                    {m.status || 'N/A'}
                  </span>
                </div>
                {m.venue && <p className="venue">Venue: {m.venue}</p>}
                {m.date && <p className="date">Date: {new Date(m.date).toLocaleDateString()}</p>}
                {m.score?.map((s, i) => (
                  <p key={i} className="score-line">
                    {s.inning}: {s.r}/{s.w} ({s.o} ov)
                  </p>
                ))}
                {settings.allowRedirect && (
                  <span className="click-hint">Click to view on CricketData.org</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
//  MatchCard COMPONENT - Reusable match display card
// ============================================================================
//
// This is a separate component that displays a single match.
// It's reused for live, upcoming, and completed matches.
//
// PROPS (properties passed from parent):
//   match = the match data object
//   isSelected = whether this match is currently expanded
//   onClick = function to call when card is clicked
//   commentary = commentary list (if expanded)
//   loadingComm = whether commentary is loading
//
// WHY MAKE THIS A SEPARATE COMPONENT?
// -------------------------------------
// 1. Reusability - used in multiple places (live, completed sections)
// 2. Organization - keeps code clean and modular
// 3. Maintainability - easier to update in one place
//
// ============================================================================

function MatchCard({ match, isSelected, onClick, commentary, loadingComm }) {
  return (
    <div className={`match-card ${match.status} ${isSelected ? 'selected' : ''}`}>
      {/* Card Header - Click to expand/collapse */}
      <div onClick={onClick} className="match-card-header" style={{ cursor: 'pointer' }}>
        <div className="match-header">
          <span className={`live-badge ${match.status}`}>
            {match.status.toUpperCase()}
          </span>
          <h4>{match.teamA} vs {match.teamB}</h4>
        </div>

        {/* Score Board */}
        <div className="score-board">
          <div className="team-score">
            <span className="team-name">{match.teamA}</span>
            <span className="score">{match.scoreA}/{match.wicketsA}</span>
            <span className="overs">({match.oversA} ov)</span>
          </div>
          <div className="vs">VS</div>
          <div className="team-score">
            <span className="team-name">{match.teamB}</span>
            <span className="score">{match.scoreB}/{match.wicketsB}</span>
            <span className="overs">({match.oversB} ov)</span>
          </div>
        </div>

        {/* Live match info */}
        {match.status === 'live' && (
          <div className="match-info">
            <p>Batting: {match.currentInnings === 'A' ? match.teamA : match.teamB}</p>
            {match.batsman1 && (
              <p>Batsmen: {match.batsman1}{match.batsman2 ? `, ${match.batsman2}` : ''}</p>
            )}
            {match.bowler && <p>Bowler: {match.bowler}</p>}
          </div>
        )}

        {/* Hint text */}
        <p className="expand-hint">
          {isSelected ? 'Hide details' : 'Click to view commentary'}
        </p>
      </div>

      {/* Inline Commentary - Only show if selected */}
      {isSelected && (
        <div className="inline-commentary" onClick={e => e.stopPropagation()}>
          <hr />
          <h4>Commentary</h4>
          {loadingComm && <div className="loading-inline">Loading commentary...</div>}
          {!loadingComm && commentary.length === 0 && (
            <p className="empty-text">No commentary available for this match yet.</p>
          )}
          {!loadingComm && commentary.map(c => (
            <div key={c._id} className="comm-item">
              <span className="comm-over">{c.over}.{c.ball}</span>
              <span className="comm-text">{c.text}</span>
              <span className="comm-time">
                {new Date(c.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserDashboard;