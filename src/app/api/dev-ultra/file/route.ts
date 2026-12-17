import { NextRequest, NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export const dynamic = 'force-dynamic';

function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    ts: 'typescript',
    tsx: 'tsx',
    js: 'javascript',
    jsx: 'jsx',
    mjs: 'javascript',
    json: 'json',
    md: 'markdown',
    css: 'css',
    html: 'html',
    sql: 'sql',
    txt: 'text',
    svg: 'html',
  };
  return map[ext] ?? 'text';
}

function isAllowedPath(filePath: string): boolean {
  if (!filePath || filePath.includes('..') || filePath.startsWith('/')) return false;
  if (filePath.startsWith('src/') || filePath.startsWith('public/')) return true;
  if (!filePath.includes('/')) {
    const ext = filePath.split('.').pop()?.toLowerCase() ?? '';
    return ['md', 'json', 'ts', 'tsx'].includes(ext);
  }
  return false;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filePath = searchParams.get('path') ?? '';

  if (!isAllowedPath(filePath)) {
    return NextResponse.json({ error: 'Path not allowed' }, { status: 403 });
  }

  try {
    const fullPath = join(process.cwd(), filePath);
    const content = readFileSync(fullPath, 'utf-8');
    return NextResponse.json({ content, language: detectLanguage(filePath) });
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
