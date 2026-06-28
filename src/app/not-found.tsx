'use client';

import React from 'react';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-6 py-24 flex-1 flex flex-col items-center justify-center text-center">
      <span className="text-6xl font-bold tracking-tight text-emerald-600 mb-4">
        404
      </span>
      <h1 className="text-2xl font-bold tracking-tight text-stone-900 mb-2">
        Page Not Found
      </h1>
      <p className="text-stone-500 text-sm mb-8 leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 bg-stone-900 text-white hover:bg-stone-800 text-xs font-semibold px-4 py-2 rounded shadow-sm transition-all duration-200"
      >
        <IconArrowLeft className="h-4 w-4" />
        <span>Return to Editor</span>
      </Link>
    </div>
  );
}
