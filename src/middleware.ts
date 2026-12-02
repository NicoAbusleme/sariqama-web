import { NextResponse, type NextRequest } from 'next/server'

// El sitio web es solo una landing informativa: el registro, el inicio de sesión
// y la app (dashboard, viajes, perfil…) viven en la app móvil.
// Cualquier ruta que no sea pública se redirige a la portada.
// /api/keepalive lo usa un cron para mantener activo Supabase: debe seguir accesible.
const PUBLIC_PATHS = ['/', '/terminos', '/api/keepalive']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Las rutas públicas pasan; los assets estáticos ya quedan fuera por el matcher.
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next()
  }

  return NextResponse.redirect(new URL('/', request.url))
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
