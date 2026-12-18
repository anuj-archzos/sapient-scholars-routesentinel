export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import events from '@/data/team-events.json';

export interface CommitEntry {
  sha: string;
  message: string;
  date: string;
  author: string;
}

const LOGIN_TO_NAME: Record<string, string> = {
  anuj: 'Anuj Dwivedi',
  arpitha: 'Arpitha V',
  chetana: 'Chetana Umashankar',
  bhavana: 'Bhavana Srinivas',
};

export async function GET() {
  const commits: CommitEntry[] = (events as Array<{ id: string; timestamp: string; contributor: string; commitSha?: string; title: string }>)
    .filter(e => e.commitSha && e.commitSha !== '#')
    .map(e => ({
      sha: e.commitSha ?? e.id,
      message: e.title,
      date: e.timestamp,
      author: LOGIN_TO_NAME[e.contributor] ?? e.contributor,
    }))
    .reverse()
    .slice(0, 40);

  return NextResponse.json({ commits });
}
