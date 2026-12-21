import {
  HOME_PATH,
  MAINTENANCE_PATH,
  readSiteEnv,
  siteRoute,
} from '@shared/infrastructure/config'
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

/**
 * SITE_MODE decides what the public site shows (see siteRoute). The admin
 * always works, so the team can keep editing during the coming soon period
 * or maintenance.
 */
const siteModeResponse = (request: NextRequest): NextResponse => {
  const { mode } = readSiteEnv()
  const route = siteRoute(mode, request.nextUrl.pathname)
  if (route === 'maintenance') {
    return NextResponse.rewrite(new URL(MAINTENANCE_PATH, request.url), {
      status: 503,
      headers: { 'Retry-After': '1800' },
    })
  }
  if (route === 'home') {
    return NextResponse.redirect(new URL(HOME_PATH, request.url), 307)
  }
  return NextResponse.next()
}

/** Optimistic check only: every page and action validates the session again. */
const adminResponse = (request: NextRequest): NextResponse => {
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

export function proxy(request: NextRequest) {
  return request.nextUrl.pathname.startsWith('/admin')
    ? adminResponse(request)
    : siteModeResponse(request)
}

export const config = {
  // Pages only: Next.js files, public images and anything with an extension skip it.
  matcher: ['/((?!_next/|images/|brand/|.*[.][a-z0-9]+$).*)'],
}
