import WarRoomClient from './WarRoomClient';

export const metadata = {
  title: 'War Room — SAPIENT SCHOLARS · THE SCHRUTE LOGISTICS',
  description: 'Four engineers around the conference table — SAPIENT SCHOLARS building the Quillmont Paper Co. logistics platform.',
};

export default function TeamPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #F0F5F0 0%, #FAFAF8 100%)',
    }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <WarRoomClient />
      </div>
    </div>
  );
}
