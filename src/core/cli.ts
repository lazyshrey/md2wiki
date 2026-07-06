#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { markdownToWikitext } from './parser.js';

function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: npm run parse -- <path-to-markdown-file>');
    process.exit(1);
  }

  try {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
      console.error(`Error: File not found at ${absolutePath}`);
      process.exit(1);
    }

    const markdown = fs.readFileSync(absolutePath, 'utf8');
    // Enable smart heading shift and wiki URL translation by default
    const wikitext = markdownToWikitext(markdown, { shiftHeadings: true, wikiLinks: true });
    
    console.log(wikitext);
  } catch (err: any) {
    console.error('Conversion failed:', err.message);
    process.exit(1);
  }
}

main();
