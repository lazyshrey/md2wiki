'use client';

import React from 'react';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';

export default function TermsPage() {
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
        Terms of Service
      </h1>

      <div className="text-stone-600 text-sm leading-relaxed space-y-4">
        <p className="text-xs text-stone-400">Last updated: June 28, 2026</p>

        <p>
          By using the <strong>md2wiki</strong> tool hosted on Wikimedia Toolforge, you agree to these Terms of Service.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">1. Use of the Service</h2>
        <p>
          md2wiki provides a utility to convert Markdown text to MediaWiki Wikitext and publish it to your Wikipedia sandbox. You are solely responsible for the content you convert and publish using this tool. Your contributions must comply with the guidelines, terms of use, and community policies of the respective Wikimedia projects (e.g., Wikipedia, Meta-Wiki).
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">2. SUL Authentication & Permissions</h2>
        <p>
          If you use the "Publish to Sandbox" feature, you authorize the tool to request a secure OAuth token to edit your personal user sandbox page. This tool will never attempt to edit pages outside your sandbox namespace, nor will it attempt to perform administrative actions.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">3. Hosting and Availability</h2>
        <p>
          This service is hosted on Wikimedia Toolforge servers, which are maintained by volunteers and the Wikimedia Foundation. The tool is provided on an "as-is" and "as-available" basis without any warranty of any kind.
        </p>

        <h2 className="text-lg font-bold text-stone-800 pt-4">4. Open Source</h2>
        <p>
          The source code for md2wiki is open source under the MIT License. You are welcome to inspect, modify, or run the code on your own machine.
        </p>
      </div>
    </div>
  );
}
