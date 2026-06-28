import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { encryptSession } from '@/app/utils/session';

const WIKIMEDIA_USER_AGENT = 'md2wiki-converter/1.0.0 (https://md2wiki.toolforge.org/; contact: md2wiki-contributors@toolforge.org)';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const origin = new URL(request.url).origin;
  const SESSION_SECRET = process.env.SESSION_SECRET || 'md2wiki-fallback-secret-key-1337';
  const isMockMode = !process.env.WIKIMEDIA_CLIENT_ID || !process.env.WIKIMEDIA_CLIENT_SECRET;

  if (error) {
    console.error('OAuth Callback Error:', error);
    return NextResponse.redirect(`${origin}/?error=${encodeURIComponent(String(error))}`);
  }

  const cookieStore = await cookies();

  if (isMockMode) {
    // Generate mock SUL session
    const mockSession = {
      user: {
        username: 'TestWikiEditor',
        editcount: 42,
        isMock: true
      },
      accessToken: 'mock_access_token_xyz'
    };

    const encrypted = encryptSession(mockSession, SESSION_SECRET);
    cookieStore.set('md2wiki-session', encrypted, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 // 24 hours
    });

    return NextResponse.redirect(`${origin}/`);
  }

  // Verify CSRF State
  const savedState = cookieStore.get('md2wiki-oauth-state')?.value;
  if (!state || state !== savedState) {
    return NextResponse.redirect(`${origin}/?error=${encodeURIComponent('State verification failed')}`);
  }

  // Clear oauth state cookie
  cookieStore.delete('md2wiki-oauth-state');

  try {
    const WIKIMEDIA_REDIRECT_URI = process.env.WIKIMEDIA_REDIRECT_URI || `${origin}/api/auth/callback`;

    // Exchange Auth Code for Access Token
    const tokenParams = new URLSearchParams({
      grant_type: 'authorization_code',
      code: String(code),
      client_id: process.env.WIKIMEDIA_CLIENT_ID!,
      client_secret: process.env.WIKIMEDIA_CLIENT_SECRET!,
      redirect_uri: WIKIMEDIA_REDIRECT_URI
    });

    const tokenRes = await fetch('https://meta.wikimedia.org/w/rest.php/oauth2/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': WIKIMEDIA_USER_AGENT
      },
      body: tokenParams
    });

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      throw new Error(`Token exchange failed: ${tokenRes.statusText} - ${errorText}`);
    }

    const tokenData = await tokenRes.json() as { access_token: string };
    const accessToken = tokenData.access_token;

    // Fetch user profile from Meta-Wiki
    const profileRes = await fetch('https://meta.wikimedia.org/w/rest.php/oauth2/resource/profile', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': WIKIMEDIA_USER_AGENT
      }
    });

    if (!profileRes.ok) {
      throw new Error(`Profile fetch failed: ${profileRes.statusText}`);
    }

    const profileData = await profileRes.json() as { username: string; editcount?: number };

    // Encrypt SUL session and write cookie
    const sessionPayload = {
      user: {
        username: profileData.username,
        editcount: profileData.editcount || 0,
        isMock: false
      },
      accessToken: accessToken
    };

    const encrypted = encryptSession(sessionPayload, SESSION_SECRET);
    cookieStore.set('md2wiki-session', encrypted, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 // 24 hours
    });

    return NextResponse.redirect(`${origin}/`);
  } catch (err: any) {
    console.error('OAuth callback execution error:', err);
    return NextResponse.redirect(`${origin}/?error=${encodeURIComponent(err.message || 'Authentication failed')}`);
  }
}
