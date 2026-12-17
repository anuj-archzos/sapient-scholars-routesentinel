'use client';

export default function LogoutButton() {
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  return (
    <button
      onClick={handleLogout}
      style={{
        background: 'none',
        border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '6px',
        color: 'rgba(255,255,255,0.9)',
        cursor: 'pointer',
        padding: '0.3rem 0.8rem',
        fontSize: '0.78rem',
        letterSpacing: '0.03em',
        transition: 'border-color 0.15s, background 0.15s',
      }}
      onMouseEnter={e => {
        (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.1)';
        (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.6)';
      }}
      onMouseLeave={e => {
        (e.target as HTMLButtonElement).style.background = 'none';
        (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.3)';
      }}
    >
      Sign out
    </button>
  );
}
