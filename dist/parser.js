import { marked } from 'marked';
/**
 * Converts Markdown string into MediaWiki Wikitext.
 * Includes smart heading alignment, link conversion, table rendering, and nested list conversion.
 */
export function markdownToWikitext(markdown, options = {}) {
    if (!markdown)
        return '';
    const tokens = marked.lexer(markdown);
    // Smart Heading Normalization
    // If shiftHeadings is undefined (auto), check if there is an H1 heading (depth === 1) in the token tree.
    let shouldShift = options.shiftHeadings;
    if (shouldShift === undefined) {
        shouldShift = hasH1(tokens);
    }
    const shiftAmount = shouldShift ? 1 : 0;
    function hasH1(tokenList) {
        for (const token of tokenList) {
            if (token.type === 'heading' && token.depth === 1) {
                return true;
            }
            if (token.tokens && hasH1(token.tokens)) {
                return true;
            }
            if (token.items) {
                for (const item of token.items) {
                    if (item.tokens && hasH1(item.tokens)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    function walk(tokenList, listPrefix = '') {
        if (!tokenList)
            return '';
        let out = '';
        for (const token of tokenList) {
            switch (token.type) {
                case 'space':
                    out += token.raw;
                    break;
                case 'heading': {
                    const depth = Math.min(6, token.depth + shiftAmount);
                    const eq = '='.repeat(depth);
                    const content = walk(token.tokens).trim();
                    out += `\n${eq} ${content} ${eq}\n`;
                    break;
                }
                case 'paragraph': {
                    const content = walk(token.tokens);
                    out += `\n${content}\n`;
                    break;
                }
                case 'text': {
                    if (token.tokens) {
                        out += walk(token.tokens);
                    }
                    else {
                        out += token.text;
                    }
                    break;
                }
                case 'strong': {
                    out += `'''${walk(token.tokens)}'''`;
                    break;
                }
                case 'em': {
                    out += `''${walk(token.tokens)}''`;
                    break;
                }
                case 'codespan': {
                    out += `<code>${token.text}</code>`;
                    break;
                }
                case 'code': {
                    const lang = token.lang ? ` lang="${token.lang}"` : '';
                    out += `\n<syntaxhighlight${lang}>\n${token.text}\n</syntaxhighlight>\n`;
                    break;
                }
                case 'hr': {
                    out += '\n----\n';
                    break;
                }
                case 'br': {
                    out += '<br />';
                    break;
                }
                case 'del': {
                    out += `<s>${walk(token.tokens)}</s>`;
                    break;
                }
                case 'blockquote': {
                    const content = walk(token.tokens).trim();
                    out += `\n<blockquote>\n${content}\n</blockquote>\n`;
                    break;
                }
                case 'link': {
                    const href = token.href;
                    const text = walk(token.tokens).trim() || token.text;
                    // Check if Wikipedia URL conversion is enabled
                    let isWikiLink = false;
                    if (options.wikiLinks !== false) {
                        const wpMatch = href.match(/^https?:\/\/([a-z-]+)\.wikipedia\.org\/wiki\/([^#?]+)/);
                        if (wpMatch) {
                            const pageName = decodeURIComponent(wpMatch[2]).replace(/_/g, ' ');
                            if (text === pageName || text === href || text === `https://${wpMatch[1]}.wikipedia.org/wiki/${wpMatch[2]}`) {
                                out += `[[${pageName}]]`;
                            }
                            else {
                                out += `[[${pageName}|${text}]]`;
                            }
                            isWikiLink = true;
                        }
                    }
                    if (!isWikiLink) {
                        if (href.startsWith('#')) {
                            out += `[[#${href.slice(1)}|${text}]]`;
                        }
                        else {
                            if (text) {
                                out += `[${href} ${text}]`;
                            }
                            else {
                                out += `[${href}]`;
                            }
                        }
                    }
                    break;
                }
                case 'image': {
                    const href = token.href;
                    const alt = token.text || '';
                    const parts = href.split('/');
                    const filename = parts[parts.length - 1] || href;
                    if (alt) {
                        out += `[[File:${filename}|thumb|alt=${alt}|${alt}]]`;
                    }
                    else {
                        out += `[[File:${filename}|thumb]]`;
                    }
                    break;
                }
                case 'list': {
                    out += '\n' + walkList(token, listPrefix) + '\n';
                    break;
                }
                case 'table': {
                    out += '\n' + walkTable(token) + '\n';
                    break;
                }
                case 'html': {
                    out += token.text;
                    break;
                }
                case 'escape': {
                    out += token.text;
                    break;
                }
                default: {
                    out += token.raw || '';
                    break;
                }
            }
        }
        return out;
    }
    function walkList(listToken, currentPrefix) {
        const symbol = listToken.ordered ? '#' : '*';
        const itemPrefix = currentPrefix + symbol;
        let result = '';
        for (const item of listToken.items) {
            const inlineTokens = [];
            const childLists = [];
            for (const token of item.tokens) {
                if (token.type === 'list') {
                    childLists.push(token);
                }
                else {
                    inlineTokens.push(token);
                }
            }
            // Render the item's main content
            const content = walk(inlineTokens).trim();
            result += `${itemPrefix} ${content}\n`;
            // Render child lists
            for (const childList of childLists) {
                result += walkList(childList, itemPrefix);
            }
        }
        return result;
    }
    function walkTable(tableToken) {
        let wikitext = '{| class="wikitable"\n';
        // Render Headers
        if (tableToken.header && tableToken.header.length > 0) {
            wikitext += '! ';
            const headers = tableToken.header.map((cell, idx) => {
                const align = tableToken.align[idx];
                const alignAttr = align && align !== 'center' ? `align="${align}" | ` : '';
                return `${alignAttr}${walk(cell.tokens).trim()}`;
            });
            wikitext += headers.join(' !! ') + '\n';
        }
        // Render Rows
        if (tableToken.rows) {
            for (const row of tableToken.rows) {
                wikitext += '|-\n';
                wikitext += '| ';
                const cells = row.map((cell, idx) => {
                    const align = tableToken.align[idx];
                    const alignAttr = align && align !== 'center' ? `align="${align}" | ` : '';
                    return `${alignAttr}${walk(cell.tokens).trim()}`;
                });
                wikitext += cells.join(' || ') + '\n';
            }
        }
        wikitext += '|}';
        return wikitext;
    }
    let result = walk(tokens);
    // Clean up excessive newlines
    result = result
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return result;
}
