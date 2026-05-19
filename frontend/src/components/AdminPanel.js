// ============================================================================
//  AdminPanel.js - THE ADMIN CONTROL CENTER (Manage Cricket Matches)
// ============================================================================
//
// WHAT IS THIS FILE?
// ------------------
// This is the Admin Panel - the control center where administrators manage
// everything about cricket matches. It's like the "dashboard" of a car where
// you control all the features.
//
// WHAT DOES THIS COMPONENT DO?
// ----------------------------
// This component has 3 main sections (tabs):
//
// 1. MATCHES TAB:
//    - Create new cricket matches (Team A vs Team B)
//    - View all existing matches
//    - Delete matches
//    - Click "Update" to manage a specific match
//
// 2. LIVE SCORE TAB:
//    - Shows the currently selected match
//    - Update scores (+1, +4, +6 runs)
//    - Record wickets
//    - Add overs
//    - Update player names (batsmen, bowler)
//    - Start/End matches
//    - Switch innings
//    - Add ball-by-ball commentary
//
// 3. SETTINGS TAB:
//    - Enable/disable CricAPI integration
//    - Allow/disable redirect to CricketData.org
//    - Set CricAPI key
//
// WHO CAN ACCESS THIS?
// --------------------
// ONLY users with role="admin" can access this page.
// App.js checks: user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />
// Regular users are redirected to the home page.
//
// WHAT IS A TAB?
// --------------
// A tab is a way to organize content into sections. Only one tab's content
// is visible at a time. Clicking a different tab shows different content.
// Think of browser tabs or file folder tabs.
//
// WHAT IS useCallback?
// --------------------
// useCallback is a hook that memoizes (caches) a function so it doesn't get
// recreated on every render. This improves performance.
// We use it for functions that are dependencies of useEffect.
//
// WHAT IS useEffect?
// ------------------
// useEffect runs side effects (like data fetching) after rendering.
// It can run:
//   - Once when component mounts (empty dependency array [])
//   - When specific values change (dependencies in the array)
//   - Every render (no dependency array - not recommended)
//
// WHAT IS A DEPENDENCY ARRAY?
// ---------------------------
// The array at the end of useEffect tells React WHEN to run the effect:
//   - [] = run once when component loads
//   - [selectedMatch] = run whenever selectedMatch changes
//   - [fetchMatches, fetchSettings] = run when these functions change
//
// ============================================================================

// Import React and hooks
import React, { useState, useEffect, useCallback } from 'react';

// Import Axios for HTTP requests
import axios from 'axios';

// API URL - backend server address
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ============================================================================
//  ADMIN PANEL COMPONENT
// ============================================================================

