import { NextResponse, type NextRequest } from 'next/server'
import { isGuardRole, resolveGuard } from '@/lib/guard'

// The `talora_role` cookie is a UX hint only. It can be forged or stale, so
// this proxy is NOT an authorization boundary. The API must enforce
// authorization server-side for every protected resource.
export function proxy(request: NextRequest) {
  const cookieRole = request.cookies.get('talora_role')?.value ?? null
  const role = isGuardRole(cookieRole) ? cookieRole : null
  const redirect = resolveGuard(request.nextUrl.pathname, role)

  if (redirect) {
    return NextResponse.redirect(new URL(redirect, request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/community', '/community/:path*'],
}
