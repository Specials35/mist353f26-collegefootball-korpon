import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from './api'
import './App.css'

const savedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('mist353-user'))
  } catch {
    return null
  }
}

const teamId = (team) => team?.TeamID ?? team?.team_id
const teamLabel = (team) => team?.UniversityName || team?.TeamName || `Team ${teamId(team)}`

function App() {
  const [user, setUser] = useState(savedUser)
  const [authMode, setAuthMode] = useState('login')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [teams, setTeams] = useState([])
  const [favorites, setFavorites] = useState([])
  const [conference, setConference] = useState('')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('my-teams')
  const [teamView, setTeamView] = useState(null)
  const [schedule, setSchedule] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [auth, setAuth] = useState({
    first_name: '', last_name: '', app_user_email: '', app_user_password: '', app_user_role: 'User',
  })
  const [game, setGame] = useState({
    home_team_id: '', away_team_id: '', game_date: '', game_start_time: '', stadium_id: '',
  })
  const [score, setScore] = useState({ game_id: '', home_team_score: '', away_team_score: '' })

  const isAdmin = user?.AppUserRole === 'Admin'
  const conferences = useMemo(
    () => [...new Set(teams.map((team) => team.ConferenceName).filter(Boolean))].sort(),
    [teams],
  )
  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase()
    return teams.filter((team) => {
      const matchesConference = !conference || team.ConferenceName === conference
      const matchesSearch = !query || `${teamLabel(team)} ${team.TeamName || ''}`.toLowerCase().includes(query)
      return matchesConference && matchesSearch
    })
  }, [teams, conference, search])

  const loadDashboard = useCallback(async (currentUser = user) => {
    if (!currentUser) return
    setLoading(true)
    setError('')
    try {
      const [favoriteRows, teamRows] = await Promise.all([
        apiRequest('get_favorite_teams', { app_user_id: currentUser.AppUserID }),
        apiRequest('get_all_teams_by_conference'),
      ])
      setFavorites(Array.isArray(favoriteRows) ? favoriteRows : [])
      setTeams(Array.isArray(teamRows) ? teamRows : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (user) void loadDashboard(user)
  }, [user, loadDashboard])

  async function submitAuth(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    try {
      if (authMode === 'register') {
        const created = await apiRequest('register_user', {
          first_name: auth.first_name,
          last_name: auth.last_name,
          app_user_email: auth.app_user_email,
          app_user_password: auth.app_user_password,
          app_user_role: auth.app_user_role,
        }, 'POST')
        setMessage(`Account created${created?.AppUserID ? ` (ID ${created.AppUserID})` : ''}. You can log in now.`)
        setAuthMode('login')
      } else {
        const loggedIn = await apiRequest('authenticate_user', {
          app_user_email: auth.app_user_email,
          app_user_password: auth.app_user_password,
        }, 'POST')
        localStorage.setItem('mist353-user', JSON.stringify(loggedIn))
        setUser(loggedIn)
        setActiveTab('my-teams')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('mist353-user')
    setUser(null)
    setFavorites([])
    setTeams([])
    setTeamView(null)
    setError('')
    setMessage('')
  }

  async function toggleFavorite(team, currentlyFollowing) {
    setError('')
    setMessage('')
    try {
      await apiRequest(currentlyFollowing ? 'remove_favorite_team' : 'add_favorite_team', {
        app_user_id: user.AppUserID,
        team_id: teamId(team),
      }, 'POST')
      await loadDashboard()
      setMessage(currentlyFollowing ? `${teamLabel(team)} removed from your teams.` : `${teamLabel(team)} added to your teams.`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function openTeam(team, view) {
    setTeamView({ team, view })
    setError('')
    setLoading(true)
    try {
      const rows = await apiRequest(view === 'schedule' ? 'get_team_schedule' : 'get_game_results', {
        team_id: teamId(team),
      })
      if (view === 'schedule') setSchedule(Array.isArray(rows) ? rows : [])
      else setResults(Array.isArray(rows) ? rows : [])
    } catch (err) {
      setError(err.message)
      if (view === 'schedule') setSchedule([])
      else setResults([])
    } finally {
      setLoading(false)
    }
  }

  async function submitGame(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const response = await apiRequest('schedule_game', game, 'POST')
      setMessage(response?.message || `Game scheduled${response?.gameID ? ` (ID ${response.gameID})` : ''}.`)
      setGame({ home_team_id: '', away_team_id: '', game_date: '', game_start_time: '', stadium_id: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  async function submitScore(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const response = await apiRequest('update_game_scores', score, 'POST')
      setMessage(response?.status_message || 'Score updated.')
      setScore({ game_id: '', home_team_score: '', away_team_score: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  if (!user) {
    return (
      <main className="auth-page">
        <div className="auth-intro">
          <a className="wordmark" href="#top" aria-label="Saturday home"><span className="wordmark-mark">S</span> SATURDAY</a>
          <p className="eyebrow">YOUR SEASON, IN ONE PLACE</p>
          <h1>Every Saturday<br />starts here.</h1>
          <p className="intro-copy">Follow your teams, keep an eye on the schedule, and catch every final score.</p>
          <div className="field-lines" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        </div>
        <section className="auth-card" id="top">
          <div className="auth-card-heading">
            <p className="eyebrow">COLLEGE FOOTBALL TRACKER</p>
            <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p>{authMode === 'login' ? 'Sign in to pick up where the season left off.' : 'Set up an account to follow your teams.'}</p>
          </div>
          <form className="form-stack" onSubmit={submitAuth}>
            {authMode === 'register' && <div className="form-row">
              <label>First name<input autoComplete="given-name" value={auth.first_name} onChange={(e) => setAuth({ ...auth, first_name: e.target.value })} required /></label>
              <label>Last name<input autoComplete="family-name" value={auth.last_name} onChange={(e) => setAuth({ ...auth, last_name: e.target.value })} required /></label>
            </div>}
            <label>Email address<input type="email" autoComplete="email" value={auth.app_user_email} onChange={(e) => setAuth({ ...auth, app_user_email: e.target.value })} required /></label>
            <label>Password<div className="password-field">
              <input type={passwordVisible ? 'text' : 'password'} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} value={auth.app_user_password} onChange={(e) => setAuth({ ...auth, app_user_password: e.target.value })} required />
              <button className="password-toggle" type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? 'Hide password' : 'Show password'} aria-pressed={passwordVisible}>
                {passwordVisible ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.5 5.1 9 6-.2.4-1.2 2.1-3.1 3.6M6.2 6.2C4.1 7.6 2.9 9.6 2 11c.5.9 3.8 6 10 6 1 0 1.9-.2 2.7-.5"/></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.3-6 10-6 10 6 10 6-3.3 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg>}
              </button>
            </div></label>
            {authMode === 'register' && <fieldset className="role-picker">
              <legend>Choose your account type</legend>
              <div className="role-options">
                <button className={`role-option ${auth.app_user_role === 'User' ? 'selected' : ''}`} type="button" aria-pressed={auth.app_user_role === 'User'} onClick={() => setAuth({ ...auth, app_user_role: 'User' })}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.25" /><path d="M5.5 20v-1.4a6.5 6.5 0 0 1 13 0V20z" /></svg>
                  <span className="role-option-copy"><strong>User</strong><small>Follow teams and scores</small></span>
                  <span className="role-check" aria-hidden="true">✓</span>
                </button>
                <button className={`role-option ${auth.app_user_role === 'Admin' ? 'selected' : ''}`} type="button" aria-pressed={auth.app_user_role === 'Admin'} onClick={() => setAuth({ ...auth, app_user_role: 'Admin' })}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 19 6v5c0 4.7-2.8 8-7 10-4.2-2-7-5.3-7-10V6z" /><path d="m9 12 2 2 4-4" /></svg>
                  <span className="role-option-copy"><strong>Admin</strong><small>Manage games and scores</small></span>
                  <span className="role-check" aria-hidden="true">✓</span>
                </button>
              </div>
            </fieldset>}
            {error && <p className="notice error" role="alert">{error}</p>}
            {message && <p className="notice success" role="status">{message}</p>}
            <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}<span aria-hidden="true">↗</span></button>
          </form>
          <p className="auth-switch">{authMode === 'login' ? 'New to Saturday?' : 'Already have an account?'}{' '}
            <button className="text-button" type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); setMessage('') }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button>
          </p>
        </section>
        <p className="auth-footnote">BUILT FOR THE LONG SATURDAY</p>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="wordmark" href="#top"><span className="wordmark-mark">S</span> SATURDAY</a>
        <p className="sidebar-caption">COLLEGE FOOTBALL</p>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={activeTab === 'my-teams' ? 'nav-item active' : 'nav-item'} onClick={() => { setActiveTab('my-teams'); setTeamView(null) }}><span>◫</span> My teams <b>{favorites.length}</b></button>
          <button className={activeTab === 'explore' ? 'nav-item active' : 'nav-item'} onClick={() => { setActiveTab('explore'); setTeamView(null) }}><span>⌕</span> Explore teams</button>
          {isAdmin && <>
            <p className="sidebar-caption admin-caption">ADMIN</p>
            <button className={activeTab === 'admin' ? 'nav-item active' : 'nav-item'} onClick={() => { setActiveTab('admin'); setTeamView(null) }}><span>＋</span> Game management</button>
          </>}
        </nav>
        <div className="sidebar-bottom">
          <span className="avatar">{user.FirstName?.[0]}{user.LastName?.[0]}</span>
          <div className="profile-text"><strong>{user.FirstName} {user.LastName}</strong><small>{isAdmin ? 'Administrator' : 'Fan'}</small></div>
          <button className="icon-button logout-button" onClick={logout} aria-label="Sign out" title="Sign out">↗</button>
        </div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar"><div className="breadcrumbs">SEASON HUB <span>/</span> {activeTab === 'explore' ? 'EXPLORE' : activeTab === 'admin' ? 'ADMIN' : 'MY TEAMS'}</div><div className="topbar-right"><span className="live-dot" /> LOCAL API <span className="api-host">localhost:8000</span></div></header>
        <div className="content-wrap">
          {(error || message) && <div className={error ? 'notice error page-notice' : 'notice success page-notice'} role={error ? 'alert' : 'status'}>{error || message}<button className="notice-close" onClick={() => { setError(''); setMessage('') }} aria-label="Dismiss message">×</button></div>}

          {activeTab === 'my-teams' && !teamView && <>
            <section className="page-heading"><div><p className="eyebrow">THE SEASON IS BETTER TOGETHER</p><h1>Your teams<span className="heading-period">.</span></h1><p className="subheading">Your Saturdays, sorted.</p></div><button className="button button-dark" onClick={() => setActiveTab('explore')}>Find a team <span>＋</span></button></section>
            <section className="team-grid">
              {loading && favorites.length === 0 ? <div className="empty-state">Loading your teams…</div> : favorites.length === 0 ? <div className="empty-state"><span className="empty-mark">＋</span><h2>Start with a team.</h2><p>Pick the schools you follow and we’ll keep their schedules and scores close.</p><button className="button button-primary" onClick={() => setActiveTab('explore')}>Explore teams <span>↗</span></button></div> : favorites.map((team, index) => <article className="team-card" key={teamId(team)} style={{ '--card-index': index }}>
                <div className="team-card-top"><span className="team-index">{String(index + 1).padStart(2, '0')}</span><span className="conference-tag">{team.ConferenceName || 'COLLEGE FOOTBALL'}</span></div>
                <div className="team-monogram">{(team.TeamName || team.UniversityName || 'CF').split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()}</div>
                <h2>{teamLabel(team)}</h2><p className="team-nickname">{team.TeamName}</p>
                <div className="team-card-links"><button onClick={() => openTeam(team, 'schedule')}>Schedule <span>↗</span></button><button onClick={() => openTeam(team, 'results')}>Results <span>↗</span></button></div>
                <button className="remove-link" onClick={() => toggleFavorite(team, true)}>Remove team</button>
              </article>)}
            </section>
          </>}

          {activeTab === 'explore' && <>
            <section className="page-heading"><div><p className="eyebrow">FIND YOUR SATURDAY</p><h1>Pick your side<span className="heading-period">.</span></h1><p className="subheading">Add the teams you want to keep up with.</p></div></section>
            <div className="filter-bar"><label className="search-field"><span>⌕</span><input aria-label="Search teams" placeholder="Search schools or mascots" value={search} onChange={(e) => setSearch(e.target.value)} /></label><select aria-label="Filter by conference" value={conference} onChange={(e) => setConference(e.target.value)}><option value="">All conferences</option>{conferences.map((item) => <option key={item}>{item}</option>)}</select></div>
            <section className="explore-grid">{filteredTeams.map((team) => {
              const following = favorites.some((favorite) => String(teamId(favorite)) === String(teamId(team)))
              return <article className="explore-card" key={teamId(team)}><div><span className="conference-tag">{team.ConferenceName}</span><h2>{teamLabel(team)}</h2><p>{team.TeamName}</p></div><button className={following ? 'follow-button following' : 'follow-button'} onClick={() => toggleFavorite(team, following)} aria-label={`${following ? 'Remove' : 'Follow'} ${teamLabel(team)}`}>{following ? 'Following ✓' : '＋ Follow'}</button></article>
            })}{!loading && filteredTeams.length === 0 && <div className="empty-state">No teams match that search.</div>}</section>
          </>}

          {teamView && <TeamDetails teamView={teamView} schedule={schedule} results={results} loading={loading} onBack={() => setTeamView(null)} onSwitch={(view) => openTeam(teamView.team, view)} />}

          {activeTab === 'admin' && isAdmin && <>
            <section className="page-heading"><div><p className="eyebrow">ADMIN CONTROL ROOM</p><h1>Game day ops<span className="heading-period">.</span></h1><p className="subheading">Schedule matchups and keep scores current.</p></div><span className="admin-pill">ADMIN ACCESS</span></section>
            <section className="admin-grid">
              <form className="panel form-stack" onSubmit={submitGame}><div className="panel-heading"><span className="panel-icon">＋</span><div><p className="eyebrow">UP NEXT</p><h2>Schedule a game</h2></div></div>
                <label>Home team<select required value={game.home_team_id} onChange={(e) => { const selected = teams.find((team) => String(teamId(team)) === e.target.value); setGame({ ...game, home_team_id: e.target.value, stadium_id: selected?.StadiumID || '' }) }}><option value="">Choose a team</option>{teams.map((team) => <option key={teamId(team)} value={teamId(team)}>{teamLabel(team)}</option>)}</select></label>
                <label>Away team<select required value={game.away_team_id} onChange={(e) => setGame({ ...game, away_team_id: e.target.value })}><option value="">Choose a team</option>{teams.filter((team) => String(teamId(team)) !== String(game.home_team_id)).map((team) => <option key={teamId(team)} value={teamId(team)}>{teamLabel(team)}</option>)}</select></label>
                <div className="form-row"><label>Date<input type="date" required value={game.game_date} onChange={(e) => setGame({ ...game, game_date: e.target.value })} /></label><label>Kickoff<input type="time" required value={game.game_start_time} onChange={(e) => setGame({ ...game, game_start_time: e.target.value })} /></label></div>
                <label>Stadium ID<input type="number" min="1" required value={game.stadium_id} onChange={(e) => setGame({ ...game, stadium_id: e.target.value })} placeholder="Set by home team" /></label>
                <button className="button button-primary" disabled={loading}>Schedule game <span>↗</span></button>
              </form>
              <form className="panel form-stack" onSubmit={submitScore}><div className="panel-heading"><span className="panel-icon score-icon">#</span><div><p className="eyebrow">FINAL WHISTLE</p><h2>Update a score</h2></div></div>
                <p className="panel-copy">Enter the game ID and the final score for each side.</p>
                <label>Game ID<input type="number" min="1" required value={score.game_id} onChange={(e) => setScore({ ...score, game_id: e.target.value })} placeholder="e.g. 104" /></label>
                <div className="form-row"><label>Home score<input type="number" min="0" required value={score.home_team_score} onChange={(e) => setScore({ ...score, home_team_score: e.target.value })} /></label><label>Away score<input type="number" min="0" required value={score.away_team_score} onChange={(e) => setScore({ ...score, away_team_score: e.target.value })} /></label></div>
                <button className="button button-dark" disabled={loading}>Save final score <span>↗</span></button>
              </form>
            </section>
          </>}
        </div>
        <footer className="page-footer"><span>SATURDAY · COLLEGE FOOTBALL TRACKER</span><span>MADE FOR EVERY KICKOFF</span></footer>
      </main>
    </div>
  )
}

function TeamDetails({ teamView, schedule, results, loading, onBack, onSwitch }) {
  const { team, view } = teamView
  const rows = view === 'schedule' ? schedule : results
  return <>
    <button className="back-link" onClick={onBack}>← Back to my teams</button>
    <section className="page-heading detail-heading"><div><p className="eyebrow">{team.ConferenceName || 'COLLEGE FOOTBALL'} · TEAM HUB</p><h1>{teamLabel(team)}<span className="heading-period">.</span></h1><p className="subheading">{team.TeamName}</p></div><div className="segmented-control"><button className={view === 'schedule' ? 'selected' : ''} onClick={() => onSwitch('schedule')}>Schedule</button><button className={view === 'results' ? 'selected' : ''} onClick={() => onSwitch('results')}>Results</button></div></section>
    <section className="panel games-panel"><div className="games-panel-heading"><div><p className="eyebrow">{view === 'schedule' ? 'THE ROAD AHEAD' : 'RECENT FINALS'}</p><h2>{view === 'schedule' ? 'Season schedule' : 'Game results'}</h2></div><span className="game-count">{rows.length} {rows.length === 1 ? 'GAME' : 'GAMES'}</span></div>
      {loading ? <p className="panel-copy">Loading games…</p> : rows.length === 0 ? <div className="no-games"><span>—</span><p>No {view === 'schedule' ? 'scheduled games' : 'results'} to show yet.</p></div> : <div className="table-scroll"><table><thead><tr><th>DATE</th><th>MATCHUP</th><th>TIME / LOCATION</th>{view === 'results' && <th>FINAL</th>}</tr></thead><tbody>{rows.map((game, index) => <tr key={game.GameID || `${game.GameDate}-${index}`}><td>{formatDate(game.GameDate)}</td><td>{view === 'schedule' ? <>{game.HomeAway === 'Home' ? 'vs.' : '@'} {game.OpponentUniversity || game.OpponentTeam}</> : <>{game.HomeUniversity} vs. {game.AwayUniversity}</>}</td><td>{game.GameTime || 'TBA'}{game.StadiumName && <small>{game.StadiumName} · {game.StadiumCity}, {game.StadiumState}</small>}</td>{view === 'results' && <td><strong>{game.HomeScore} – {game.AwayScore}</strong><small>{game.Winner || ''}</small></td>}</tr>)}</tbody></table></div>}
    </section>
  </>
}

function formatDate(value) {
  if (!value) return 'Date TBD'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default App
