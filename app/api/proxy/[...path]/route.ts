import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path.join('/');
  const searchParams = request.nextUrl.searchParams.toString();
  const targetUrl = `https://jtvhfplaylsxyqumuihy.supabase.co/${path}${searchParams ? `?${searchParams}` : ''}`;

  const response = await fetch(targetUrl, {
    headers: {
      'apikey': process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''}`,
    },
  });

  const newHeaders = new Headers(response.headers);
  newHeaders.delete('content-encoding');
  newHeaders.delete('content-length');

  return new NextResponse(response.body, {
    status: response.status,
    headers: newHeaders,
  });
}
