import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import { lazy, memo, Suspense, useEffect, useState, type ReactNode } from "react"
import { Navbar } from "./components/Navbar"
import { HeroSection } from "./components/HeroSection"
import { Footer } from "./components/Footer"
import { IntroLoader } from "./components/IntroLoader"
import { RevealProvider, useReveal } from "./context/RevealContext"
import { installLeadClickTracking, trackPageView } from "./utils/analytics"
import { captureAttribution } from "./lib/attribution"
import { loadGoogleTag } from "./lib/consent"
import { ConsentBanner } from "./components/ConsentBanner"
import { syncDocumentSeoForPath } from "./lib/document-seo"
import { PerfDebugOverlay } from "./components/PerfDebugOverlay"
import { LenisProvider, useLenis } from "./providers/LenisProvider"
import { detectPreferReducedEffects } from "./hooks/usePreferReducedEffects"
import { useI18n } from "./i18n/I18nContext"
import { isLocalizedPath } from "../lib/server/locales"
import { CursorLabel } from "./components/ui/CursorLabel"
import { LanguageOffer } from "./components/LanguageControls"

const HomeSections = lazy(() =>
  import("./components/home/HomeSections").then((m) => ({ default: m.HomeSections })),
)
const About = lazy(() => import("./components/About"))
const Work = lazy(() => import("./components/Work"))
const WorkCaseStudy = lazy(() => import("./components/WorkCaseStudy"))
const EtceteraStory = lazy(() => import("./components/EtceteraStory"))
const MedFarerStory = lazy(() => import("./components/MedFarerStory"))
const Team = lazy(() => import("./components/Team"))
const Contact = lazy(() => import("./components/Contact"))
const PrivacyPolicy = lazy(() => import("./components/PrivacyPolicy"))
const CookiePolicy = lazy(() => import("./components/CookiePolicy"))
const TermsOfService = lazy(() => import("./components/TermsOfService"))
const ServicesPage = lazy(() => import("./components/ServicesPage"))
const ToolStack = lazy(() => import("./components/ToolStack"))
const WhatsAppAgentPage = lazy(() => import("./components/agent/WhatsAppAgentPage"))
const Pricing = lazy(() => import("./components/Pricing"))
const ServiceLandingPage = lazy(() => import("./components/ServiceLandingPage"))
const NotFound = lazy(() => import("./pages/NotFound"))
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"))
const AdminPosts = lazy(() => import("./pages/admin/AdminPosts"))
const AdminEditor = lazy(() => import("./pages/admin/AdminEditor"))
const Blog = lazy(() => import("./pages/Blog"))
const BlogPost = lazy(() => import("./pages/BlogPost"))

function scheduleIdle(cb: () => void, timeout = 400): () => void {
  const ric = (window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    cancelIdleCallback?: (id: number) => void
  }).requestIdleCallback
  if (ric) {
    const id = ric(cb, { timeout })
    return () =>
      (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id)
  }
  const t = window.setTimeout(cb, 100)
  return () => clearTimeout(t)
}

const INTRO_SEEN_KEY = "ss-intro-seen"

/**
 * The intro plays once per browser session, on the homepage, on devices that can
 * afford it. Everywhere else (inner pages, return visits, phones and low-powered
 * computers) the page shows straight away, because a curtain there only delays
 * what the visitor came for.
 */
function shouldPlayIntro(pathname: string): boolean {
  if (pathname !== "/") return false
  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1") return false
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (detectPreferReducedEffects(reduced)) return false
    if (document.documentElement.classList.contains("fx-lite")) return false
    window.sessionStorage.setItem(INTRO_SEEN_KEY, "1")
  } catch {
    return false
  }
  return true
}

function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/")
}

function RouteFallback() {
  return (
    <div className="rf" role="status">
      <span className="rf-tiles" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      <span className="sr-only">Loading…</span>
    </div>
  )
}

function LazyRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>
}

