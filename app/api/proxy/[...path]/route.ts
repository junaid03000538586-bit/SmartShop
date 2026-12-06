import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const path = url.pathname.replace('/api/proxy', '');
  const targetUrl = `https://jtvhfplaylsxyqumuihy.supabase.co${path}${url.search}`;

  const response = await fetch(targetUrl, {
    headers: request.headers,
  });

  const newHeaders = new Headers(response.headers);
  newHeaders.delete('content-encoding');
  newHeaders.delete('content-length');

  return new NextResponse(response.body, {
    status: response.status,
    headers: newHeaders,
  });
}
