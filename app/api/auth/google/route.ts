import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret') || 'ibrahim123'
  
  const clientId = process.env.GOOGLE_CLIENT_ID
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin
  const redirectUri = `${appUrl}/api/auth/callback/google`

  if (!clientId) {
    // If not configured yet, redirect with informational error
    return NextResponse.redirect(
      new URL(`/login?secret=${secret}&error=google_not_configured`, request.url)
    )
  }

  // Build Google OAuth2 Authorization URL
  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  googleAuthUrl.searchParams.set('client_id', clientId)
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri)
  googleAuthUrl.searchParams.set('response_type', 'code')
  googleAuthUrl.searchParams.set('scope', 'openid email profile')
  googleAuthUrl.searchParams.set('access_type', 'offline')
  googleAuthUrl.searchParams.set('prompt', 'select_account')
  googleAuthUrl.searchParams.set('state', secret) // Pass secret in state to preserve session

  return NextResponse.redirect(googleAuthUrl.toString())
}
