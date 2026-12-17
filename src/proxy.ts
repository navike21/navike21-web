import {
  SESSION_COOKIE_MAX_AGE_SECONDS,
  SESSION_COOKIE_NAME,
} from '@shared/infrastructure/security'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_ADMIN_PATHS = [
  '/admin/iniciar-sesion',
  '/admin/recuperar-contrasena',
  '/admin/nueva-contrasena',
  '/admin/invitacion',
]

const isPublicAdminPath = (pathname: string): boolean =>
  PUBLIC_ADMIN_PATHS.some((path) => pathname.startsWith(path))

/** Optimistic check only: every page and action validates the session again. */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const { pathname, search } = request.nextUrl

  if (!token && !isPublicAdminPath(pathname)) {
    const signInUrl = new URL('/admin/iniciar-sesion', request.url)
    signInUrl.searchParams.set('next', `${pathname}${search}`)
    return NextResponse.redirect(signInUrl)
  }

  const response = NextResponse.next()
  if (token && request.method === 'GET') {
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
    })
  }
  return response
}

export const config = {
  matcher: ['/admin/:path*'],
}
