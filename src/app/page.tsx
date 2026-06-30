'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { markdownToWikitext } from '@/core/parser';
import {
  IconBrandGithub,
  IconCopy,
  IconTrash,
  IconLoader2,
  IconUser,
  IconLogout,
  IconCheck,
  IconExternalLink,
  IconAlertTriangle,
  IconFileText,
  IconRefresh
} from '@tabler/icons-react';

const COMMON_WIKIS = [
  { domain: 'en.wikipedia.org', label: 'English Wikipedia (en)' },
  { domain: 'meta.wikimedia.org', label: 'Meta-Wiki (meta)' },
  { domain: 'simple.wikipedia.org', label: 'Simple English Wikipedia (simple)' },
  { domain: 'fr.wikipedia.org', label: 'French Wikipedia (fr)' },
  { domain: 'de.wikipedia.org', label: 'German Wikipedia (de)' },
  { domain: 'es.wikipedia.org', label: 'Spanish Wikipedia (es)' },
  { domain: 'it.wikipedia.org', label: 'Italian Wikipedia (it)' },
  { domain: 'ja.wikipedia.org', label: 'Japanese Wikipedia (ja)' }
];

export default function EditorPage() {
  // Parser Settings
  const [markdown, setMarkdown] = useState<string>('');
  const [wikitext, setWikitext] = useState<string>('');
  const [shiftHeadings, setShiftHeadings] = useState<boolean>(true);
  const [wikiLinks, setWikiLinks] = useState<boolean>(true);

  // Repository Fetcher State
  const [repoUrl, setRepoUrl] = useState<string>('');
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // SUL Auth State
  const [user, setUser] = useState<{ username: string; editcount: number; isMock: boolean } | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [targetWiki, setTargetWiki] = useState<string>('en.wikipedia.org');

  // Publishing State
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishResult, setPublishResult] = useState<{ success: boolean; pageUrl?: string; error?: string } | null>(null);

  // Toast / Copy notification
  const [copied, setCopied] = useState<boolean>(false);

  // Active Tab for mobile viewports
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

  // Slidable Divider Panel Resizing
  const [leftWidth, setLeftWidth] = useState<number>(50);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);

  useEffect(() => {
    setIsDesktop(window.innerWidth >= 768);
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const mainElement = document.getElementById('workspace-main');
      if (!mainElement) return;
      const rect = mainElement.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const percentage = (relativeX / rect.width) * 100;
      const constrained = Math.max(20, Math.min(80, percentage));
      setLeftWidth(constrained);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Real-time conversion
  useEffect(() => {
    try {
      const converted = markdownToWikitext(markdown, { shiftHeadings, wikiLinks });
      setWikitext(converted);
    } catch (err) {
      console.error(err);
    }
  }, [markdown, shiftHeadings, wikiLinks]);

  // Load draft on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('md2wiki-draft');
    if (savedDraft) {
      setMarkdown(savedDraft);
    }
  }, []);

  // Save draft to localStorage
  useEffect(() => {
    if (markdown) {
      localStorage.setItem('md2wiki-draft', markdown);
    } else {
      localStorage.removeItem('md2wiki-draft');
    }
  }, [markdown]);

  // Fetch SUL user status on mount
  useEffect(() => {
    async function checkUser() {
      try {
        const res = await fetch('/api/auth/user');
        const data = await res.json();
        if (data.loggedIn && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to check user status', err);
      } finally {
        setAuthLoading(false);
      }
    }
    checkUser();
  }, []);

  // Actions
  const handleCopy = async () => {
    if (!wikitext) return;
    try {
      await navigator.clipboard.writeText(wikitext);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleClear = () => {
    setMarkdown('');
    setWikitext('');
    setPublishResult(null);
    localStorage.removeItem('md2wiki-draft');
  };

  const handleLoadExample = () => {
    const exampleMarkdown = `# md2wiki Guide

Welcome to **md2wiki**! This is a simple editor translating Markdown into MediaWiki Wikitext.

## Formatting Features
You can format text using standard Markdown:
* Bold: **strongly styled text**
* Italic: *emphasized text*
* Del: ~~deleted text~~
* Code: \`const tool = "md2wiki"\`

## Nested Lists
1. Support ordered list nesting
   1. Deep nesting 1
   2. Deep nesting 2
2. Multi-level lists are converted correctly!

## Tables
| Feature | Supported | Priority |
| :--- | :---: | ---: |
| Markdown Tables | Yes | High |
| Code block tags | Yes | Medium |

## Reference Links
Read about [Wikipedia](https://en.wikipedia.org/wiki/Wikipedia) or create an [external link](https://toolforge.org).

\`\`\`javascript
// Code blocks compile into MediaWiki syntaxhighlight tags
function translate() {
  return "MediaWiki Output";
}
\`\`\`
`;
    setMarkdown(exampleMarkdown);
    setPublishResult(null);
  };

  // Fetch README from Repo
  const handleFetchReadme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;

    setIsFetching(true);
    setFetchError(null);
    setPublishResult(null);

    try {
      const res = await fetch(`/api/fetch-readme?url=${encodeURIComponent(repoUrl)}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to fetch repository README');
      }

      setMarkdown(data.markdown);
      setRepoUrl('');
    } catch (err: any) {
      setFetchError(err.message || 'Error occurred while loading readme');
    } finally {
      setIsFetching(false);
    }
  };

  // Publish to SUL Sandbox
  const handlePublish = async () => {
    if (!wikitext) return;
    if (!user) {
      window.location.href = '/api/auth/login';
      return;
    }

    setIsPublishing(true);
    setPublishResult(null);

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          wikitext,
          wikiDomain: targetWiki
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Sandbox publication failed');
      }

      setPublishResult({
        success: true,
        pageUrl: data.pageUrl
      });
    } catch (err: any) {
      setPublishResult({
        success: false,
        error: err.message || 'Failed to publish to sandbox'
      });
    } finally {
      setIsPublishing(false);
    }
  };

  // SUL Logout
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setUser(null);
        setPublishResult(null);
      }
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const getStats = (text: string) => {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { chars, words };
  };

  const mdStats = getStats(markdown);
  const wikiStats = getStats(wikitext);

  return (
    <div className={`flex flex-col h-full overflow-hidden bg-stone-100 text-stone-900 ${isResizing ? 'select-none cursor-col-resize' : ''}`}>
      {/* Top Header */}
      <header className="min-h-16 md:h-16 border-b border-stone-200 bg-white px-4 md:px-6 py-3 md:py-0 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 z-10 shrink-0 shadow-sm">
        <Link href="/" className="flex items-center select-none">
          <span className="font-bold text-lg tracking-tight text-stone-900">
            md<span className="text-emerald-600">2</span>wiki
          </span>
        </Link>

        {/* Target Wiki Selector + SUL login */}
        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 font-semibold hidden xs:inline">Target Wiki:</span>
            <select
              value={targetWiki}
              onChange={(e) => setTargetWiki(e.target.value)}
              className="bg-stone-50 border border-stone-200 text-xs text-stone-700 rounded px-2 py-1.5 focus:outline-none focus:border-emerald-600 cursor-pointer font-medium"
            >
              {COMMON_WIKIS.map((wiki) => (
                <option key={wiki.domain} value={wiki.domain}>
                  {wiki.label}
                </option>
              ))}
            </select>
          </div>

          <div className="h-4 w-px bg-stone-200 hidden sm:block" />

          {/* User SUL Authenticator */}
          <div className="flex items-center">
            {authLoading ? (
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <IconLoader2 className="animate-spin h-3.5 w-3.5 text-stone-500" />
                <span>Verifying...</span>
              </div>
            ) : user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-stone-50 border border-stone-200 pl-2 pr-3 py-1 rounded text-xs max-w-[150px] sm:max-w-none">
                  <IconUser className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="text-stone-700 font-semibold truncate">{user.username}</span>
                  {user.isMock && (
                    <span className="text-[9px] font-mono bg-stone-200 text-stone-500 px-1 py-0.2 rounded font-bold shrink-0">
                      Mock
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-1.5 rounded text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                >
                  <IconLogout className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <a
                href="/api/auth/login"
                className="inline-flex items-center gap-2 bg-stone-900 text-white hover:bg-stone-800 text-xs font-semibold px-3.5 py-1.5 rounded shadow-sm transition-all duration-200 whitespace-nowrap"
              >
                Sign In with Wikimedia
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="md:hidden flex border-b border-stone-200 bg-white shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('editor')}
          className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-all ${
            activeTab === 'editor'
              ? 'border-emerald-600 text-emerald-600 bg-stone-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-700 bg-white'
          }`}
        >
          Markdown Editor
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-all ${
            activeTab === 'preview'
              ? 'border-emerald-600 text-emerald-600 bg-stone-50/50'
              : 'border-transparent text-stone-500 hover:text-stone-700 bg-white'
          }`}
        >
          Wikitext Output
        </button>
      </div>

      {/* Split Workspace */}
      <main id="workspace-main" className="flex-1 flex flex-col md:flex-row overflow-hidden bg-stone-50">
        {/* Left Section - Markdown Source */}
        <section
          style={isDesktop ? { width: `${leftWidth}%` } : undefined}
          className={`flex-col border-r border-stone-200 h-full overflow-hidden shrink-0 grow-0 ${activeTab === 'editor' ? 'flex w-full' : 'hidden md:flex'}`}
        >
          {/* Toolbar */}
          <div className="h-12 border-b border-stone-200 bg-stone-100/50 px-4 flex items-center justify-between shrink-0">
            <span className="text-xs uppercase font-mono tracking-wider text-stone-500 font-bold">
              Markdown Editor
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadExample}
                className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 hover:border-stone-300 px-3 py-1.5 rounded shadow-sm transition-colors cursor-pointer"
              >
                Load Example
              </button>
              <button
                onClick={handleClear}
                disabled={!markdown}
                className="text-[11px] font-semibold text-stone-500 hover:text-rose-600 bg-white border border-stone-200 hover:border-stone-300 disabled:opacity-40 disabled:hover:text-stone-500 disabled:hover:border-stone-200 px-3 py-1.5 rounded shadow-sm transition-colors flex items-center gap-1 cursor-pointer"
              >
                <IconTrash className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Repository Importer Form */}
          <div className="bg-stone-100/20 border-b border-stone-200 p-3 shrink-0">
            <form onSubmit={handleFetchReadme} className="flex gap-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-stone-400">
                  <IconBrandGithub className="h-4 w-4" />
                </div>
                <input
                  type="url"
                  placeholder="Paste GitHub / GitLab Repository or README URL..."
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded pl-9 pr-3 py-1.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-emerald-600 transition-colors shadow-inner"
                />
              </div>
              <button
                type="submit"
                disabled={isFetching || !repoUrl}
                className="bg-white border border-stone-200 hover:border-stone-300 disabled:opacity-50 text-stone-700 hover:bg-stone-50 text-xs font-semibold px-3 py-1.5 rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isFetching ? (
                  <IconLoader2 className="animate-spin h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <IconRefresh className="h-3.5 w-3.5 text-stone-600" />
                )}
                <span>Import</span>
              </button>
            </form>

            {fetchError && (
              <div className="mt-2 flex items-start gap-2 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded px-3 py-2">
                <IconAlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{fetchError}</span>
              </div>
            )}
          </div>

          {/* Text Editor Input (Stretching) */}
          <div className="flex-1 relative bg-white">
            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Paste or write your Markdown content here..."
              className="absolute inset-0 w-full h-full p-6 text-stone-800 font-mono text-sm leading-relaxed placeholder-stone-300 border-none resize-none focus:outline-none overflow-y-auto"
            />
          </div>

          {/* Status Bar */}
          <div className="h-8 border-t border-stone-200 bg-stone-100/50 px-4 flex items-center justify-between text-[10px] font-mono text-stone-500 shrink-0">
            <span>Markdown UTF-8</span>
            <div className="flex gap-4">
              <span>{mdStats.words} words</span>
              <span>{mdStats.chars} chars</span>
            </div>
          </div>
        </section>

        {/* Slidable Divider (Desktop Only) */}
        <div
          onMouseDown={handleMouseDown}
          className={`hidden md:flex w-1 hover:w-1.5 bg-stone-200 hover:bg-emerald-500 cursor-col-resize transition-all duration-150 relative items-center justify-center select-none shrink-0 ${
            isResizing ? 'bg-emerald-500 w-1.5' : ''
          }`}
          title="Drag to resize panels"
        >
          {/* Grip indicator */}
          <div className="absolute flex gap-0.5 pointer-events-none">
            <div className={`w-[1px] h-4 bg-stone-400 ${isResizing ? 'bg-white' : ''}`} />
            <div className={`w-[1px] h-4 bg-stone-400 ${isResizing ? 'bg-white' : ''}`} />
          </div>
        </div>

        {/* Right Section - Wikitext Output */}
        <section
          style={isDesktop ? { width: `${100 - leftWidth}%` } : undefined}
          className={`flex-col h-full overflow-hidden shrink-0 grow-0 ${activeTab === 'preview' ? 'flex w-full' : 'hidden md:flex'}`}
        >
          {/* Toolbar */}
          <div className="h-12 border-b border-stone-200 bg-stone-100/50 px-4 flex items-center justify-between shrink-0">
            <span className="text-xs uppercase font-mono tracking-wider text-stone-500 font-bold">
              Wikitext Output
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!wikitext}
                className="text-[11px] font-semibold bg-white border border-stone-200 hover:border-stone-300 text-stone-700 disabled:opacity-40 px-3 py-1.5 rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <IconCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <IconCopy className="h-3.5 w-3.5 text-stone-600" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={handlePublish}
                disabled={isPublishing || !wikitext}
                className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-emerald-800/10 disabled:border disabled:border-emerald-800/20 disabled:text-emerald-700/40 text-[11px] font-bold px-3 py-1.5 rounded shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {isPublishing ? (
                  <IconLoader2 className="animate-spin h-3.5 w-3.5" />
                ) : (
                  <IconFileText className="h-3.5 w-3.5" />
                )}
                <span>Publish to Sandbox</span>
              </button>
            </div>
          </div>

          {/* Options Panel */}
          <div className="bg-stone-100/20 border-b border-stone-200 p-3 shrink-0 flex flex-col sm:flex-row gap-3 sm:gap-6">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={shiftHeadings}
                onChange={(e) => setShiftHeadings(e.target.checked)}
                className="accent-emerald-600 cursor-pointer h-4 w-4 bg-white border-stone-300 rounded focus:ring-0 focus:ring-offset-0"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-stone-700">Smart Heading Shift</span>
                <span className="text-[10px] text-stone-400">Shift Markdown # to Wiki == (avoid H1 double title)</span>
              </div>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={wikiLinks}
                onChange={(e) => setWikiLinks(e.target.checked)}
                className="accent-emerald-600 cursor-pointer h-4 w-4 bg-white border-stone-300 rounded focus:ring-0 focus:ring-offset-0"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-stone-700">Translate Wiki URLs</span>
                <span className="text-[10px] text-stone-400">Auto-convert Wikipedia URLs to internal [[wikilinks]]</span>
              </div>
            </label>
          </div>

          {/* Success / Error Alerts */}
          {publishResult && (
            <div className="px-4 pt-3 shrink-0">
              {publishResult.success ? (
                <div className="flex items-start justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded px-4 py-3 shadow-sm">
                  <div className="flex items-start gap-2">
                    <IconCheck className="h-4.5 w-4.5 mt-0.5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold">Successfully published!</p>
                      <p className="text-[11px] text-emerald-700/80 mt-0.5">
                        Your sandbox page on {targetWiki} has been updated with the converted Wikitext.
                      </p>
                    </div>
                  </div>
                  {publishResult.pageUrl && (
                    <a
                      href={publishResult.pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded transition-colors shrink-0 ml-4 shadow-sm"
                    >
                      <span>View Sandbox</span>
                      <IconExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded px-4 py-3 shadow-sm">
                  <IconAlertTriangle className="h-4.5 w-4.5 mt-0.5 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-bold">Publication failed</p>
                    <p className="text-[11px] text-rose-700/80 mt-0.5">{publishResult.error}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Read Only Wikitext Editor (Stretching) */}
          <div className="flex-1 relative bg-stone-50/50">
            <textarea
              readOnly
              value={wikitext}
              placeholder="Wikitext markup will appear here in real-time as you type..."
              className="absolute inset-0 w-full h-full p-6 text-emerald-800 font-mono text-sm leading-relaxed placeholder-stone-300 border-none resize-none focus:outline-none overflow-y-auto select-text"
            />
          </div>

          {/* Status Bar */}
          <div className="h-8 border-t border-stone-200 bg-stone-100/50 px-4 flex items-center justify-between text-[10px] font-mono text-stone-500 shrink-0">
            <span>MediaWiki Markup</span>
            <div className="flex gap-4">
              <span>{wikiStats.words} words</span>
              <span>{wikiStats.chars} chars</span>
            </div>
          </div>
        </section>
      </main>

      {/* Branded Footer with Legal Pages */}
      <footer className="min-h-10 md:h-10 border-t border-stone-200 bg-white px-4 md:px-6 py-2.5 md:py-0 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0 text-[10px] sm:text-xs text-stone-500 shrink-0 select-none shadow-sm z-10">
        <span>© 2026 md2wiki contributors · Hosted on Wikimedia Toolforge</span>
        <div className="flex gap-4">
          <a href="/about" className="hover:text-emerald-600 transition-colors font-medium">About</a>
          <a href="/terms" className="hover:text-emerald-600 transition-colors font-medium">Terms of Service</a>
          <a href="/privacy" className="hover:text-emerald-600 transition-colors font-medium">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}
