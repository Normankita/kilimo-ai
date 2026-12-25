'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useLanguage } from '@/lib/language-context'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react'
import { AuthShell, AuthBrand, AuthCard, AuthError, PasswordInput, AUTH_BG } from '@/components/auth/auth-shell'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t, lang } = useLanguage()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [loading, setLoading] = useState(false)
  const [exchanging, setExchanging] = useState(true)
  const [exchangeError, setExchangeError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const code = searchParams.get('code')
    if (!code) {
      setExchangeError(lang === 'sw' ? 'Kiungo hiki si sahihi. Omba kiungo kipya.' : 'This link is invalid. Request a new one.')
      setExchanging(false)
      return
    }

    const supabase = createClient()
    supabase.auth.exchangeCodeForSession(code)
      .then(({ error }) => {
        if (error) setExchangeError(lang === 'sw' ? 'Kiungo kimeisha muda wake. Omba kiungo kipya.' : 'This link has expired. Request a new one.')
        setExchanging(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) { setError(t.auth.passwordTooShort); setShakeKey(k => k + 1); return }
    if (password !== confirm) { setError(t.auth.passwordMismatch); setShakeKey(k => k + 1); return }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setError(error.message)
      setShakeKey(k => k + 1)
      setLoading(false)
    } else {
      setDone(true)
      setTimeout(() => router.push('/login'), 2500)
    }
  }

  return (
    <AuthShell>
      <AuthBrand />

      <AuthCard>
        {exchanging ? (
          <div className="text-center py-6" role="status">
            <Loader2 className="h-8 w-8 mx-auto animate-spin" style={{ color: 'var(--primary)' }} />
            <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>{t.common.loading}</p>
          </div>
        ) : exchangeError ? (
          <div className="text-center py-4">
            <AlertCircle className="h-12 w-12 mx-auto mb-3" style={{ color: 'var(--danger)' }} />
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>{exchangeError}</p>
            <Link href="/forgot-password">
              <Button className="w-full">{t.auth.sendResetLink}</Button>
            </Link>
          </div>
        ) : done ? (
          <motion.div className="text-center py-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <motion.div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: 'rgba(42,92,63,0.1)' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}>
              <CheckCircle2 className="h-7 w-7" style={{ color: 'var(--primary)' }} />
            </motion.div>
            <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--text)' }}>{t.auth.passwordUpdated}</h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t.auth.passwordUpdatedDesc}</p>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-4">
              <KeyRound className="h-5 w-5" style={{ color: 'var(--primary)' }} />
              <h2 className="text-lg font-semibold" style={{ color: 'var(--text)' }}>{t.auth.resetTitle}</h2>
            </div>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{t.auth.resetSubtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="password">{t.auth.newPassword}</Label>
                <PasswordInput id="password" placeholder={t.auth.passwordPlaceholder}
                  value={password} onChange={e => setPassword(e.target.value)} required autoComplete="new-password" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">{t.auth.confirmPassword}</Label>
                <PasswordInput id="confirm" placeholder={t.auth.passwordPlaceholder}
                  value={confirm} onChange={e => setConfirm(e.target.value)} required autoComplete="new-password" />
              </div>

              {error && <AuthError shakeKey={shakeKey}>{error}</AuthError>}

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {loading ? t.auth.resetting : t.auth.resetPassword}
                </Button>
              </motion.div>
            </form>
          </>
        )}
      </AuthCard>
    </AuthShell>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" style={{ background: AUTH_BG }} />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
