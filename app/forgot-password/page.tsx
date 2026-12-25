'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useLanguage } from '@/lib/language-context'
import { useSiteSettings } from '@/lib/site-settings-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mail, ArrowLeft, Loader2 } from 'lucide-react'
import { AuthShell, AuthBrand, AuthCard, AuthError } from '@/components/auth/auth-shell'

export default function ForgotPasswordPage() {
  const { t, lang } = useLanguage()
  const { settings } = useSiteSettings()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) {
      setError(error.message)
      setShakeKey(k => k + 1)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <AuthShell>
      <AuthBrand />

      <AuthCard>
        {!settings.passwordResetEnabled ? (
          <div className="text-center py-4">
            <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text)' }}>
              {lang === 'sw' ? 'Kuweka Upya Nenosiri Kumezimwa' : 'Password Reset Disabled'}
            </h2>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
              {lang === 'sw'
                ? 'Huduma hii haipatikani kwa sasa. Wasiliana na msimamizi wako.'
                : 'This feature is currently disabled. Contact an administrator.'}
            </p>
            <Link href="/login">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                {t.auth.backToLogin}
              </Button>
            </Link>
          </div>
        ) : sent ? (
          <motion.div className="text-center py-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <motion.div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: 'rgba(42,92,63,0.1)' }}
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}>
              <Mail className="h-7 w-7" style={{ color: 'var(--primary)' }} />
            </motion.div>
            <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--text)' }}>{t.auth.resetSent}</h3>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{t.auth.resetSentDesc}</p>
            <Link href="/login">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                {t.auth.backToLogin}
              </Button>
            </Link>
          </motion.div>
        ) : (
          <>
            <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text)' }}>{t.auth.forgotTitle}</h2>
            <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{t.auth.forgotSubtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t.auth.email}</Label>
                <Input id="email" type="email" placeholder={t.auth.emailPlaceholder}
                  value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
              </div>

              {error && <AuthError shakeKey={shakeKey}>{error}</AuthError>}

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {loading ? t.auth.sending : t.auth.sendResetLink}
                </Button>
              </motion.div>
            </form>

            <Link href="/login" className="mt-4 flex items-center justify-center gap-1.5 text-sm hover:underline"
              style={{ color: 'var(--text-muted)' }}>
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.auth.backToLogin}
            </Link>
          </>
        )}
      </AuthCard>
    </AuthShell>
  )
}
