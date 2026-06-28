import { NextResponse } from 'next/server';
import { fetchReadmeContent } from '@/app/utils/fetcher';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Repository URL is required' }, { status: 400 });
  }

  try {
    const markdown = await fetchReadmeContent(url);
    return NextResponse.json({ markdown });
  } catch (err: any) {
    console.error('Fetch Readme API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to fetch repository README' },
      { status: 500 }
    );
  }
}
