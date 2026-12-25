'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, MotionConfig, type Variants } from 'framer-motion'
import { Sprout, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { useSiteSettings } from '@/lib/site-settings-context'
import { Input } from '@/components/ui/input'
import { ThemeToggle } from '@/components/ui/theme-toggle'

export const authContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
}
export const authItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

export const AUTH_BG = 'linear-gradient(135deg, var(--sidebar) 0%, #0a1a0f 100%)'

/** Animated background, language/theme toolbar and staggered container shared by auth pages. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const { lang, setLang } = useLanguage()

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh flex items-center justify-center p-4 overflow-hidden"
        style={{ background: AUTH_BG }}>
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <motion.div className="absolute -top-32 -left-24 h-96 w-96 rounded-full blur-3xl"
            style={{ backgroundColor: 'var(--primary)', opacity: 0.25 }}
            animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full blur-3xl"
            style={{ backgroundColor: 'var(--accent)', opacity: 0.15 }}
            animate={{ x: [0, -30, 0], y: [0, -20, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
            aria-label={lang === 'sw' ? 'Switch to English' : 'Badili kwa Kiswahili'}
            className="text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 min-h-9 min-w-9 px-2.5 rounded-lg transition-colors">
            {lang === 'sw' ? 'EN' : 'SW'}
          </button>
          <ThemeToggle />
        </div>

        <motion.div className="relative w-full max-w-sm" variants={authContainer} initial="hidden" animate="show">
          {children}
        </motion.div>
      </div>
    </MotionConfig>
  )
}

export function AuthBrand({ tagline, linkHome = false }: { tagline?: string; linkHome?: boolean }) {
  const { settings } = useSiteSettings()

  const logo = (
    <motion.div className="rounded-2xl p-4 mb-4 overflow-hidden shadow-lg"
      style={{ backgroundColor: 'var(--primary)' }}
      whileHover={linkHome ? { scale: 1.05, rotate: -3 } : undefined}
      whileTap={linkHome ? { scale: 0.95 } : undefined}>
      {settings.logoUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={settings.logoUrl} alt={settings.appName} className="h-9 w-9 object-cover rounded" />
        : <Sprout className="h-9 w-9 text-white" />}
    </motion.div>
  )

  return (
    <motion.div variants={authItem} className="flex flex-col items-center mb-8">
      {linkHome ? <Link href="/" aria-label={settings.appName}>{logo}</Link> : logo}
      <h1 className="text-2xl font-bold text-white">{settings.appName}</h1>
      {tagline && <p className="text-white/60 mt-1 text-sm">{tagline}</p>}
    </motion.div>
  )
}

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={authItem} className="rounded-2xl p-6 shadow-2xl border"
      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
      {children}
    </motion.div>
  )
}

/** Error box with alert semantics; changing `shakeKey` replays the shake. */
export function AuthError({ children, shakeKey = 0 }: { children: React.ReactNode; shakeKey?: number }) {
  return (
    <motion.div key={shakeKey} role="alert"
      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
      transition={{ duration: 0.4 }}
      className="flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm"
      style={{ backgroundColor: 'rgba(185,28,28,0.08)', color: 'var(--danger)', border: '1px solid rgba(185,28,28,0.2)' }}>
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
      <div>{children}</div>
    </motion.div>
  )
}

export function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const { lang } = useLanguage()
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} className="pr-10" />
      <button type="button" onClick={() => setShow(s => !s)} aria-pressed={show}
        aria-label={show ? (lang === 'sw' ? 'Ficha nywila' : 'Hide password') : (lang === 'sw' ? 'Onyesha nywila' : 'Show password')}
        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-md hover:bg-(--surface-2)"
        style={{ color: 'var(--text-muted)' }}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}
