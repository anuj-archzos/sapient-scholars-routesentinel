import { NextResponse } from 'next/server';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

export const dynamic = 'force-dynamic';

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  children?: FileNode[];
}

const IGNORE = new Set(['.DS_Store', '__pycache__', '.git', 'node_modules', '.next', '.turbo']);

function buildTree(absPath: string, relPath: string): FileNode[] {
  let entries: string[];
  try {
    entries = readdirSync(absPath);
  } catch {
    return [];
  }

  const nodes: FileNode[] = [];
  for (const entry of entries) {
    if (IGNORE.has(entry) || entry.startsWith('.')) continue;
    const fullEntry = join(absPath, entry);
    const relEntry = `${relPath}/${entry}`;
    let isDir: boolean;
    try {
      isDir = statSync(fullEntry).isDirectory();
    } catch {
      continue;
    }
    if (isDir) {
      nodes.push({
        name: entry,
        path: relEntry,
        type: 'dir',
        children: buildTree(fullEntry, relEntry),
      });
    } else {
      nodes.push({ name: entry, path: relEntry, type: 'file' });
    }
  }

  return nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export async function GET() {
  const projectRoot = process.cwd();
  const srcPath = join(projectRoot, 'src');
  const tree = buildTree(srcPath, 'src');
  return NextResponse.json({ tree });
}
