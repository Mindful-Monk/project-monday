'use client'

import { useEffect, useRef, useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Loader2, X } from 'lucide-react'
import styles from './LoginPage.module.css'

const GoogleIcon = () => (
  <Image width={20} height={20} src="/google.svg" alt="" />
)

const DiscordIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.947 2.418-2.157 2.418z" />
  </svg>
)

const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
)

const providers = [
  { id: 'google', name: 'Google', icon: GoogleIcon },
  { id: 'discord', name: 'Discord', icon: DiscordIcon },
  { id: 'github', name: 'GitHub', icon: GithubIcon },
] as const

const showcaseThumbnails = [
  { src: '/showcaseImg/before-after-6.webp', alt: 'Tech thumbnail featuring a Cybertruck review', layer: 'rearTech', sizes: '(min-width: 1440px) 240px, (min-width: 1024px) 19vw, 1px' },
  { src: '/showcaseImg/up/8.1.webp', alt: 'BGMI gaming livestream thumbnail', layer: 'rearGaming', sizes: '(min-width: 1440px) 230px, (min-width: 1024px) 18vw, 1px' },
  { src: '/showcaseImg/demo/5.webp', alt: 'First vlog thumbnail featuring a creator with her camera', layer: 'rearVlog', sizes: '(min-width: 1440px) 230px, (min-width: 1024px) 18vw, 1px' },
  { src: '/showcaseImg/demo/8.webp', alt: 'Documentary thumbnail featuring the rise of Netflix', layer: 'mainLayer', sizes: '(min-width: 1440px) 440px, (min-width: 1024px) 35vw, 1px' },
  { src: '/showcaseImg/up/3.2.webp', alt: 'Minecraft gaming thumbnail with expressive characters', layer: 'frontLayer', sizes: '(min-width: 1440px) 250px, (min-width: 1024px) 20vw, 1px' },
] as const

type ProviderId = typeof providers[number]['id']

const signInErrors = new Map([
  ['OAuthAccountNotLinked', 'This email is connected to another sign-in service. Try the service you originally used.'],
  ['OAuthSignin', 'We couldn’t connect to your sign-in service. Please try again.'],
  ['OAuthCallback', 'Sign-in didn’t finish. Please try again with your preferred service.'],
  ['SessionRequired', 'Please sign in to continue to your workspace.'],
  ['AccessDenied', 'We couldn’t complete sign-in. Try again, or contact us if this keeps happening.'],
  ['Configuration', 'Sign-in is temporarily unavailable. Please try again later or contact us for help.'],
])

function Logo() {
  return (
    <Link href="/" className={styles.logo} aria-label="NeamX home">
      <span>Neam</span>
      <Image src="/logo.webp" alt="" width={32} height={32} priority />
    </Link>
  )
}

export default function LoginPage() {
  const [pendingProvider, setPendingProvider] = useState<ProviderId | null>(null)
  const [error, setError] = useState('')
  const signingIn = useRef(false)

  useEffect(() => {
    const errorCode = new URLSearchParams(window.location.search).get('error')
    if (errorCode) setError(signInErrors.get(errorCode) || 'Something interrupted sign-in. Please try again.')

    // A browser Back action can restore the page while a provider is still marked busy.
    const resetPending = () => {
      signingIn.current = false
      setPendingProvider(null)
    }
    window.addEventListener('pageshow', resetPending)
    return () => window.removeEventListener('pageshow', resetPending)
  }, [])

  async function handleSignIn(provider: typeof providers[number]) {
    if (signingIn.current) return
    signingIn.current = true
    setPendingProvider(provider.id)
    setError('')

    try {
      const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl') || '/thumbnail'
      // NextAuth validates callback URLs and owns the provider redirect.
      await signIn(provider.id, { callbackUrl })
    } catch {
      signingIn.current = false
      setPendingProvider(null)
      setError(`We couldn’t connect to ${provider.name}. Check your connection and try again.`)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden="true"><span /><span /></div>

      <header className={styles.pageHeader}>
        <Logo />
        <Link href="/" className={styles.backLink}><ArrowLeft size={14} aria-hidden="true" /> Home</Link>
      </header>

      <div className={styles.layout}>
        <aside className={styles.showcase} aria-label="Created with NeamX">
          <h2 className={styles.showcaseTitle}>
            <span className={styles.titleLead}>Made to</span>{' '}
            <span className={styles.titleAccent}>stand out.</span>
          </h2>
          <div className={styles.artwork}>
            {showcaseThumbnails.map(thumbnail => (
              <figure key={thumbnail.src} className={`${styles.thumbnailLayer} ${styles[thumbnail.layer]}`}>
                <div className={styles.thumbnailViewport}>
                  <Image src={thumbnail.src} alt={thumbnail.alt} fill sizes={thumbnail.sizes} className={styles.thumbnailImage} />
                </div>
              </figure>
            ))}
          </div>
        </aside>

        <section className={styles.signInPanel} aria-labelledby="login-heading">
          <div className={styles.formArea}>
            <div className={styles.formContent}>
              <h1 id="login-heading" className={styles.welcomeHeading}>
                <span className={styles.welcomeLead}>Welcome to</span>{' '}
                <span className={styles.welcomeName}>NeamX</span>
              </h1>
              <p id="login-description" className={styles.formDescription}>Sign in or create your account.</p>

              {error && (
                <div role="alert" className={styles.error}>
                  <AlertCircle size={17} aria-hidden="true" />
                  <p>{error}</p>
                  <button type="button" onClick={() => setError('')} aria-label="Dismiss sign-in message"><X size={15} aria-hidden="true" /></button>
                </div>
              )}

              <div className={styles.providerGroup} role="group" aria-label="Sign in to NeamX" aria-describedby="login-description" aria-busy={pendingProvider !== null}>
                {providers.map((provider, index) => (
                  <div key={provider.id} className={styles.providerRow}>
                    {index === 1 && <div className={styles.divider} aria-hidden="true"><span>or</span></div>}
                    <button
                      type="button"
                      disabled={pendingProvider !== null}
                      onClick={() => void handleSignIn(provider)}
                      className={`${styles.providerButton} ${index === 0 ? styles.googleButton : ''}`}
                      data-pending={pendingProvider === provider.id || undefined}
                      aria-label={pendingProvider === provider.id ? `Opening ${provider.name}` : `Continue with ${provider.name}`}
                    >
                      <span className={styles.providerIcon} aria-hidden="true">{pendingProvider === provider.id ? <Loader2 size={20} className={styles.spinner} /> : <provider.icon />}</span>
                      <span>{pendingProvider === provider.id ? `Connecting to ${provider.name}…` : `Continue with ${provider.name}`}</span>
                      {index === 0 && <ArrowRight size={16} aria-hidden="true" className={styles.buttonArrow} />}
                    </button>
                  </div>
                ))}
              </div>

              <p className={styles.status} role="status" aria-live="polite" aria-atomic="true">
                {pendingProvider ? `Opening ${providers.find(provider => provider.id === pendingProvider)?.name}…` : null}
              </p>
              <p className={styles.terms}>By continuing, you agree to our <Link href="/terms-and-conditions">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</p>
            </div>
          </div>
          <Link href="/contact" className={styles.help}>Need help? <ArrowUpRight size={12} aria-hidden="true" /></Link>
        </section>
      </div>
    </div>
  )
}
