import * as s from "./styles";

/**
 * Props:
 *   user        {object}   — Firebase user
 *   onHistory   {function}
 *   onLogout    {function}
 */
export default function AppHeader({ user, onHistory, onLogout }) {
  return (
    <header style={s.header}>
      <div style={s.logo}>
        <div style={s.logoDot} />
        Reply Right
      </div>

      <h1 style={s.tagline}>
        Turn tension into <span style={s.taglineEm}>clarity.</span>
      </h1>

      <div style={s.userBar}>
        {user.photoURL && (
          <img src={user.photoURL} alt="" style={s.avatar} />
        )}
        <span style={s.userName}>{user.displayName ?? user.email}</span>
        <button style={s.btnGhost} onClick={onHistory}>History</button>
        <button style={s.btnGhost} onClick={onLogout}>Sign out</button>
      </div>
    </header>
  );
}
