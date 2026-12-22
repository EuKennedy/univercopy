'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { useTranslations } from 'next-intl'

import { GlassButton, GlassCard, GlassInput } from '@/components/ui'
import { authClient } from '@/lib/auth-client'

type Mode = 'password' | 'magic'

/** Why the way back from the univerhub did not sign in. */
function univerhubErrorKey(code: string) {
  if (code === 'signup_disabled') return 'auth.univerhub_no_account'
  if (code === 'access_denied') return 'auth.univerhub_cancelled'
  return 'auth.univerhub_failed'
}

export function LoginForm() {
  const t = useTranslations()
  const router = useRouter()
  const params = useSearchParams()
  const nextPath = params.get('next') ?? '/'

  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [hubLoading, setHubLoading] = useState(false)
  const returnedError = params.get('error')
  const [error, setError] = useState<string | null>(
    returnedError ? t(univerhubErrorKey(returnedError)) : null,
  )
  const [magicSent, setMagicSent] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'password') {
        const res = await authClient.signIn.email({ email, password })
        if (res.error) {
          setError(res.error.message ?? t('common.error_generic'))
          return
        }
        router.replace(nextPath)
      } else {
        const res = await authClient.signIn.magicLink({ email, callbackURL: nextPath })
        if (res.error) {
          setError(res.error.message ?? t('common.error_generic'))
          return
        }
        setMagicSent(true)
      }
    } catch {
      setError(t('common.error_generic'))
    } finally {
      setLoading(false)
    }
  }

  async function onUniverhub() {
    setError(null)
    setHubLoading(true)
    // Redirects to accounts.univer.beauty; only comes back here on failure.
    const res = await authClient.signIn.oauth2({
      providerId: 'univerhub',
      callbackURL: nextPath,
      errorCallbackURL: '/login',
    })
    if (res.error) {
      setError(t('auth.univerhub_failed'))
      setHubLoading(false)
    }
  }

  if (magicSent) {
    return (
      <GlassCard variant="strong" iridescent glow className="p-8 text-center space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--uc-text)]">
          Link enviado
        </h2>
        <p className="text-sm text-[var(--uc-text-soft)]">
          Confira sua caixa de entrada em <strong>{email}</strong> e clique no link mágico para entrar.
        </p>
      </GlassCard>
    )
  }

  return (
    <GlassCard variant="strong" iridescent glow className="p-7 sm:p-8">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <GlassInput
          label={t('auth.email_label')}
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@suamarca.com"
        />

        {mode === 'password' && (
          <GlassInput
            label={t('auth.password_label')}
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl px-4 py-3 text-sm bg-[var(--uc-danger-bg)] text-[var(--uc-danger)] border border-[var(--uc-danger)]"
          >
            {error}
          </div>
        )}

        <GlassButton type="submit" size="lg" loading={loading} className="w-full">
          {mode === 'password' ? t('auth.submit') : t('auth.magic_link')}
        </GlassButton>

        <button
          type="button"
          onClick={() => setMode(mode === 'password' ? 'magic' : 'password')}
          className="text-sm font-medium text-[var(--uc-text-muted)] hover:text-[var(--uc-text)] uc-transition cursor-pointer"
        >
          {mode === 'password' ? t('auth.magic_link') : t('auth.submit')}
        </button>

        <div className="flex items-center gap-3 text-xs text-[var(--uc-text-muted)]">
          <span aria-hidden className="h-px flex-1 bg-[var(--uc-border-strong)]" />
          {t('auth.or')}
          <span aria-hidden className="h-px flex-1 bg-[var(--uc-border-strong)]" />
        </div>

        <GlassButton
          variant="secondary"
          size="lg"
          loading={hubLoading}
          onClick={() => void onUniverhub()}
          className="w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/univerhub-mark.png" alt="" width={20} height={20} />
          {t('auth.univerhub')}
        </GlassButton>
      </form>
    </GlassCard>
  )
}
