import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export default async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const pathname = request.nextUrl.pathname
  const code = request.nextUrl.searchParams.get('code')

  // Forward OAuth code to the callback handler when Supabase redirects to /login
  // instead of /auth/callback (happens when /auth/callback isn't in the Supabase allowlist)
  if (pathname === '/login' && code) {
    return NextResponse.redirect(new URL(`/auth/callback?code=${code}`, request.url))
  }

  const { data: { user } } = await supabase.auth.getUser()

  // Auth pages: redirect signed-in users to their home
  const authPages = ['/login', '/register', '/forgot-password', '/reset-password']
  const isAuthPage = authPages.some(p => pathname.startsWith(p))

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active, deleted_at')
      .eq('id', user.id)
      .single()

    // A deleted account is blocked exactly like a deactivated one — it just
    // can't be undone by an admin, only by a super_admin from Deleted Accounts.
    if (profile?.is_active === false || profile?.deleted_at) {
      await supabase.auth.signOut()
      if (!isAuthPage) {
        const url = new URL('/login', request.url)
        url.searchParams.set('deactivated', '1')
        return NextResponse.redirect(url)
      }
    } else if (isAuthPage) {
      const role = profile?.role
      const dest = (role === 'admin' || role === 'super_admin') ? '/admin' : '/dashboard'
      return NextResponse.redirect(new URL(dest, request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|auth|api/keep-alive|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