const Home = memo(function Home() {
  const { mountStage } = useReveal()
  const [belowFold, setBelowFold] = useState(false)

  useEffect(() => {
    if (mountStage < 2) return
    return scheduleIdle(() => setBelowFold(true), 350)
  }, [mountStage])

  return (
    <>
      <HeroSection />
      {belowFold ? (
        <Suspense fallback={null}>
          <HomeSections />
        </Suspense>
      ) : null}
    </>
  )
})

function DeferredFooter() {
  const { mountStage } = useReveal()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (mountStage < 2) return
    return scheduleIdle(() => setReady(true), 500)
  }, [mountStage])

  if (!ready) return null
  return (
    <div className="cv-auto-footer">
      <Footer />
    </div>
  )
}

function AppContent() {
  const location = useLocation()
  const { locale } = useI18n()

  // The blog, case studies and legal pages exist in English only. From a
  // translated page they open at their English address with a full page load,
  // so they are never shown inside another language's layout.
  useEffect(() => {
    if (!locale) return
    const prefix = `/${locale}`
    const leave = (path: string) => window.location.assign(path)
    if (!isLocalizedPath(location.pathname, locale)) {
      leave(location.pathname + location.search + location.hash)
      return
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.origin !== window.location.origin) return
      if (a.pathname !== prefix && !a.pathname.startsWith(`${prefix}/`)) return
      const inner = a.pathname.slice(prefix.length) || '/'
      if (isLocalizedPath(inner, locale)) return
      e.preventDefault()
      e.stopPropagation()
      leave(inner + a.search + a.hash)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [locale, location.pathname, location.search, location.hash])
  const lenis = useLenis()
  const admin = isAdminPath(location.pathname)

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true })
      return
    }
    const id = requestAnimationFrame(() => window.scrollTo(0, 0))
    return () => cancelAnimationFrame(id)
  }, [location.pathname, lenis])

  useEffect(() => {
    syncDocumentSeoForPath(location.pathname)
  }, [location.pathname])

  useEffect(() => {
    captureAttribution()
    loadGoogleTag()
    return installLeadClickTracking()
  }, [])

  useEffect(() => {
    if (!import.meta.env.PROD) return
    const idle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined
    let id: number | undefined
    const run = () => trackPageView(location.pathname)
    if (idle) {
      id = idle(run, { timeout: 500 })
    } else {
      id = window.setTimeout(run, 150)
    }
    return () => {
      if (id) clearTimeout(id)
    }
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-page text-white">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {!admin ? <Navbar /> : null}
      {!admin ? <CursorLabel /> : null}
      {!admin ? <LanguageOffer /> : null}

      <main className="relative" id="main-content">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: admin ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            // Leaving is quick and plain, arriving eases out: the wait between pages is
            // the part people feel, so the old page clears in a sixth of a second.
            exit={{ opacity: 0, transition: { duration: admin ? 0.12 : 0.16, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: admin ? 0.15 : 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-screen"
            layout={false}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route
                path="/about"
                element={
                  <LazyRoute>
                    <About />
                  </LazyRoute>
                }
              />
              <Route
                path="/work"
                element={
                  <LazyRoute>
                    <Work />
                  </LazyRoute>
                }
              />
              <Route
                path="/work/medfarer"
                element={
                  <LazyRoute>
                    <MedFarerStory />
                  </LazyRoute>
                }
              />
              <Route
                path="/work/etcetera"
                element={
                  <LazyRoute>
                    <EtceteraStory />
                  </LazyRoute>
                }
              />
              <Route
                path="/work/:slug"
                element={
                  <LazyRoute>
                    <WorkCaseStudy />
                  </LazyRoute>
                }
              />
              <Route
                path="/team"
                element={
                  <LazyRoute>
                    <Team />
                  </LazyRoute>
                }
              />
              <Route
                path="/contact"
                element={
                  <LazyRoute>
                    <Contact />
                  </LazyRoute>
                }
              />
              <Route
                path="/privacy"
                element={
                  <LazyRoute>
                    <PrivacyPolicy />
                  </LazyRoute>
                }
              />
              <Route
                path="/cookies"
                element={
                  <LazyRoute>
                    <CookiePolicy />
                  </LazyRoute>
                }
              />
              <Route
                path="/terms"
                element={
                  <LazyRoute>
                    <TermsOfService />
                  </LazyRoute>
                }
              />
              <Route
                path="/services"
                element={
                  <LazyRoute>
                    <ServicesPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/services/:slug"
                element={
                  <LazyRoute>
                    <ServiceLandingPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/whatsapp-agent"
                element={
                  <LazyRoute>
                    <WhatsAppAgentPage />
                  </LazyRoute>
                }
              />
              <Route
                path="/pricing"
                element={
                  <LazyRoute>
                    <Pricing />
                  </LazyRoute>
                }
              />
              <Route
                path="/tool-stack"
                element={
                  <LazyRoute>
                    <ToolStack />
                  </LazyRoute>
                }
              />
              <Route
                path="/blog"
                element={
                  <LazyRoute>
                    <Blog />
                  </LazyRoute>
                }
              />
              <Route
                path="/blog/:slug"
                element={
                  <LazyRoute>
                    <BlogPost />
                  </LazyRoute>
                }
              />
              <Route
                path="/admin/login"
                element={
                  <LazyRoute>
                    <AdminLogin />
                  </LazyRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <LazyRoute>
                    <AdminPosts />
                  </LazyRoute>
                }
              />
              <Route
                path="/admin/new"
                element={
                  <LazyRoute>
                    <AdminEditor />
                  </LazyRoute>
                }
              />
              <Route
                path="/admin/edit/:id"
                element={
                  <LazyRoute>
                    <AdminEditor />
                  </LazyRoute>
                }
              />
              <Route
                path="*"
                element={
                  <LazyRoute>
                    <NotFound />
                  </LazyRoute>
                }
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {!admin ? <DeferredFooter /> : null}
      {!admin ? <ConsentBanner /> : null}
      <PerfDebugOverlay />
    </div>
  )
}

export default function App() {
  const { locale } = useI18n()
  const [playIntro] = useState(() => shouldPlayIntro(window.location.pathname))
  const [loaderMounted, setLoaderMounted] = useState(playIntro)
  const [loaderVisible, setLoaderVisible] = useState(playIntro)
  // Without the intro, start at stage 1: the page entrance runs on the next frames.
  const [mountStage, setMountStage] = useState<0 | 1 | 2 | 3>(() =>
    isAdminPath(window.location.pathname) ? 3 : playIntro ? 0 : 1,
  )
  useEffect(() => {
    if (!playIntro) document.documentElement.classList.add("no-intro")
  }, [playIntro])

  useEffect(() => {
    if (mountStage !== 1) return
    let raf2 = 0
    let stage3Timer = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setMountStage(2)
        stage3Timer = window.setTimeout(() => setMountStage(3), 60)
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      if (stage3Timer) clearTimeout(stage3Timer)
    }
  }, [mountStage])

  return (
    <Router
      basename={locale ? `/${locale}` : undefined}
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <LenisProvider>
        {loaderMounted && (
          <IntroLoader
            visible={loaderVisible}
            onExitStart={() => setMountStage((s) => (s === 0 ? 1 : s))}
            onExitComplete={() => {
              setLoaderVisible(false)
              setLoaderMounted(false)
              setMountStage((s) => (s === 0 ? 1 : s))
            }}
          />
        )}
        <RevealProvider mountStage={mountStage}>
          {/* inert while intro covers the UI — avoids focusable nodes under the overlay */}
          <div
            ref={(el) => {
              if (!el) return
              el.toggleAttribute('inert', loaderVisible)
            }}
          >
            <AppContent />
          </div>
        </RevealProvider>
      </LenisProvider>
    </Router>
  )
}
