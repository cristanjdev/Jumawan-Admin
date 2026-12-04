import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Eye, EyeOff, ArrowUpRight, AlertCircle, Database, Globe, ShieldCheck, Sun, Moon } from 'lucide-react'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { useThemeStore } from '@/stores/useThemeStore'
import { BrandLogo } from '@/components/ui/BrandLogo'

export const LoginForm = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { signIn, isAuthenticated, loading } = useAuth()
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const navigate = useNavigate()

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await signIn(email, password)
      if (result.success) {
        navigate('/admin/dashboard', { replace: true })
      } else {
        setError(result.error || 'Invalid email or password.')
      }
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const siteHost = PUBLIC_SITE_URL.replace(/^https?:\/\//, '')

  return (
    <div className="relative min-h-screen bg-background bg-aqua-canvas grid lg:grid-cols-[1.05fr_1fr]">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
        className="absolute right-5 top-5 z-10 text-muted-foreground hover:text-primary"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>

      {/* Left architectural studio context column (desktop) */}
      <div className="relative hidden flex-col justify-between border-r border-border bg-sidebar bg-grid-subtle p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-8 shrink-0" />
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Portfolio Studio
          </span>
        </div>

        <div className="max-w-md space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              Content Control Room
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Manage every section of {siteHost} from one workspace.
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Edit projects, credentials, career entries, hero media, and inbox inquiries with
              structured drafts saved to Convex and published to Vercel on demand.
            </p>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card/90 shadow-surface">
            <div className="flex items-start gap-3 px-4 py-3">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-medium text-foreground">Saved immediately in Convex</p>
                <p className="text-[11px] text-muted-foreground">
                  Content edits persist safely while keeping visitor traffic off your database quota.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-4 py-3">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-medium text-foreground">Snapshot publishing</p>
                <p className="text-[11px] text-muted-foreground">
                  Trigger a single Vercel build when your edits are ready to go live.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-4 py-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-medium text-foreground">Session-protected access</p>
                <p className="text-[11px] text-muted-foreground">
                  Rate-limited sign-in with 24-hour rotating session tokens.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Cristan Jade Jumawan</span>
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] transition-colors hover:text-primary"
          >
            {siteHost}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Right Sign-in Form */}
      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-2">
            <div className="mb-3 flex items-center gap-2.5 lg:hidden">
              <BrandLogo className="h-8 shrink-0" />
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Portfolio Studio
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Sign in</h2>
            <p className="text-sm text-muted-foreground">
              Enter your administrator credentials to open the studio.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-surface">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert
                  variant="destructive"
                  className="border-status-danger/35 bg-status-danger/10 text-status-danger [&>svg]:text-status-danger"
                >
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs leading-relaxed">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium text-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium text-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  'Continue to Studio'
                )}
              </Button>
            </form>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground lg:hidden">
            <span>Restricted access</span>
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
            >
              {siteHost}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
