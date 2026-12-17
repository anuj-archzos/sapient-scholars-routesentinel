import WarRoomClient from './WarRoomClient';
import events from '@/data/team-events.json';

export const metadata = {
  title: 'War Room — SAPIENT SCHOLARS · THE SCHRUTE LOGISTICS',
  description: 'Live animated simulation of the Sapient Scholars engineering timeline — four contributors, one logistics platform.',
};

export default function TeamPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #F0F5F0 0%, #FAFAF8 100%)',
      padding: '2rem 1.5rem 4rem',
    }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <WarRoomClient
          initialEvents={events as any}
          dataSource="snapshot"
          fetchedAt={new Date().toISOString()}
        />
      </div>
    </div>
  );
}
