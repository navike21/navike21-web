import { getSiteMode } from '@modules/settings'
import {
  COMING_SOON_PATH,
  HOME_PATH,
  isStatusBypassAllowed,
  MAINTENANCE_PATH,
  siteRoute,
  STATUS_BYPASS_COOKIE,
} from '@shared/infrastructure/config'
import {
  SESSION_COOKIE_MAX_AGE_SECONDS,
  SESSION_COOKIE_NAME,
} from '@shared/infrastructure/security'
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from 'next/server'

const PUBLIC_ADMIN_PATHS = [
  '/admin/iniciar-sesion',
  '/admin/recuperar-contrasena',
  '/admin/nueva-contrasena',
  '/admin/invitacion',
  '/admin/confirmar-correo',
]

const isPublicAdminPath = (pathname: string): boolean =>
  PUBLIC_ADMIN_PATHS.some((path) => pathname.startsWith(path))

/** Outside production, the gestor's switch shows the site as if it were live. */
const isBypassingStatus = (request: NextRequest): boolean =>
  isStatusBypassAllowed() &&
  request.cookies.get(STATUS_BYPASS_COOKIE)?.value === '1'

/** The part of Next's fetch event the proxy uses: work after the answer. */
type BackgroundWork = Pick<NextFetchEvent, 'waitUntil'>

/**
 * The status saved in the gestor decides what the public site shows (see
 * siteRoute), with SITE_MODE as the fallback. The admin always works, so the
 * team can keep editing during the coming soon period or maintenance.
 */
const siteModeResponse = async (
  request: NextRequest,
  event: BackgroundWork,
): Promise<NextResponse> => {
  const mode = isBypassingStatus(request)
    ? 'live'
    : await getSiteMode((promise) => event.waitUntil(promise))
  const route = siteRoute(mode, request.nextUrl.pathname)
  if (route === 'coming_soon') {
    return NextResponse.rewrite(new URL(COMING_SOON_PATH, request.url))
  }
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

export function proxy(request: NextRequest, event: BackgroundWork) {
  return request.nextUrl.pathname.startsWith('/admin')
    ? adminResponse(request)
    : siteModeResponse(request, event)
}

export const config = {
  // Pages only: Next.js and Vercel files, public images and anything with an extension skip it.
  matcher: ['/((?!_next/|_vercel/|api/|images/|brand/|.*[.][a-z0-9]+$).*)'],
}
