import WarRoomClient from './WarRoomClient';

export const metadata = {
  title: 'War Room — SAPIENT SCHOLARS · THE SCHRUTE LOGISTICS',
  description: 'Live animated simulation of the Sapient Scholars engineering timeline — four contributors, one logistics platform.',
};

export const revalidate = 300;

async function getEvents() {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000';
    const res = await fetch(`${base}/api/team/events`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error('API failed');
    return res.json();
  } catch {
    return { events: [], dataSource: 'fallback_snapshot', fetchedAt: new Date().toISOString(), totalEvents: 0 };
  }
}

export default async function TeamPage() {
  const data = await getEvents();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #F0F5F0 0%, #FAFAF8 100%)',
      padding: '2rem 1.5rem 4rem',
    }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <WarRoomClient
          initialEvents={data.events}
          dataSource={data.dataSource}
          fetchedAt={data.fetchedAt}
        />
      </div>
    </div>
  );
}
