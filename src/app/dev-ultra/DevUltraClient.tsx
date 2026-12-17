'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getFolderMeta } from '@/lib/devlens/folderMeta';
import { getFileInsight, type FileInsight } from '@/lib/devlens/fileInsights';
import styles from './devultra.module.css';

// ── Types ──────────────────────────────────────────────────────────────────

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  children?: FileNode[];
}

interface OpenTab {
  path: string;
  name: string;
}

type ActiveView = 'file' | 'arch';

function cpBadgeClass(cp: FileInsight['checkpoint'], s: typeof styles): string {
  if (cp === 'cp1') return `${s.insightsBadge} ${s.insightsBadgeCp1}`;
  if (cp === 'cp2') return `${s.insightsBadge} ${s.insightsBadgeCp2}`;
  if (cp === 'both') return `${s.insightsBadge} ${s.insightsBadgeBoth}`;
  return `${s.insightsBadge} ${s.insightsBadgeInfra}`;
}

function cpLabel(cp: FileInsight['checkpoint']): string {
  if (cp === 'cp1') return 'CP1';
  if (cp === 'cp2') return 'CP2';
  if (cp === 'both') return 'CP1+2';
  return 'INFRA';
}

function InsightsPanel({ path, styles: s }: { path: string | null; styles: typeof styles }) {
  if (!path || path === '__arch__') {
    return (
      <div className={s.insightsPanel}>
        <div className={s.insightsPanelHeader}>Insights</div>
        <div className={s.insightsEmpty}>
          <div style={{ fontSize: '1.5rem', opacity: 0.3 }}>𝑖</div>
          <div>Open a file to see insights</div>
        </div>
      </div>
    );
  }

  const insight = getFileInsight(path);

  if (!insight) {
    return (
      <div className={s.insightsPanel}>
        <div className={s.insightsPanelHeader}>Insights</div>
        <div className={s.insightsEmpty}>
          <div style={{ fontSize: '1.5rem', opacity: 0.3 }}>·</div>
          <div>No metadata for this file yet</div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.insightsPanel}>
      <div className={s.insightsPanelHeader}>
        <span>File Insights</span>
        <span className={cpBadgeClass(insight.checkpoint, s)}>{cpLabel(insight.checkpoint)}</span>
      </div>
      <div className={s.insightsBody}>

        <div className={s.insightsSection}>
          <div className={s.insightsSectionLabel}>Purpose</div>
          <div className={s.insightsPurpose}>{insight.purpose}</div>
        </div>

        <hr className={s.insightsDivider} />

        <div className={s.insightsSection}>
          <div className={s.insightsSectionLabel}>Tech / Patterns</div>
          <div>
            {insight.tech.map(t => (
              <span key={t} className={s.insightsPill}>{t}</span>
            ))}
          </div>
        </div>

        {insight.apis && insight.apis.length > 0 && (
          <>
            <hr className={s.insightsDivider} />
            <div className={s.insightsSection}>
              <div className={s.insightsSectionLabel}>API Endpoints</div>
              <div>
                {insight.apis.map(a => (
                  <span key={a} className={s.insightsApiPill}>{a}</span>
                ))}
              </div>
            </div>
          </>
        )}

        {insight.decisions && insight.decisions.length > 0 && (
          <>
            <hr className={s.insightsDivider} />
            <div className={s.insightsSection}>
              <div className={s.insightsSectionLabel}>Design Decisions</div>
              {insight.decisions.map((d, i) => (
                <div key={i} className={s.insightsDecision}>{d}</div>
              ))}
            </div>
          </>
        )}

        <hr className={s.insightsDivider} />

        <div className={s.insightsSection}>
          <div className={s.insightsSectionLabel}>Contributor</div>
          <div className={s.insightsContributor}>{insight.contributor}</div>
        </div>

        {insight.lines && (
          <div className={s.insightsSection}>
            <div className={s.insightsSectionLabel}>~Lines</div>
            <div style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: '#858585' }}>{insight.lines}</div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Syntax Highlighter ────────────────────────────────────────────────────

const TS_KEYWORDS = new Set([
  'import', 'export', 'default', 'from', 'as', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
  'class', 'extends', 'implements', 'interface', 'type', 'enum', 'namespace',
  'new', 'delete', 'typeof', 'instanceof', 'in', 'of', 'void', 'null', 'undefined',
  'true', 'false', 'this', 'super', 'static', 'readonly', 'private', 'protected',
  'public', 'abstract', 'async', 'await', 'try', 'catch', 'finally', 'throw',
  'keyof', 'infer', 'never', 'unknown', 'any', 'throws', 'declare', 'module',
  'require', 'with',
]);

const JS_BUILTINS = new Set([
  'console', 'Math', 'JSON', 'Object', 'Array', 'String', 'Number', 'Boolean',
  'Promise', 'Map', 'Set', 'Date', 'RegExp', 'Error', 'setTimeout', 'setInterval',
  'clearTimeout', 'clearInterval', 'fetch', 'parseInt', 'parseFloat', 'isNaN',
  'process', 'Buffer', 'URL', 'URLSearchParams', 'Response', 'Request', 'Headers',
  'NextResponse', 'NextRequest',
]);

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

type TokType = 'keyword' | 'string' | 'comment' | 'number' | 'type' | 'builtin' | 'jsx-tag' | 'plain';

function tokenizeCode(code: string): Array<[TokType, string]> {
  const tokens: Array<[TokType, string]> = [];
  let i = 0;

  while (i < code.length) {
    // Single-line comment
    if (code[i] === '/' && code[i + 1] === '/') {
      const end = code.indexOf('\n', i);
      const text = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push(['comment', text]);
      i = end === -1 ? code.length : end;
      continue;
    }

    // Multi-line comment
    if (code[i] === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      const text = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      tokens.push(['comment', text]);
      i = end === -1 ? code.length : end + 2;
      continue;
    }

    // Template literal
    if (code[i] === '`') {
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === '`') { j++; break; }
        if (code[j] === '$' && code[j + 1] === '{') {
          let depth = 1;
          j += 2;
          while (j < code.length && depth > 0) {
            if (code[j] === '{') depth++;
            else if (code[j] === '}') depth--;
            j++;
          }
          continue;
        }
        j++;
      }
      tokens.push(['string', code.slice(i, j)]);
      i = j;
      continue;
    }

    // Single / double quoted strings
    if (code[i] === '"' || code[i] === "'") {
      const q = code[i];
      let j = i + 1;
      while (j < code.length && code[j] !== '\n') {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === q) { j++; break; }
        j++;
      }
      tokens.push(['string', code.slice(i, j)]);
      i = j;
      continue;
    }

    // JSX opening/closing tag start  <ComponentName  or </ComponentName
    if (code[i] === '<') {
      const tagMatch = code.slice(i).match(/^<\/?([A-Z][a-zA-Z0-9]*)/);
      if (tagMatch) {
        tokens.push(['jsx-tag', '<']);
        i++;
        tokens.push(['type', tagMatch[1]]);
        i += tagMatch[1].length;
        if (code[i - tagMatch[1].length - 1] === '/') {
          // closing: already pushed /
        }
        continue;
      }
    }

    // Numbers
    if (/[0-9]/.test(code[i]) && (i === 0 || !/[a-zA-Z_$]/.test(code[i - 1]))) {
      let j = i;
      while (j < code.length && /[0-9._xXa-fA-FnN]/.test(code[j])) j++;
      tokens.push(['number', code.slice(i, j)]);
      i = j;
      continue;
    }

    // Identifiers, keywords, types, builtins
    if (/[a-zA-Z_$]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      if (TS_KEYWORDS.has(word)) {
        tokens.push(['keyword', word]);
      } else if (JS_BUILTINS.has(word)) {
        tokens.push(['builtin', word]);
      } else if (/^[A-Z]/.test(word)) {
        tokens.push(['type', word]);
      } else {
        tokens.push(['plain', word]);
      }
      i = j;
      continue;
    }

    tokens.push(['plain', code[i]]);
    i++;
  }

  return tokens;
}

