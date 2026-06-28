'use client';

import React from 'react';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';

export default function PrivacyPage() {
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
        Privacy Policy
      </h1>

      <div className="text-stone-600 text-sm leading-relaxed space-y-4">
        <p className="text-xs text-stone-400">Last updated: June 28, 2026</p>

        <p>
          We respect your privacy. This privacy policy explains what data <strong>md2wiki</strong> processes when you use the tool.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">1. Data Collection & Storage</h2>
        <p>
          md2wiki is a <strong>completely stateless</strong> tool. We do not operate a database, and we do not store, log, or track the Markdown or Wikitext content you convert. All conversion is processed in real-time in your local web browser.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">2. OAuth Credentials and Sessions</h2>
        <p>
          When logging in via SUL OAuth, your Wikipedia account username and temporary access token are returned to our Toolforge server. 
          This information is encrypted and stored solely in a local browser session cookie (named <code>md2wiki-session</code>). We do not record or retain your token or user info on our servers. The session cookie is used strictly to edit your Sandbox page when you trigger the "Publish to Sandbox" action.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">3. External API Requests</h2>
        <p>
          If you use the "Import README" feature, the tool sends the URL to our backend fetch proxy. The proxy downloads the raw text from GitHub or GitLab to bypass browser CORS policies and returns the raw markdown text directly to your editor. We do not store or inspect these repository contents.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">4. Third-Party Services</h2>
        <p>
          This tool communicates directly with Wikimedia APIs (e.g., Meta-Wiki and your chosen target Wikipedia language API). It does not use any third-party analytics trackers, advertisement networks, or data aggregators.
        </p>
      </div>
    </div>
  );
}
