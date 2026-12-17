export const metadata = {
  title: 'Engineering Decisions — War Room',
};

const DECISIONS = [
  {
    id: 'D-01',
    title: 'Dual-mode database: SQLite + Neon',
    participants: ['Anuj', 'Chetana'],
    outcome: 'Implemented DbAdapter interface with SQLite normalisation layer',
    dramatised: true,
    conversation: [
      { speaker: 'Anuj', text: 'We need local dev to work without a network connection. SQLite runs in-process. But the judges are going to look at Vercel, and Vercel can\'t run SQLite.' },
      { speaker: 'Chetana', text: 'So we need both. Can we write the SQL once?' },
      { speaker: 'Anuj', text: 'If we normalise the syntax at the adapter level — convert $1 to ?, strip type casts, translate NOW() — yes. Every route just writes PostgreSQL-style SQL and doesn\'t need to know which DB is running.' },
      { speaker: 'Chetana', text: 'That means the schema init has to handle AUTOINCREMENT vs GENERATED ALWAYS AS IDENTITY separately though.' },
      { speaker: 'Anuj', text: 'Correct. Schema init is DB-aware. Everything else isn\'t. I\'ll write the DbAdapter interface and both implementations.' },
    ],
  },
  {
    id: 'D-02',
    title: 'No real-time WebSocket; use polling + ISR',
    participants: ['Anuj', 'Bhavana'],
    outcome: 'NotificationBell polls every 30s; GitHub API uses next: { revalidate: 300 }',
    dramatised: true,
    conversation: [
      { speaker: 'Bhavana', text: 'The notification bell needs to feel live. Should we use WebSocket?' },
      { speaker: 'Anuj', text: 'WebSocket needs a persistent server process. Vercel Serverless functions have a 10-second maximum execution time. We can\'t hold open a socket.' },
      { speaker: 'Bhavana', text: 'So we poll.' },
      { speaker: 'Anuj', text: '30-second interval in the client. It\'s an operations tool, not a chat app. Delay is acceptable.' },
      { speaker: 'Bhavana', text: 'What about the GitHub data on the team pages — that changes less often.' },
      { speaker: 'Anuj', text: 'Server-side fetch with revalidate 300. Next.js serves the cached page and refreshes in the background every 5 minutes. No client polling needed.' },
    ],
  },
  {
    id: 'D-03',
    title: 'Reorder Point as the forecasting algorithm',
    participants: ['Arpitha', 'Chetana'],
    outcome: 'ROP = (daily_rate × lead_time) + safety_stock, three risk levels',
    dramatised: true,
    conversation: [
      { speaker: 'Arpitha', text: 'For the inventory predictor, I looked at ARIMA and exponential smoothing. Both need historical time series. We have at most a few weeks of movement data.' },
      { speaker: 'Chetana', text: 'What\'s the simplest thing that gives useful output?' },
      { speaker: 'Arpitha', text: 'Reorder Point. Take the last 30 days of outbound movements, divide by 30 for daily rate, multiply by lead time, add safety stock. That\'s your trigger threshold.' },
      { speaker: 'Chetana', text: 'And we classify based on where current stock lands relative to that threshold.' },
      { speaker: 'Arpitha', text: 'Three levels: critical if stock is at or below safety stock, warning if at or below reorder point, ok otherwise. Clear, auditable, no black box.' },
    ],
  },
  {
    id: 'D-04',
    title: 'All styling via Tailwind + CSS custom properties',
    participants: ['Anuj', 'Bhavana'],
    outcome: 'No external UI library; Quillmont design tokens as CSS variables',
    dramatised: true,
    conversation: [
      { speaker: 'Bhavana', text: 'Should we use shadcn/ui? It would speed up component development.' },
      { speaker: 'Anuj', text: 'It adds 20+ dependencies and the judges will see a lot of shadcn projects. The brief asks for a distinctive interface.' },
      { speaker: 'Bhavana', text: 'So we build everything ourselves?' },
      { speaker: 'Anuj', text: 'Tailwind for utilities, CSS custom properties for the Quillmont theme tokens — paper-bg, forest-green, that system. Everything is consistent and there\'s nothing to explain away if someone asks how the UI was built.' },
      { speaker: 'Bhavana', text: 'More work, but I agree. If the colours change, we change the tokens.' },
    ],
  },
  {
    id: 'D-05',
    title: 'MapLibre GL JS instead of Google Maps',
    participants: ['Anuj', 'Arpitha'],
    outcome: 'MapLibre + OpenStreetMap tiles; no API key required',
    dramatised: true,
    conversation: [
      { speaker: 'Arpitha', text: 'The tracking map needs tiles. Google Maps needs a billing-enabled API key. The key will be in the Vercel environment. What happens if someone clones the repo?' },
      { speaker: 'Anuj', text: 'They get an empty map or our key gets abused. Neither is good.' },
      { speaker: 'Arpitha', text: 'MapLibre is open source and can use OpenStreetMap tiles directly. No key.' },
      { speaker: 'Anuj', text: 'The API surface is similar to Mapbox. We already have MapLibre in the dependencies list from the initial setup. That\'s the call.' },
    ],
  },
  {
    id: 'D-06',
    title: 'Branch strategy: main/staging/develop/feature/*',
    participants: ['Anuj', 'Chetana', 'Arpitha', 'Bhavana'],
    outcome: 'Four-tier branch model; each teammate works on feature branches and opens PRs',
    dramatised: true,
    conversation: [
      { speaker: 'Anuj', text: 'We need to structure this so the contribution history is legible to the judges. Each checkpoint delivered as a merge to main.' },
      { speaker: 'Chetana', text: 'And each team member\'s work visible as separate PRs.' },
      { speaker: 'Bhavana', text: 'So feature branches, pull requests, and main stays clean.' },
      { speaker: 'Arpitha', text: 'Three tiers: feature branches merge to develop, develop to staging for testing, staging to main for release. That matches how production teams work.' },
      { speaker: 'Anuj', text: 'Agreed. That\'s the model. Main is always deployable.' },
    ],
  },
];

