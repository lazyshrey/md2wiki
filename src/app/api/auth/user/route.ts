import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decryptSession } from '@/app/utils/session';

export async function GET() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('md2wiki-session')?.value;

  if (!sessionCookie) {
    return NextResponse.json({ loggedIn: false });
  }

  const SESSION_SECRET = process.env.SESSION_SECRET || 'md2wiki-fallback-secret-key-1337';
  const decrypted = decryptSession(sessionCookie, SESSION_SECRET);

  if (!decrypted || !decrypted.user) {
    return NextResponse.json({ loggedIn: false });
  }

  return NextResponse.json({
    loggedIn: true,
    user: decrypted.user
  });
}
