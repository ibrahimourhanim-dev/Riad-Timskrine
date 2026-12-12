import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { cookies } from "next/headers"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

export default async function AdminLoginPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  if (searchParams?.secret !== 'ibrahim123') {
    notFound();
  }

  async function handleLogin(formData: FormData) {
    "use server"
    
    const email = (formData.get('email') as string || '').trim().toLowerCase()
    const password = (formData.get('password') as string || '').trim()

    // Strict allowed credentials
    const expectedEmail = (process.env.ADMIN_AUTH_EMAIL || 'admin@admin.com').trim().toLowerCase()
    const expectedPassword = (process.env.ADMIN_AUTH_PASSWORD || 'admin123').trim()

    if (email !== expectedEmail || password !== expectedPassword) {
      redirect('/login?secret=ibrahim123&error=invalid_credentials')
    }

    // Set a secure HTTP-only cookie to identify that the user is logged in
    const cookieStore = await cookies();
    cookieStore.set('admin_auth', 'true', { 
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
    });

    cookieStore.set('admin_user_email', email, {
      path: '/',
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });

    redirect('/dashboard')
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Login Form */}
      <div className="w-full flex items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-md space-y-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center text-xs font-semibold text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour au site Riad Timskrine
            </Link>
          </div>

          <div className="flex items-center gap-3.5 pb-1">
            <img
              src="/images/logo.png"
              alt="Riad Timskrine"
              className="w-12 h-12 rounded-full object-cover border-2 border-secondary/40 shadow-md shrink-0"
            />
            <div>
              <h2 className="font-serif font-bold text-xl leading-none tracking-tight text-foreground">Riad Timskrine</h2>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Ourika · Marrakech</span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground font-serif">Administration</h1>
            <p className="text-sm text-muted-foreground">
              Entrez vos identifiants pour accéder au tableau de bord
            </p>
          </div>

          {/* Strict Error Notices */}
          {searchParams?.error === 'google_unauthorized' && (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium leading-relaxed">
              <p className="font-semibold text-sm mb-1">Accès refusé</p>
              Accès refusé : ce compte Google n&apos;est pas autorisé à accéder au Dashboard.
            </div>
          )}

          {(searchParams?.error === 'invalid_credentials' || searchParams?.error === 'unauthorized') && (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium leading-relaxed">
              <p className="font-semibold text-sm mb-1">Accès refusé</p>
              Accès refusé : vous n&apos;êtes pas autorisé à accéder au Dashboard.
            </div>
          )}

          {searchParams?.error === 'google_not_configured' && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 space-y-1">
              <p className="font-semibold">Configuration Google OAuth requise</p>
              <p>Veuillez renseigner <code>GOOGLE_CLIENT_ID</code> et <code>GOOGLE_CLIENT_SECRET</code> dans votre fichier <code>.env.local</code>.</p>
            </div>
          )}

          {searchParams?.error === 'google_denied' && (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive">
              <p className="font-semibold">Connexion Google annulée ou échouée.</p>
            </div>
          )}

          <form action={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="font-semibold text-xs">Email address</Label>
                <Input id="email" name="email" type="email" placeholder="Enter your email" className="h-11 rounded-lg" required />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="font-semibold text-xs">Password</Label>
                  <Link href="#" className="text-xs text-[#2c4df2] hover:underline font-medium">
                    forgot password
                  </Link>
                </div>
                <Input id="password" name="password" type="password" placeholder="Password" className="h-11 rounded-lg" required />
              </div>
              
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  name="remember"
                  className="h-4 w-4 rounded border-gray-300 text-secondary focus:ring-secondary accent-secondary cursor-pointer"
                />
                <Label htmlFor="remember" className="text-xs font-medium cursor-pointer">
                  Remember for 30 days
                </Label>
              </div>
            </div>

            <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground text-sm font-semibold h-11 rounded-lg cursor-pointer">
              Login
            </Button>
            
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/60" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-4 text-muted-foreground/70">
                  Or
                </span>
              </div>
            </div>

            <Link href={`/api/auth/google?secret=${searchParams?.secret || 'ibrahim123'}`} className="block w-full">
              <Button variant="outline" className="w-full h-11 bg-transparent text-foreground border-border hover:bg-accent hover:text-accent-foreground rounded-lg font-medium text-xs cursor-pointer gap-2" type="button">
                <GoogleIcon className="shrink-0" />
                Sign in with Google
              </Button>
            </Link>
          </form>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block lg:w-1/2 p-4 pl-0">
        <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden bg-muted">
          <Image
            src="/images/room-jardin.png"
            alt="Riad Garden"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </div>
  )
}
