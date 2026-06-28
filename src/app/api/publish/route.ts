import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decryptSession } from '@/app/utils/session';

const WIKIMEDIA_USER_AGENT = 'md2wiki-converter/1.0.0 (https://md2wiki.toolforge.org/; contact: md2wiki-contributors@toolforge.org)';

export async function POST(request: Request) {
  try {
    const { wikitext, wikiDomain } = await request.json();

    if (!wikitext) {
      return NextResponse.json({ error: 'Wikitext content is required' }, { status: 400 });
    }
    if (!wikiDomain || typeof wikiDomain !== 'string') {
      return NextResponse.json({ error: 'Target wiki domain is required' }, { status: 400 });
    }

    // Get session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('md2wiki-session')?.value;

    if (!sessionCookie) {
      return NextResponse.json({ error: 'User must be authenticated to publish' }, { status: 401 });
    }

    const SESSION_SECRET = process.env.SESSION_SECRET || 'md2wiki-fallback-secret-key-1337';
    const session = decryptSession(sessionCookie, SESSION_SECRET);

    if (!session || !session.user || !session.accessToken) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    const { username, isMock } = session.user;
    const targetSandboxTitle = `User:${username}/sandbox`;

    // Handle Mock Publishing
    if (isMock) {
      console.log(`\n--- MOCK PUBLISH SUCCESSFUL ---`);
      console.log(`Target Wiki: ${wikiDomain}`);
      console.log(`Page Title: ${targetSandboxTitle}`);
      console.log(`Content:\n${wikitext}`);
      console.log(`-------------------------------\n`);

      return NextResponse.json({
        success: true,
        pageUrl: `https://${wikiDomain}/wiki/${encodeURIComponent(targetSandboxTitle)}`,
        isMock: true
      });
    }

    // 1. Fetch CSRF Token from target wiki domain
    const tokenUrl = `https://${wikiDomain}/w/api.php?` + new URLSearchParams({
      action: 'query',
      meta: 'tokens',
      type: 'csrf',
      format: 'json'
    }).toString();

    const tokenRes = await fetch(tokenUrl, {
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
        'User-Agent': WIKIMEDIA_USER_AGENT
      }
    });

    if (!tokenRes.ok) {
      throw new Error(`Failed to retrieve CSRF token: ${tokenRes.statusText}`);
    }

    const tokenData = await tokenRes.json() as any;
    const csrfToken = tokenData?.query?.tokens?.csrftoken;

    if (!csrfToken) {
      throw new Error('CSRF Token not returned by target wiki API. Verify OAuth consumer grants.');
    }

    // 2. Publish/Edit the Sandbox Page
    const editParams = new URLSearchParams({
      action: 'edit',
      title: targetSandboxTitle,
      text: wikitext,
      summary: 'Updated sandbox using [[w:md2wiki|md2wiki]] converter tool',
      token: csrfToken,
      format: 'json'
    });

    const editRes = await fetch(`https://${wikiDomain}/w/api.php`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': WIKIMEDIA_USER_AGENT
      },
      body: editParams
    });

    if (!editRes.ok) {
      const errorText = await editRes.text();
      throw new Error(`MediaWiki edit request failed: ${editRes.statusText} - ${errorText}`);
    }

    const editData = await editRes.json() as any;

    if (editData.error) {
      throw new Error(editData.error.info || 'Unknown MediaWiki error occurred during publishing');
    }

    return NextResponse.json({
      success: true,
      pageUrl: `https://${wikiDomain}/wiki/${encodeURIComponent(targetSandboxTitle)}`
    });
  } catch (err: any) {
    console.error('Publish API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to publish to Sandbox' },
      { status: 500 }
    );
  }
}