function AdminPanel() {
  // --------------------------------------------------------------------------
  //  STATE VARIABLES - All the data this component needs
  // --------------------------------------------------------------------------
  //
  // matches = list of all cricket matches from the database
  //   Example: [{ _id: "123", teamA: "India", teamB: "Australia", status: "live" }, ...]
  //
  // selectedMatch = the match currently being edited (null if none selected)
  //   When you click "Update" on a match, it becomes the selectedMatch
  //
  // commentary = list of commentary entries for the selected match
  //   Example: [{ over: 12, ball: 3, text: "Virat hits a six!" }, ...]
  //
  // settings = admin configuration (CricAPI settings)
  //   Example: { showCricAPI: true, allowRedirect: false, cricAPIKey: "xxx" }
  //
  // activeTab = which tab is currently open ('matches', 'live', or 'settings')
  //
  // message = notification message (success or error)
  //   Example: { text: "Match created!", type: "success" }
  //
  // players = current player names for the selected match
  //   Example: { batsman1: "Rohit", batsman2: "Virat", bowler: "Bumrah" }
  //
  // loading = object tracking loading states for different actions
  //   Example: { matches: false, createMatch: true, updateMatch: false }
  //   This lets us show spinners on specific buttons while keeping others active
  //
  // formErrors = validation errors for the create match form
  //
  // --------------------------------------------------------------------------

  const [matches, setMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [commentary, setCommentary] = useState([]);
  const [settings, setSettings] = useState({ 
    showCricAPI: false, 
    allowRedirect: false, 
    cricAPIKey: '' 
  });
  const [activeTab, setActiveTab] = useState('matches');
  const [message, setMessage] = useState('');
  const [players, setPlayers] = useState({ 
    batsman1: '', 
    batsman2: '', 
    bowler: '' 
  });
  const [loading, setLoading] = useState({});
  const [formErrors, setFormErrors] = useState({});

  // --------------------------------------------------------------------------
  //  MATCH FORM STATE - Data for creating a new match
  // --------------------------------------------------------------------------
  //
  // This stores all the fields needed to create a new cricket match.
  // When the admin fills out the form and clicks "Create Match",
  // this data is sent to the backend.
  //
  // teamA, teamB = names of the two teams
  // tossWinner = which team won the toss
  // tossChoice = what they chose (bat or field)
  // batsman1, batsman2 = names of the two batsmen
  // bowler = name of the current bowler
  // scoreA, wicketsA, oversA = Team A's current stats
  // scoreB, wicketsB, oversB = Team B's current stats
  // status = match status (upcoming, live, completed)
  // currentInnings = which team is batting (A or B)
  //
  // --------------------------------------------------------------------------

  const [matchForm, setMatchForm] = useState({
    teamA: '',
    teamB: '',
    tossWinner: '',
    tossChoice: 'bat',
    batsman1: '',
    batsman2: '',
    bowler: '',
    scoreA: 0,
    wicketsA: 0,
    oversA: 0,
    scoreB: 0,
    wicketsB: 0,
    oversB: 0,
    status: 'upcoming',
    currentInnings: 'A'
  });

  // --------------------------------------------------------------------------
  //  COMMENTARY FORM STATE - Data for adding commentary
  // --------------------------------------------------------------------------
  //
  // over = which over (e.g., 12)
  // ball = which ball in that over (e.g., 3)
  // text = the commentary text (e.g., "Virat hits a six!")
  //
  // --------------------------------------------------------------------------

  const [commForm, setCommForm] = useState({ 
    over: '', 
    ball: '', 
    text: '' 
  });

  // --------------------------------------------------------------------------
  //  HELPER FUNCTIONS - Reusable utility functions
  // --------------------------------------------------------------------------
  //
  // showMsg = displays a message that automatically disappears after 4 seconds
  // setLoad = sets the loading state for a specific action
  //
  // WHY USE setTimeout?
  // -------------------
  // setTimeout(() => setMessage(''), 4000) means:
  // "After 4000 milliseconds (4 seconds), clear the message"
  // This creates auto-disappearing notifications.
  //
  // --------------------------------------------------------------------------

  const showMsg = (msg, type = 'success') => {
    setMessage({ text: msg, type });
    setTimeout(() => setMessage(''), 4000);
  };

  const setLoad = (key, val) => setLoading(prev => ({ ...prev, [key]: val }));

  // --------------------------------------------------------------------------
  //  FETCH MATCHES - Get all matches from the backend
  // --------------------------------------------------------------------------
  //
  // This function sends a GET request to /api/matches to fetch all matches.
  // It's a PUBLIC route - anyone can call it (no authentication needed).
  //
  // The response is an array of match objects sorted by creation date
  // (newest first).
  //
  // useCallback wraps this function so it doesn't get recreated on every render.
  // This is important because we use it as a dependency in useEffect.
  //
  // --------------------------------------------------------------------------

  const fetchMatches = useCallback(async () => {
    setLoad('matches', true);
    try {
      // GET /api/matches - public route, no auth needed
      const res = await axios.get(`${API_URL}/api/matches`);
      setMatches(res.data);
    } catch {
      showMsg('Error loading matches', 'error');
    } finally {
      setLoad('matches', false);
    }
  }, []);

  // --------------------------------------------------------------------------
  //  FETCH SETTINGS - Get admin settings from backend
  // --------------------------------------------------------------------------
  //
  // This sends a GET request to /api/settings/admin.
  // This is an ADMIN-ONLY route - requires authentication.
  //
  // The response includes the CricAPI key (sensitive data).
  // Regular users can't access this - they use /api/settings (without the key).
  //
  // --------------------------------------------------------------------------

  const fetchSettings = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/settings/admin`);
      setSettings(res.data);
    } catch {
      console.log('Settings fetch error');
    }
  }, []);

  // --------------------------------------------------------------------------
  //  FETCH COMMENTARY - Get commentary for a specific match
  // --------------------------------------------------------------------------
  //
  // This sends a GET request to /api/commentary/:matchId.
  // It's a PUBLIC route - anyone can view commentary.
  //
  // The response is an array of commentary entries sorted by timestamp
  // (newest first).
  //
  // --------------------------------------------------------------------------

  const fetchCommentary = useCallback(async (matchId) => {
    setLoad('commentary', true);
    try {
      const res = await axios.get(`${API_URL}/api/commentary/${matchId}`);
      setCommentary(res.data);
    } catch {
      setCommentary([]);
    } finally {
      setLoad('commentary', false);
    }
  }, []);

  // --------------------------------------------------------------------------
  //  useEffect 1 - Load data when component mounts
  // --------------------------------------------------------------------------
  //
  // This runs ONCE when the admin panel first loads.
  // It fetches:
  //   1. All matches (to show in the matches list)
  //   2. Admin settings (to show in the settings tab)
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    fetchMatches();
    fetchSettings();
  }, [fetchMatches, fetchSettings]);

  // --------------------------------------------------------------------------
  //  useEffect 2 - Update players when selected match changes
  // --------------------------------------------------------------------------
  //
  // When the admin selects a different match (clicks "Update"),
  // this updates the player form with that match's current players.
  //
  // --------------------------------------------------------------------------

  useEffect(() => {
    if (selectedMatch) {
      setPlayers({
        batsman1: selectedMatch.batsman1 || '',
        batsman2: selectedMatch.batsman2 || '',
        bowler: selectedMatch.bowler || '',
      });
    }
  }, [selectedMatch]);

  // --------------------------------------------------------------------------
  //  VALIDATE MATCH FORM - Check create match form for errors
  // --------------------------------------------------------------------------
  //
  // This checks:
  //   1. Team A name is provided
  //   2. Team B name is provided
  //   3. Team A and Team B have different names
  //   4. Toss winner is one of the two teams (if provided)
  //
  // --------------------------------------------------------------------------

  const validateMatchForm = () => {
    const errors = {};
    if (!matchForm.teamA.trim()) errors.teamA = 'Team A name is required';
    if (!matchForm.teamB.trim()) errors.teamB = 'Team B name is required';
    if (matchForm.teamA.trim() === matchForm.teamB.trim()) {
      errors.teamB = 'Teams must have different names';
    }
    if (matchForm.tossWinner && 
        matchForm.tossWinner !== matchForm.teamA.trim() && 
        matchForm.tossWinner !== matchForm.teamB.trim()) {
      errors.tossWinner = 'Toss winner must be one of the two teams';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // --------------------------------------------------------------------------
  //  CREATE MATCH - Add a new match to the database
  // --------------------------------------------------------------------------
  //
  // This function:
  //   1. Prevents default form submission
  //   2. Validates the form
  //   3. Sends POST request to /api/matches
  //   4. Refreshes the matches list
  //   5. Resets the form
  //
  // This is an ADMIN-ONLY route (requires authentication).
  //
  // --------------------------------------------------------------------------

  const createMatch = async (e) => {
    e.preventDefault();
    if (!validateMatchForm()) return;

    setLoad('createMatch', true);
    try {
      // POST /api/matches - admin only
      await axios.post(`${API_URL}/api/matches`, matchForm);
      showMsg('Match created successfully!');
      fetchMatches();

      // Reset form to empty values
      setMatchForm({
        teamA: '', teamB: '', tossWinner: '', tossChoice: 'bat',
        batsman1: '', batsman2: '', bowler: '',
        scoreA: 0, wicketsA: 0, oversA: 0,
        scoreB: 0, wicketsB: 0, oversB: 0,
        status: 'upcoming', currentInnings: 'A'
      });
      setFormErrors({});
    } catch (err) {
      showMsg(err.response?.data?.msg || 'Error creating match', 'error');
    } finally {
      setLoad('createMatch', false);
    }
  };

  // --------------------------------------------------------------------------
  //  UPDATE MATCH - Update match scores or status
  // --------------------------------------------------------------------------
  //
  // This function updates a match's data (score, wickets, overs, status, etc.).
  // It's called when the admin clicks score buttons (+1, +4, +6, Wicket, Over)
  // or match control buttons (Start Match, End Match, Switch Innings).
  //
  // Parameters:
  //   id = the match's MongoDB ID
  //   updates = object with the fields to update
  //
  // Example: updateMatch("123", { scoreA: 150 })
  // This updates match 123's scoreA to 150.
  //
  // --------------------------------------------------------------------------

  const updateMatch = async (id, updates) => {
    setLoad('updateMatch', true);
    try {
      // PUT /api/matches/:id - admin only
      const res = await axios.put(`${API_URL}/api/matches/${id}`, updates);

      // Update the selected match with new data
      setSelectedMatch(res.data);

      // Update the match in the matches list too
      setMatches(prev => prev.map(m => m._id === id ? res.data : m));

      showMsg('Updated successfully!');
    } catch (err) {
      showMsg(err.response?.data?.msg || 'Error updating match', 'error');
    } finally {
      setLoad('updateMatch', false);
    }
  };

  // --------------------------------------------------------------------------
  //  SAVE PLAYER UPDATE - Update current players
  // --------------------------------------------------------------------------
  //
  // This updates the batsman and bowler names for the selected match.
  //
  // --------------------------------------------------------------------------

  const savePlayerUpdate = async () => {
    if (!selectedMatch) return;
    setLoad('savePlayers', true);
    try {
      const res = await axios.put(
        `${API_URL}/api/matches/${selectedMatch._id}`, 
        players
      );
      setSelectedMatch(res.data);
      showMsg('Players updated!');
    } catch (err) {
      showMsg(err.response?.data?.msg || 'Error saving players', 'error');
    } finally {
      setLoad('savePlayers', false);
    }
  };

  // --------------------------------------------------------------------------
  //  DELETE MATCH - Remove a match from the database
  // --------------------------------------------------------------------------
  //
  // This permanently deletes a match and all its commentary.
  // It shows a confirmation dialog first to prevent accidental deletion.
  //
  // window.confirm() shows a browser dialog with OK/Cancel buttons.
  // If user clicks Cancel, the function returns early (doesn't delete).
  //
  // --------------------------------------------------------------------------

  const deleteMatch = async (id) => {
    if (!window.confirm('Are you sure you want to delete this match? This action cannot be undone.')) {
      return;
    }

    setLoad('deleteMatch', true);
    try {
      await axios.delete(`${API_URL}/api/matches/${id}`);
      fetchMatches();
      if (selectedMatch?._id === id) setSelectedMatch(null);
      showMsg('Match deleted successfully');
    } catch {
      showMsg('Error deleting match', 'error');
    } finally {
      setLoad('deleteMatch', false);
    }
  };

  // --------------------------------------------------------------------------
  //  ADD COMMENTARY - Add a new commentary entry
  // --------------------------------------------------------------------------
  //
  // This adds ball-by-ball commentary to the selected match.
  // Commentary includes:
  //   - Over number (e.g., 12)
  //   - Ball number (e.g., 3)
  //   - Text description (e.g., "Virat hits a massive six!")
  //
  // --------------------------------------------------------------------------

  const addCommentary = async (e) => {
    e.preventDefault();
    if (!selectedMatch) {
      showMsg('Please select a match first', 'error');
      return;
    }
    if (!commForm.text.trim()) {
      showMsg('Commentary text is required', 'error');
      return;
    }

    setLoad('addComm', true);
    try {
      await axios.post(`${API_URL}/api/commentary`, {
        matchId: selectedMatch._id,
        over: commForm.over || undefined,
        ball: commForm.ball || undefined,
        text: commForm.text.trim()
      });
      showMsg('Commentary added!');
      fetchCommentary(selectedMatch._id);
      setCommForm({ over: '', ball: '', text: '' });
    } catch (err) {
      showMsg(err.response?.data?.msg || 'Error adding commentary', 'error');
    } finally {
      setLoad('addComm', false);
    }
  };

  // --------------------------------------------------------------------------
  //  DELETE COMMENTARY - Remove a commentary entry
  // --------------------------------------------------------------------------

  const deleteCommentary = async (id) => {
    if (!window.confirm('Delete this commentary?')) return;
    try {
      await axios.delete(`${API_URL}/api/commentary/${id}`);
      fetchCommentary(selectedMatch._id);
      showMsg('Commentary deleted');
    } catch {
      showMsg('Error deleting commentary', 'error');
    }
  };

  // --------------------------------------------------------------------------
  //  UPDATE SETTINGS - Save admin settings
  // --------------------------------------------------------------------------

  const updateSettings = async (e) => {
    e.preventDefault();
    setLoad('settings', true);
    try {
      await axios.put(`${API_URL}/api/settings`, settings);
      showMsg('Settings saved!');
    } catch (err) {
      showMsg(err.response?.data?.msg || 'Admin access required', 'error');
    } finally {
      setLoad('settings', false);
    }
  };

  // --------------------------------------------------------------------------
  //  CURRENT INNINGS - Shortcut for the batting team
  // --------------------------------------------------------------------------
  //
  // selectedMatch?.currentInnings uses optional chaining (?.).
  // If selectedMatch is null, it returns undefined instead of crashing.
  //
  // --------------------------------------------------------------------------

  const inn = selectedMatch?.currentInnings;

  // ==========================================================================
  //  JSX - The Admin Panel UI
  // ==========================================================================

  return (
    <div className="admin-panel">
      <h2>Admin Panel</h2>

      {/* Message notification - shows success/error messages */}
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Tabs - 3 buttons to switch between sections */}
      <div className="tabs">
        {['matches', 'live', 'settings'].map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'matches' ? 'Matches' : tab === 'live' ? 'Live Score' : 'Settings'}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: MATCHES ==================== */}
      {activeTab === 'matches' && (
        <div className="tab-content">
          <h3>Create New Match</h3>

          {/* Create match form */}
          <form onSubmit={createMatch} className="match-form">
            {/* Team names row */}
            <div className="form-row large">
              <div className="form-group">
                <input
                  placeholder="Team A Name"
                  value={matchForm.teamA}
                  onChange={e => setMatchForm({...matchForm, teamA: e.target.value})}
                  className={formErrors.teamA ? 'input-error' : ''}
                />
                {formErrors.teamA && <span className="field-error">{formErrors.teamA}</span>}
              </div>
              <div className="form-group">
                <input
                  placeholder="Team B Name"
                  value={matchForm.teamB}
                  onChange={e => setMatchForm({...matchForm, teamB: e.target.value})}
                  className={formErrors.teamB ? 'input-error' : ''}
                />
                {formErrors.teamB && <span className="field-error">{formErrors.teamB}</span>}
              </div>
            </div>

            {/* Toss details */}
            <div className="form-row large">
              <select 
                value={matchForm.tossWinner} 
                onChange={e => setMatchForm({...matchForm, tossWinner: e.target.value})}
              >
                <option value="">Toss Winner</option>
                <option value={matchForm.teamA}>{matchForm.teamA || 'Team A'}</option>
                <option value={matchForm.teamB}>{matchForm.teamB || 'Team B'}</option>
              </select>
              <select 
                value={matchForm.tossChoice} 
                onChange={e => setMatchForm({...matchForm, tossChoice: e.target.value})}
              >
                <option value="bat">Chose to Bat</option>
                <option value="field">Chose to Field</option>
              </select>
            </div>

            {/* Players */}
            <div className="form-row large">
              <input 
                placeholder="Batsman 1" 
                value={matchForm.batsman1} 
                onChange={e => setMatchForm({...matchForm, batsman1: e.target.value})} 
              />
              <input 
                placeholder="Batsman 2" 
                value={matchForm.batsman2} 
                onChange={e => setMatchForm({...matchForm, batsman2: e.target.value})} 
              />
              <input 
                placeholder="Bowler" 
                value={matchForm.bowler} 
                onChange={e => setMatchForm({...matchForm, bowler: e.target.value})} 
              />
            </div>

            {/* Status & Innings */}
            <div className="form-row large">
              <select 
                value={matchForm.status} 
                onChange={e => setMatchForm({...matchForm, status: e.target.value})}
              >
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </select>
              <select 
                value={matchForm.currentInnings} 
                onChange={e => setMatchForm({...matchForm, currentInnings: e.target.value})}
              >
                <option value="A">Team A Batting</option>
                <option value="B">Team B Batting</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-large" disabled={loading.createMatch}>
              {loading.createMatch ? 'Creating...' : 'Create Match'}
            </button>
          </form>

          {/* All Matches List */}
          <h3>All Matches</h3>
          {loading.matches && <div className="loading-inline">Loading matches...</div>}
          <div className="matches-list">
            {matches.map(m => (
              <div key={m._id} className="match-card">
                <div className="match-header">
                  <span className={`status ${m.status}`}>{m.status.toUpperCase()}</span>
                  <h4>{m.teamA} vs {m.teamB}</h4>
                </div>
                <p>{m.teamA}: {m.scoreA}/{m.wicketsA} ({m.oversA} ov)</p>
                <p>{m.teamB}: {m.scoreB}/{m.wicketsB} ({m.oversB} ov)</p>
                <div className="match-actions">
                  {/* Update button - selects this match and switches to Live Score tab */}
                  <button 
                    onClick={() => { 
                      setSelectedMatch(m); 
                      fetchCommentary(m._id); 
                      setActiveTab('live'); 
                    }} 
                    className="btn btn-small btn-primary"
                  >
                    Update
                  </button>
                  <button 
                    onClick={() => deleteMatch(m._id)} 
                    className="btn btn-small btn-danger" 
                    disabled={loading.deleteMatch}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: LIVE SCORE ==================== */}
      {/* Show message if no match selected */}
      {activeTab === 'live' && !selectedMatch && (
        <div className="tab-content">
          <div className="empty-state">
            <span className="empty-icon">Matches</span>
            <p>Please select a match from the Matches tab first.</p>
          </div>
        </div>
      )}

      {/* Show live score controls if match is selected */}
      {activeTab === 'live' && selectedMatch && (
        <div className="tab-content">
          <h3>Live: {selectedMatch.teamA} vs {selectedMatch.teamB}</h3>
          <h4>{inn === 'A' ? selectedMatch.teamA : selectedMatch.teamB} Batting</h4>

          {/* Score Display - Large colored boxes */}
          <div className="score-display large">
            <div className="score-box large">
              <span className="score-label">Score</span>
              <span className="score-value">
                {inn === 'A' ? selectedMatch.scoreA : selectedMatch.scoreB}
              </span>
            </div>
            <div className="score-box large">
              <span className="score-label">Wickets</span>
              <span className="score-value">
                {inn === 'A' ? selectedMatch.wicketsA : selectedMatch.wicketsB}
              </span>
            </div>
            <div className="score-box large">
              <span className="score-label">Overs</span>
              <span className="score-value">
                {inn === 'A' ? selectedMatch.oversA : selectedMatch.oversB}
              </span>
            </div>
          </div>

          {/* Score Update Buttons */}
          <div className="update-controls large">
            {/* +1, +4, +6 Run buttons */}
            {[1, 4, 6].map(run => (
              <button 
                key={run} 
                onClick={() => {
                  const f = inn === 'A' ? 'scoreA' : 'scoreB';
                  const cur = inn === 'A' ? selectedMatch.scoreA : selectedMatch.scoreB;
                  updateMatch(selectedMatch._id, { [f]: cur + run });
                }} 
                className="btn btn-score large" 
                disabled={loading.updateMatch}
              >
                +{run} Run{run > 1 ? 's' : ''}
              </button>
            ))}

            {/* Wicket button */}
            <button 
              onClick={() => {
                const f = inn === 'A' ? 'wicketsA' : 'wicketsB';
                const cur = inn === 'A' ? selectedMatch.wicketsA : selectedMatch.wicketsB;
                updateMatch(selectedMatch._id, { [f]: cur + 1 });
              }} 
              className="btn btn-wicket large" 
              disabled={loading.updateMatch}
            >
              Wicket!
            </button>

            {/* +0.1 Over button */}
            <button 
              onClick={() => {
                const f = inn === 'A' ? 'oversA' : 'oversB';
                const cur = inn === 'A' ? selectedMatch.oversA : selectedMatch.oversB;
                updateMatch(selectedMatch._id, { [f]: parseFloat((cur + 0.1).toFixed(1)) });
              }} 
              className="btn btn-over large" 
              disabled={loading.updateMatch}
            >
              +0.1 Over
            </button>
          </div>

          {/* Player Update Section */}
          <div className="player-update">
            <h4>Update Players</h4>
            <div className="form-row large">
              <input 
                placeholder="Batsman 1" 
                value={players.batsman1} 
                onChange={e => setPlayers({...players, batsman1: e.target.value})} 
              />
              <input 
                placeholder="Batsman 2" 
                value={players.batsman2} 
                onChange={e => setPlayers({...players, batsman2: e.target.value})} 
              />
              <input 
                placeholder="Bowler" 
                value={players.bowler} 
                onChange={e => setPlayers({...players, bowler: e.target.value})} 
              />
            </div>
            <button 
              onClick={savePlayerUpdate} 
              className="btn btn-primary" 
              disabled={loading.savePlayers}
            >
              {loading.savePlayers ? 'Saving...' : 'Save Players'}
            </button>
          </div>

          {/* Match Control Buttons */}
          <div className="match-controls">
            <button 
              onClick={() => updateMatch(selectedMatch._id, { status: 'live' })} 
              className="btn btn-primary btn-large" 
              disabled={loading.updateMatch}
            >
              Start Match
            </button>
            <button 
              onClick={() => updateMatch(selectedMatch._id, { status: 'completed' })} 
              className="btn btn-secondary btn-large" 
              disabled={loading.updateMatch}
            >
              End Match
            </button>
            <button 
              onClick={() => updateMatch(selectedMatch._id, { currentInnings: inn === 'A' ? 'B' : 'A' })} 
              className="btn btn-secondary btn-large" 
              disabled={loading.updateMatch}
            >
              Switch Innings
            </button>
          </div>

          {/* Commentary Section */}
          <div className="commentary-section">
            <h3>Add Commentary</h3>
            <form onSubmit={addCommentary} className="comm-form large">
              <input 
                type="number" 
                placeholder="Over" 
                value={commForm.over} 
                onChange={e => setCommForm({...commForm, over: e.target.value})} 
                min="0" 
              />
              <input 
                type="number" 
                placeholder="Ball" 
                value={commForm.ball} 
                onChange={e => setCommForm({...commForm, ball: e.target.value})} 
                min="0" 
                max="6" 
              />
              <input 
                placeholder="Commentary text..." 
                value={commForm.text} 
                onChange={e => setCommForm({...commForm, text: e.target.value})} 
                required 
              />
              <button type="submit" className="btn btn-primary" disabled={loading.addComm}>
                {loading.addComm ? 'Adding...' : 'Add'}
              </button>
            </form>

            <h3>Commentary List</h3>
            {loading.commentary && <div className="loading-inline">Loading commentary...</div>}
            <div className="commentary-list">
              {commentary.length === 0 && <p className="empty-text">No commentary yet.</p>}
              {commentary.map(c => (
                <div key={c._id} className="comm-item">
                  <span className="comm-over">{c.over}.{c.ball}</span>
                  <span className="comm-text">{c.text}</span>
                  <span className="comm-time">
                    {new Date(c.timestamp).toLocaleTimeString()}
                  </span>
                  <button 
                    onClick={() => deleteCommentary(c._id)} 
                    className="btn btn-small btn-danger"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SETTINGS ==================== */}
      {activeTab === 'settings' && (
        <div className="tab-content">
          <h3>CricAPI Settings</h3>
          <form onSubmit={updateSettings}>
            {/* Show CricAPI matches toggle */}
            <div className="setting-item">
              <label>
                <input 
                  type="checkbox" 
                  checked={settings.showCricAPI} 
                  onChange={e => setSettings({...settings, showCricAPI: e.target.checked})} 
                />
                Show CricAPI matches to Users
              </label>
              <p className="hint">Enable to show live matches from CricAPI to all users</p>
            </div>

            {/* Allow redirect toggle */}
            <div className="setting-item">
              <label>
                <input 
                  type="checkbox" 
                  checked={settings.allowRedirect} 
                  onChange={e => setSettings({...settings, allowRedirect: e.target.checked})} 
                />
                Allow redirect to CricAPI on click
              </label>
              <p className="hint">Enable to allow users to click and view match details on CricketData.org</p>
            </div>

            {/* API Key input */}
            <div className="setting-item">
              <label>CricAPI Key:</label>
              <input 
                type="text" 
                placeholder="Paste your CricAPI key here" 
                value={settings.cricAPIKey || ''} 
                onChange={e => setSettings({...settings, cricAPIKey: e.target.value})} 
              />
              <p className="hint">Get your key from cricketdata.org - Sign Up - Dashboard - API Key</p>
            </div>

            <button type="submit" className="btn btn-primary btn-large" disabled={loading.settings}>
              {loading.settings ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;