function highlightCode(code: string): string {
  const tokens = tokenizeCode(code);
  return tokens
    .map(([type, text]) => {
      const escaped = escHtml(text);
      if (type === 'plain') return escaped;
      return `<span class="tok-${type}">${escaped}</span>`;
    })
    .join('');
}

function highlightJson(code: string): string {
  return code.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = 'tok-number';
      if (/^"/.test(match)) {
        cls = match.endsWith(':') ? 'tok-attr' : 'tok-string';
      } else if (/true|false/.test(match)) {
        cls = 'tok-keyword';
      } else if (/null/.test(match)) {
        cls = 'tok-keyword';
      }
      return `<span class="${cls}">${escHtml(match)}</span>`;
    }
  );
}

function highlightCss(code: string): string {
  return escHtml(code)
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tok-comment">$1</span>')
    .replace(/([.#]?[a-zA-Z][a-zA-Z0-9-_]*)(\s*{)/g, '<span class="tok-type">$1</span>$2')
    .replace(/(:[a-zA-Z-]+)/g, '<span class="tok-keyword">$1</span>')
    .replace(/(-?\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms)?)/g, '<span class="tok-number">$1</span>')
    .replace(/(#[0-9a-fA-F]{3,8})/g, '<span class="tok-string">$1</span>');
}

function highlight(code: string, language: string): string {
  if (language === 'json') return highlightJson(code);
  if (language === 'css') return highlightCss(code);
  if (language === 'markdown' || language === 'text') return escHtml(code);
  return highlightCode(code);
}

// ── Markdown renderer (for ARCHITECTURE.md) ──────────────────────────────

function renderMarkdown(md: string): string {
  const lines = md.split('\n');
  const out: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let codeLang = '';
  let inTable = false;
  let tableRows: string[] = [];

  function flushTable() {
    if (!tableRows.length) return;
    const headerRow = tableRows[0];
    const cols = headerRow.split('|').filter((_, i, a) => i > 0 && i < a.length - 1);
    let html = '<table><thead><tr>';
    cols.forEach(c => { html += `<th>${c.trim()}</th>`; });
    html += '</tr></thead><tbody>';
    for (let r = 2; r < tableRows.length; r++) {
      const cells = tableRows[r].split('|').filter((_, i, a) => i > 0 && i < a.length - 1);
      html += '<tr>';
      cells.forEach(c => { html += `<td>${escHtml(c.trim())}</td>`; });
      html += '</tr>';
    }
    html += '</tbody></table>';
    out.push(html);
    tableRows = [];
    inTable = false;
  }

  for (const rawLine of lines) {
    const line = rawLine;

    if (inCode) {
      if (line.trimStart().startsWith('```')) {
        if (codeLang === 'mermaid') {
          const encoded = encodeURIComponent(codeLines.join('\n'));
          out.push(`<div class="mermaid-block" data-code="${encoded}"><div class="mermaid-loading">Rendering diagram…</div></div>`);
        } else {
          const escaped = codeLines.map(escHtml).join('\n');
          out.push(`<pre><code class="lang-${escHtml(codeLang)}">${escaped}</code></pre>`);
        }
        codeLines = [];
        codeLang = '';
        inCode = false;
      } else {
        codeLines.push(line);
      }
      continue;
    }

    if (line.trimStart().startsWith('```')) {
      codeLang = line.trim().slice(3).trim();
      inCode = true;
      continue;
    }

    if (line.startsWith('|')) {
      inTable = true;
      tableRows.push(line);
      continue;
    } else if (inTable) {
      flushTable();
    }

    if (line.startsWith('#### ')) {
      out.push(`<h3>${escHtml(line.slice(5))}</h3>`);
    } else if (line.startsWith('### ')) {
      out.push(`<h3>${escHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      out.push(`<h2>${escHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      out.push(`<h1>${escHtml(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      out.push(`<blockquote>${escHtml(line.slice(2))}</blockquote>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      out.push(`<li>${escHtml(line.slice(2))}</li>`);
    } else if (/^\d+\. /.test(line)) {
      out.push(`<li>${escHtml(line.replace(/^\d+\. /, ''))}</li>`);
    } else if (line.trim() === '') {
      out.push('<br/>');
    } else {
      const inlined = escHtml(line)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
      out.push(`<p>${inlined}</p>`);
    }
  }

  if (inTable) flushTable();
  if (inCode && codeLines.length) {
    out.push(`<pre><code>${codeLines.map(escHtml).join('\n')}</code></pre>`);
  }

  return out.join('\n');
}

// ── File icon helper ───────────────────────────────────────────────────────

function fileIcon(name: string): string {
  if (name.endsWith('.tsx') || name.endsWith('.jsx')) return '⚛';
  if (name.endsWith('.ts') || name.endsWith('.js') || name.endsWith('.mjs')) return '📄';
  if (name.endsWith('.json')) return '{}';
  if (name.endsWith('.css')) return '🎨';
  if (name.endsWith('.md')) return '📝';
  if (name.endsWith('.svg')) return '🖼';
  return '·';
}

// ── Tree Node component ────────────────────────────────────────────────────

function TreeNode({
  node,
  depth,
  activeFile,
  onSelect,
}: {
  node: FileNode;
  depth: number;
  activeFile: string;
  onSelect: (path: string, name: string) => void;
}) {
  const [expanded, setExpanded] = useState(depth === 0);
  const meta = node.type === 'dir' ? getFolderMeta(node.path) : null;

  const paddingLeft = `${0.5 + depth * 0.9}rem`;

  if (node.type === 'dir') {
    return (
      <div>
        <button
          className={`${styles.treeItem} ${styles.treeItemDir}`}
          style={{ paddingLeft }}
          onClick={() => setExpanded(e => !e)}
          title={meta?.description}
        >
          <span className={styles.treeIcon}>{expanded ? '▾' : '▸'}</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{node.name}</span>
          {meta && (
            <span className={styles.treeTooltip}>{meta.description}</span>
          )}
        </button>
        {expanded && node.children?.map(child => (
          <TreeNode
            key={child.path}
            node={child}
            depth={depth + 1}
            activeFile={activeFile}
            onSelect={onSelect}
          />
        ))}
      </div>
    );
  }

  return (
    <button
      className={`${styles.treeItem} ${activeFile === node.path ? styles.treeItemActive : ''}`}
      style={{ paddingLeft }}
      onClick={() => onSelect(node.path, node.name)}
    >
      <span className={styles.treeIcon}>{fileIcon(node.name)}</span>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{node.name}</span>
    </button>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export default function DevUltraClient() {
  const [tree, setTree] = useState<FileNode[]>([]);
  const [tabs, setTabs] = useState<OpenTab[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('file');
  const [fileContents, setFileContents] = useState<Map<string, { content: string; language: string }>>(new Map());
  const [archContent, setArchContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [treeLoading, setTreeLoading] = useState(true);
  const archRef = useRef<HTMLDivElement>(null);
  const [statusMsg, setStatusMsg] = useState('Loading workspace...');
  const [showInsights, setShowInsights] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light' | 'quill'>('dark');

  useEffect(() => {
    fetch('/api/dev-ultra/files')
      .then(r => r.json())
      .then((data: { tree: FileNode[] }) => {
        setTree(data.tree);
        setTreeLoading(false);
        setStatusMsg('Workspace ready');
      })
      .catch(() => {
        setTreeLoading(false);
        setStatusMsg('Failed to load file tree');
      });
  }, []);

  // Render Mermaid diagrams after arch content or theme changes
  useEffect(() => {
    if (!archContent || !archRef.current) return;
    const blocks = archRef.current.querySelectorAll<HTMLDivElement>('.mermaid-block');
    if (!blocks.length) return;

    const mermaidTheme = theme === 'light' ? 'default' : theme === 'quill' ? 'forest' : 'dark';
    const themeVars = theme === 'dark' ? {
      primaryColor: '#3F5A40', primaryTextColor: '#d4d4d4', primaryBorderColor: '#4ec9b0',
      lineColor: '#7FC87A', secondaryColor: '#252526', tertiaryColor: '#1e1e1e',
      background: '#1e1e1e', mainBkg: '#252526', nodeBorder: '#4ec9b0',
      clusterBkg: '#2d2d2d', titleColor: '#cccccc', edgeLabelBackground: '#1e1e1e',
    } : theme === 'quill' ? {
      primaryColor: '#3F5A40', primaryTextColor: '#fff', primaryBorderColor: '#5E8A60',
      lineColor: '#5E8A60', secondaryColor: '#E8F0E8', tertiaryColor: '#F0F5F0',
      background: '#F0F5F0', mainBkg: '#FAFAF8', nodeBorder: '#3F5A40',
      clusterBkg: '#E8F0E8', titleColor: '#1A2B1A', edgeLabelBackground: '#E8F0E8',
    } : {};

    import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: mermaidTheme,
        themeVariables: { ...themeVars, fontFamily: 'Helvetica Neue, Helvetica, Arial, sans-serif', fontSize: '13px' },
      });
      let idx = 0;
      blocks.forEach(block => {
        const encoded = block.getAttribute('data-code');
        if (!encoded) return;
        const code = decodeURIComponent(encoded);
        const id = `mermaid-${Date.now()}-${idx++}`;
        mermaid.render(id, code).then(({ svg }) => {
          block.innerHTML = svg;
        }).catch(() => {
          block.innerHTML = `<pre style="color:#ce9178;font-size:0.75rem;white-space:pre-wrap">${escHtml(code)}</pre>`;
        });
      });
    });
  }, [archContent, theme]);

  const openFile = useCallback(async (path: string, name: string) => {
    setActiveView('file');
    setActiveTab(path);

    if (!tabs.find(t => t.path === path)) {
      setTabs(prev => [...prev, { path, name }]);
    }

    if (!fileContents.has(path)) {
      setLoading(true);
      setStatusMsg(`Loading ${name}...`);
      try {
        const res = await fetch(`/api/dev-ultra/file?path=${encodeURIComponent(path)}`);
        const data = (await res.json()) as { content?: string; language?: string; error?: string };
        if (data.content !== undefined) {
          setFileContents(prev => new Map(prev).set(path, {
            content: data.content!,
            language: data.language ?? 'text',
          }));
          setStatusMsg(`${name} — ${data.language}`);
        } else {
          setStatusMsg(`Error: ${data.error ?? 'Unknown error'}`);
        }
      } catch {
        setStatusMsg('Network error loading file');
      } finally {
        setLoading(false);
      }
    } else {
      const info = fileContents.get(path);
      setStatusMsg(`${name} — ${info?.language ?? 'text'}`);
    }
  }, [tabs, fileContents]);

  const openArch = useCallback(async () => {
    setActiveView('arch');
    setActiveTab('__arch__');
    if (!archContent) {
      setLoading(true);
      setStatusMsg('Loading ARCHITECTURE.md...');
      try {
        const res = await fetch('/api/dev-ultra/file?path=ARCHITECTURE.md');
        const data = (await res.json()) as { content?: string; error?: string };
        if (data.content) {
          setArchContent(data.content);
          setStatusMsg('ARCHITECTURE.md');
        }
      } catch {
        setStatusMsg('Could not load ARCHITECTURE.md');
      } finally {
        setLoading(false);
      }
    } else {
      setStatusMsg('ARCHITECTURE.md');
    }
  }, [archContent]);

  const closeTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = tabs.filter(t => t.path !== path);
    setTabs(newTabs);
    if (activeTab === path) {
      if (newTabs.length > 0) {
        const last = newTabs[newTabs.length - 1];
        setActiveTab(last.path);
        setActiveView('file');
        const info = fileContents.get(last.path);
        setStatusMsg(`${last.name} — ${info?.language ?? 'text'}`);
      } else {
        setActiveTab(null);
        setActiveView('file');
        setStatusMsg('Workspace ready');
      }
    }
  };

  const currentFile = activeTab && activeTab !== '__arch__'
    ? fileContents.get(activeTab)
    : null;

  const lineCount = currentFile
    ? currentFile.content.split('\n').length
    : 0;

  return (
    <div className={styles.shell} data-theme={theme}>
      {/* Top bar */}
      <div className={styles.topBar}>
        <div className={styles.topBarTitle}>DEV-ULTRA</div>
        <div className={styles.themePicker}>
          {(['dark', 'light', 'quill'] as const).map(t => (
            <button
              key={t}
              className={`${styles.themeBtn} ${theme === t ? styles.themeBtnActive : ''}`}
              onClick={() => setTheme(t)}
              title={t === 'dark' ? 'Dark (VS Code)' : t === 'light' ? 'Light' : 'Quillmont Green'}
            >
              {t === 'dark' ? '◼' : t === 'light' ? '◻' : '◈'}
            </button>
          ))}
        </div>
        <div className={styles.tabBar}>
          <button
            className={`${styles.tab} ${activeView === 'arch' && activeTab === '__arch__' ? styles.tabActive : ''}`}
            onClick={openArch}
          >
            Architecture
          </button>
          {tabs.map(tab => (
            <button
              key={tab.path}
              className={`${styles.tab} ${activeTab === tab.path && activeView === 'file' ? styles.tabActive : ''}`}
              onClick={() => openFile(tab.path, tab.name)}
            >
              {tab.name}
              <span
                className={styles.tabClose}
                onClick={(e) => closeTab(tab.path, e)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') closeTab(tab.path, e as unknown as React.MouseEvent); }}
              >
                ✕
              </span>
            </button>
          ))}
        </div>
        <button
          className={`${styles.insightsToggle} ${showInsights ? styles.insightsToggleActive : ''}`}
          onClick={() => setShowInsights(v => !v)}
          title="Toggle file insights panel"
        >
          𝑖 Insights
        </button>
      </div>

      {/* Body */}
      <div className={styles.body}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>Explorer — src/</div>
          {treeLoading ? (
            <div style={{ padding: '1rem', color: '#585858', fontSize: '0.75rem' }}>Loading tree...</div>
          ) : (
            tree.map(node => (
              <TreeNode
                key={node.path}
                node={node}
                depth={0}
                activeFile={activeTab ?? ''}
                onSelect={openFile}
              />
            ))
          )}
        </div>

        {/* Main pane */}
        {activeView === 'arch' && activeTab === '__arch__' ? (
          <div className={styles.archPane} ref={archRef}>
            {loading ? (
              <div style={{ color: '#585858', fontStyle: 'italic' }}>Loading ARCHITECTURE.md...</div>
            ) : archContent ? (
              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(archContent) }} />
            ) : (
              <div style={{ color: '#585858' }}>Could not load architecture document.</div>
            )}
          </div>
        ) : (
          <div className={styles.editor}>
            {!currentFile && !loading ? (
              <div className={styles.editorEmpty}>
                <div className={styles.editorEmptyLogo}>{'</>'}</div>
                <div>Select a file to view its source</div>
              </div>
            ) : loading ? (
              <div className={styles.editorEmpty}>
                <span className={styles.spinner} />
                <div style={{ marginTop: '0.5rem' }}>Loading...</div>
              </div>
            ) : currentFile ? (
              <div className={styles.codeWrapper}>
                <div className={styles.lineNumbers}>
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i + 1}>{i + 1}</div>
                  ))}
                </div>
                <pre
                  className={styles.codeContent}
                  dangerouslySetInnerHTML={{
                    __html: highlight(currentFile.content, currentFile.language),
                  }}
                />
              </div>
            ) : null}
          </div>
        )}
        {showInsights && (
          <InsightsPanel path={activeTab} styles={styles} />
        )}
      </div>

      {/* Status bar */}
      <div className={styles.statusBar}>
        {loading && <span className={styles.spinner} />}
        <span>{statusMsg}</span>
        {currentFile && (
          <>
            <span style={{ marginLeft: 'auto' }}>
              {currentFile.language.toUpperCase()}
            </span>
            <span>Ln {lineCount}</span>
          </>
        )}
        <span style={{ marginLeft: currentFile ? undefined : 'auto', opacity: 0.7 }}>
          Sapient Scholars · Team 11 · EXCEPTIONS 2026
        </span>
      </div>
    </div>
  );
}
