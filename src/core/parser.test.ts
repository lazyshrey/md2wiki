import { describe, it, expect } from 'vitest';
import { markdownToWikitext } from './parser.js';

describe('Markdown to Wikitext Parser', () => {
  describe('Headings Conversion', () => {
    it('should convert headings strictly 1:1 if shiftHeadings is false', () => {
      const markdown = '# Heading 1\n## Heading 2\n### Heading 3';
      const expected = '= Heading 1 =\n\n== Heading 2 ==\n\n=== Heading 3 ===';
      expect(markdownToWikitext(markdown, { shiftHeadings: false })).toBe(expected);
    });

    it('should shift headings down by 1 level if shiftHeadings is true', () => {
      const markdown = '# Heading 1\n## Heading 2\n### Heading 3';
      const expected = '== Heading 1 ==\n\n=== Heading 2 ===\n\n==== Heading 3 ====';
      expect(markdownToWikitext(markdown, { shiftHeadings: true })).toBe(expected);
    });

    it('should auto-shift headings if an H1 is present and shiftHeadings is undefined', () => {
      const markdown = '# Heading 1\n## Heading 2';
      const expected = '== Heading 1 ==\n\n=== Heading 2 ===';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should not shift headings if no H1 is present and shiftHeadings is undefined', () => {
      const markdown = '## Heading 2\n### Heading 3';
      const expected = '== Heading 2 ==\n\n=== Heading 3 ===';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Basic Text Formatting', () => {
    it('should convert bold, italic, and strikethrough', () => {
      const markdown = 'This is **bold** and this is *italic*. Here is ~~strikethrough~~.';
      const expected = "This is '''bold''' and this is ''italic''. Here is <s>strikethrough</s>.";
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert inline code and horizontal rules', () => {
      const markdown = 'Use `const x = 1;` here.\n\n---';
      const expected = 'Use <code>const x = 1;</code> here.\n\n----';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Code Blocks', () => {
    it('should convert code blocks to syntaxhighlight tags', () => {
      const markdown = '```javascript\nconst a = 5;\nconsole.log(a);\n```';
      const expected = '<syntaxhighlight lang="javascript">\nconst a = 5;\nconsole.log(a);\n</syntaxhighlight>';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert code blocks without language specifications', () => {
      const markdown = '```\nsome plain text\n```';
      const expected = '<syntaxhighlight>\nsome plain text\n</syntaxhighlight>';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Lists', () => {
    it('should convert unordered lists', () => {
      const markdown = '* Item 1\n* Item 2\n  * Nested Item 2.1\n  * Nested Item 2.2';
      const expected = '* Item 1\n* Item 2\n** Nested Item 2.1\n** Nested Item 2.2';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert ordered lists', () => {
      const markdown = '1. First\n2. Second\n   1. Nested 2.1\n   2. Nested 2.2';
      const expected = '# First\n# Second\n## Nested 2.1\n## Nested 2.2';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should handle mixed lists', () => {
      const markdown = '* Item 1\n  1. Subitem 1.1\n  2. Subitem 1.2';
      const expected = '* Item 1\n*# Subitem 1.1\n*# Subitem 1.2';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Links and Images', () => {
    it('should convert external links', () => {
      const markdown = 'Go to [Google](https://google.com) or [Yahoo](https://yahoo.com).';
      const expected = 'Go to [https://google.com Google] or [https://yahoo.com Yahoo].';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert local anchors to internal wiki-style links', () => {
      const markdown = 'Go to [Section](#section-name).';
      const expected = 'Go to [[#section-name|Section]].';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert Wikipedia URLs to clean internal wiki links', () => {
      const markdown = 'Read about [Wikipedia](https://en.wikipedia.org/wiki/Wikipedia) or [NodeJS](https://en.wikipedia.org/wiki/Node.js).';
      const expected = 'Read about [[Wikipedia]] or [[Node.js|NodeJS]].';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });

    it('should convert markdown images to MediaWiki File tags', () => {
      const markdown = '![Beautiful Landscape](https://example.com/assets/landscape.png)';
      const expected = '[[File:landscape.png|thumb|alt=Beautiful Landscape|Beautiful Landscape]]';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Tables', () => {
    it('should convert markdown tables with alignments', () => {
      const markdown = `| Header L | Header C | Header R |
| :--- | :---: | ---: |
| Left row | Center row | Right row |
| Row 2A | Row 2B | Row 2C |`;

      const expected = `{| class="wikitable"
! align="left" | Header L !! Header C !! align="right" | Header R
|-
| align="left" | Left row || Center row || align="right" | Right row
|-
| align="left" | Row 2A || Row 2B || align="right" | Row 2C
|}`;

      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });

  describe('Blockquotes', () => {
    it('should convert blockquotes', () => {
      const markdown = '> This is a blockquote.\n> It spans multiple lines.';
      const expected = '<blockquote>\nThis is a blockquote.\nIt spans multiple lines.\n</blockquote>';
      expect(markdownToWikitext(markdown)).toBe(expected);
    });
  });
});