export default function DecisionsPage() {
  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '860px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#3F5A40', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.5rem' }}>
          Engineering Record
        </p>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.5rem' }}>
          Technical Decisions
        </h1>
        <p style={{ color: '#5A6E5A', margin: '0 0 0.5rem', fontSize: '0.875rem' }}>
          Six decisions that shaped the architecture. Conversations are <strong>dramatised reconstructions</strong> of the reasoning behind each choice — not verbatim transcripts.
        </p>
        <div style={{ background: '#FFF8E6', border: '1px solid #E8D4A0', borderRadius: '6px', padding: '0.6rem 0.9rem', display: 'inline-block' }}>
          <p style={{ fontSize: '0.8rem', color: '#8A6A20', margin: 0 }}>
            All conversations below are labelled dramatised reconstructions. They illustrate the technical trade-offs considered, not actual quoted speech.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {DECISIONS.map(decision => (
          <div key={decision.id} style={{ background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #ECEAE0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.6875rem', background: '#E8F0E8', color: '#3F5A40', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 700, fontFamily: 'monospace' }}>
                    {decision.id}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#8A9A8A' }}>{decision.participants.join(', ')}</span>
                </div>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1A2B1A', margin: 0 }}>{decision.title}</h2>
              </div>
            </div>

            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #ECEAE0', background: '#F8F8F4' }}>
              <span style={{ fontSize: '0.6875rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6A7E6A', fontWeight: 600 }}>Outcome: </span>
              <span style={{ fontSize: '0.8375rem', color: '#1A2B1A' }}>{decision.outcome}</span>
            </div>

            <div style={{ padding: '1.25rem 1.5rem' }}>
              <div style={{ fontSize: '0.6875rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8A9A8A', fontWeight: 600, marginBottom: '1rem' }}>
                Dramatised Reconstruction
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {decision.conversation.map((line, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem' }}>
                    <span style={{
                      fontSize: '0.75rem', fontWeight: 700, color: '#3F5A40',
                      minWidth: '60px', paddingTop: '0.1rem', textAlign: 'right', flexShrink: 0,
                    }}>
                      {line.speaker}
                    </span>
                    <span style={{ fontSize: '0.875rem', color: '#3A4E3A', lineHeight: 1.5 }}>
                      {line.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
