export interface ConverterOptions {
    shiftHeadings?: boolean;
    wikiLinks?: boolean;
}
/**
 * Converts Markdown string into MediaWiki Wikitext.
 * Includes smart heading alignment, link conversion, table rendering, and nested list conversion.
 */
export declare function markdownToWikitext(markdown: string, options?: ConverterOptions): string;
