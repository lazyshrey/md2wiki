'use client';

import React from 'react';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 flex-1 flex flex-col justify-center">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-stone-500 hover:text-emerald-600 font-semibold mb-8 text-sm transition-colors group"
      >
        <IconArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Editor</span>
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-stone-900 mb-6">
        About md2wiki
      </h1>

      <div className="text-stone-600 text-sm leading-relaxed space-y-4">
        <p>
          <strong>md2wiki</strong> is an open-source, web-based tool designed for Wikipedia editors and contributors. It simplifies the process of converting content written in standard Markdown (like offline drafts, documentation, or repository readmes) into MediaWiki's native Wikitext markup.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">Key Integrations</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Real-Time Compile:</strong> Instant, client-side translation of Markdown headers, text styling, tables, code blocks, lists, and links without network lag.
          </li>
          <li>
            <strong>Smart Heading Shift:</strong> Wikipedia articles do not use H1 elements in their content because the page title acts as the H1. By default, md2wiki shifts heading levels down by one (e.g., Markdown <code>#</code> becomes <code>== H2 ==</code>) to conform to Wikipedia style guidelines.
          </li>
          <li>
            <strong>SUL Sandbox Publishing:</strong> Authenticate securely with your Wikipedia single user login (SUL) via OAuth 2.0 to write the wikitext directly to your user sandbox page (<code>User:&lt;Username&gt;/sandbox</code>) with a single click.
          </li>
        </ul>

        <h2 className="text-lg font-bold text-stone-800 pt-4">Hosting & Privacy</h2>
        <p>
          This service is hosted on the Wikimedia Toolforge infrastructure (<code>toolforge.org</code>) and is managed by the Wikimedia community. The tool is completely stateless and does not record or store your Wikipedia password, credentials, or personal draft data. Your access token is stored securely in an encrypted browser cookie and is used solely to authenticate your edits to your sandbox page.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">Links & Credits</h2>
        <p>
          Developed by <a href="https://meta.wikimedia.org/wiki/User:LazyShrey" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-semibold">LazyShrey</a>.
        </p>
        <div className="flex gap-4 pt-2 text-sm">
          <a
            href="https://github.com/lazyshrey/md2wiki"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-500 hover:text-emerald-600 font-medium transition-colors hover:underline"
          >
            GitHub Repository
          </a>
          <span className="text-stone-300">|</span>
          <a
            href="https://md2wiki.toolforge.org"
            className="text-stone-500 hover:text-emerald-600 font-medium transition-colors hover:underline"
          >
            md2wiki Tool Page
          </a>
        </div>
      </div>
    </div>
  );
}
