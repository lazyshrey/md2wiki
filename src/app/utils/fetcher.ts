import { URL } from 'url';

/**
 * Resolves a GitHub or GitLab repository URL (or direct file URL) to its raw content URL.
 */
export function resolveRawUrl(inputUrl: string): string {
  const urlStr = inputUrl.trim();
  try {
    const parsed = new URL(urlStr);

    // GitHub resolution
    if (parsed.hostname === 'github.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        const [owner, repo, action, branch, ...filePathParts] = parts;

        // If it's a blob url, convert it to raw content
        if (action === 'blob' && branch) {
          const path = filePathParts.join('/');
          return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;
        }

        // If it's just the repo root, default to main branch and README.md
        if (!action) {
          return `https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`;
        }
      }
    }

    // GitLab resolution
    if (parsed.hostname === 'gitlab.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        // GitLab URLs are like: gitlab.com/owner/repo/-/blob/branch/README.md
        // We want: gitlab.com/owner/repo/-/raw/branch/README.md
        const dashIndex = parts.indexOf('-');
        if (dashIndex !== -1 && parts[dashIndex + 1] === 'blob') {
          parts[dashIndex + 1] = 'raw';
          return `https://gitlab.com/${parts.join('/')}`;
        }

        if (dashIndex === -1) {
          // Repo root, default to main branch and README.md
          const owner = parts[0];
          const repo = parts[1];
          return `https://gitlab.com/${owner}/${repo}/-/raw/main/README.md`;
        }
      }
    }

    return urlStr;
  } catch (e) {
    return urlStr;
  }
}

/**
 * Fetches the markdown content from a repository or direct raw URL.
 * Automatically tries alternative branches (main vs master) if the initial raw URL fails.
 */
export async function fetchReadmeContent(repoUrl: string): Promise<string> {
  const primaryUrl = resolveRawUrl(repoUrl);

  const response = await fetch(primaryUrl);
  if (response.ok) {
    return response.text();
  }

  // If we auto-resolved a repository root to /main/README.md and it returned 404,
  // try fallback to /master/README.md
  if (response.status === 404 && primaryUrl.includes('/main/README.md')) {
    const fallbackUrl = primaryUrl.replace('/main/README.md', '/master/README.md');
    const fallbackResponse = await fetch(fallbackUrl);
    if (fallbackResponse.ok) {
      return fallbackResponse.text();
    }
  }

  throw new Error(`Failed to fetch content from URL. Status: ${response.status} ${response.statusText}`);
}
