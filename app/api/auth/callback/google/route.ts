import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Strict single authorized Google Account
const STRICT_GOOGLE_EMAIL = 'ibrahimourhanim@gmail.com'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state') || 'ibrahim123'
  const error = searchParams.get('error')

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin
  const redirectUri = `${appUrl}/api/auth/callback/google`

  if (error || !code) {
    return NextResponse.redirect(
      new URL(`/login?secret=${state}&error=google_denied`, request.url)
    )
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL(`/login?secret=${state}&error=google_not_configured`, request.url)
    )
  }

  try {
    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    const tokenData = await tokenRes.json()

    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('Google token exchange error:', tokenData)
      return NextResponse.redirect(
        new URL(`/login?secret=${state}&error=google_denied`, request.url)
      )
    }

    // 2. Fetch user information from Google API
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    })

    const userData = await userRes.json()

    if (!userRes.ok || !userData.email) {
      console.error('Google user info error:', userData)
      return NextResponse.redirect(
        new URL(`/login?secret=${state}&error=google_denied`, request.url)
      )
    }

    // 3. Strict Google email check
    const allowedEmails = (process.env.ADMIN_ALLOWED_EMAILS || STRICT_GOOGLE_EMAIL)
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)

    const userEmail = userData.email.toLowerCase().trim()

    if (!allowedEmails.includes(userEmail)) {
      console.warn(`Unauthorized Google login attempt from: ${userEmail}`)
      return NextResponse.redirect(
        new URL(`/login?secret=${state}&error=google_unauthorized`, request.url)
      )
    }

    // 4. Set secure authentication cookies
    const cookieStore = await cookies()
    
    cookieStore.set('admin_auth', 'true', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
    })

    cookieStore.set('admin_user_email', userData.email, {
      path: '/',
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    })

    if (userData.name) {
      cookieStore.set('admin_user_name', userData.name, {
        path: '/',
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 30,
        sameSite: 'lax',
      })
    }

    if (userData.picture) {
      cookieStore.set('admin_user_picture', userData.picture, {
        path: '/',
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 30,
        sameSite: 'lax',
      })
    }

    // 5. Successful authorized login -> redirect to dashboard
    return NextResponse.redirect(new URL('/dashboard', request.url))
  } catch (err) {
    console.error('OAuth callback exception:', err)
    return NextResponse.redirect(
      new URL(`/login?secret=${state}&error=google_denied`, request.url)
    )
  }
}
