import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const isMockMode = !process.env.WIKIMEDIA_CLIENT_ID || !process.env.WIKIMEDIA_CLIENT_SECRET;
  const origin = new URL(request.url).origin;

  if (isMockMode) {
    // Redirect directly to mock callback
    return NextResponse.redirect(`${origin}/api/auth/callback?code=mock_code_123&state=mock_state`);
  }

  // Generate oauth state to prevent CSRF
  const state = Math.random().toString(36).substring(2, 15);

  const cookieStore = await cookies();
  cookieStore.set('md2wiki-oauth-state', state, {
    path: '/',
    httpOnly: true,
    maxAge: 300, // 5 minutes
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  const redirectUri = process.env.WIKIMEDIA_REDIRECT_URI || `${origin}/api/auth/callback`;
  const authUrl = `https://meta.wikimedia.org/w/rest.php/oauth2/authorize?` + new URLSearchParams({
    response_type: 'code',
    client_id: process.env.WIKIMEDIA_CLIENT_ID!,
    redirect_uri: redirectUri,
    state: state
  }).toString();

  return NextResponse.redirect(authUrl);
}
