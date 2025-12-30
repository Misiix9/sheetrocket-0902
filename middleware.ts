import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Handle subdomain routing
  const mainDomain = process.env.NEXT_PUBLIC_APP_URL 
    ? new URL(process.env.NEXT_PUBLIC_APP_URL).host 
    : 'localhost:3000';
  
  const isSubdomain = hostname.endsWith(`.${mainDomain}`) && hostname !== mainDomain;

  if (isSubdomain) {
    const username = hostname.split('.')[0];
    
    // Skip internal Next.js paths and API routes
    if (!pathname.startsWith('/api') && !pathname.startsWith('/_next') && !pathname.includes('.')) {
      // The pathname is the slug. If it's just "/", we might want a default or return
      const slug = pathname.slice(1);
      if (slug) {
        return NextResponse.rewrite(new URL(`/sites/${username}/${slug}`, req.url));
      }
    }
  }

  const isAuthPage = pathname.startsWith('/login') || 
                     pathname.startsWith('/signup') || 
                     pathname.startsWith('/verify-email') ||
                     pathname.startsWith('/forgot-password') ||
                     pathname.startsWith('/reset-password');

  const isProtectedRoute = pathname.startsWith('/dashboard');

  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && isLoggedIn && pathname !== '/verify-email') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
};
