'use client'

import { LegalShell } from '@/components/ui/LegalShell'
import { openConsentSettings } from '@/lib/consent'

export default function CookiePolicy() {
  return (
    <LegalShell title="Cookie Policy" headingId="cookies-heading" lastUpdated="20 December 2026">
      <p>
        This page explains the cookies and similar technologies used on siliconscale.dev by SiliconScale Tech
        (Nellore, Andhra Pradesh, India), and how to change your choice at any time.
      </p>

      <h2>1. Our approach</h2>
      <p>
        Analytics cookies are off until you accept them. When you first visit, a banner offers <strong>Accept all</strong>{' '}
        or <strong>Necessary only</strong>, with Settings to choose each category; choosing necessary only is as easy as
        accepting. Until you accept, no analytics cookies are set and Microsoft Clarity is not loaded. We use Google
        Consent Mode: Google's tag loads on every visit but, without your consent, it stores nothing on your device
        and sends only cookieless signals (such as "a page was viewed" or "an enquiry was sent") that Google uses to
        estimate totals. We never allow advertising cookies or ad personalisation.
      </p>
      <p>
        <button type="button" onClick={openConsentSettings} className="underline underline-offset-4">
          Change your cookie settings
        </button>
      </p>

      <h2>2. What we use</h2>
      <h3>2.1 Essential (always on)</h3>
      <ul>
        <li>
          <strong>ss-consent</strong> (browser local storage, until you clear it): remembers your cookie choice and
          when you made it.
        </li>
        <li>
          <strong>Contact form timer</strong> (browser local storage): stops the contact form being sent many times
          in a row.
        </li>
        <li>
          <strong>ss-attr</strong> (browser session storage, this tab only, cleared when you close it): if you arrived
          from one of our Google ads or a tagged link, remembers the ad click ID and campaign tags. It's sent only if you
          send the contact form, and saved with your enquiry so we know which ad or post brought it.
        </li>
      </ul>

      <h3>2.2 Analytics (only with your consent)</h3>
      <ul>
        <li>
          <strong>Google Analytics 4</strong>, by Google: cookies <code>_ga</code> and <code>_ga_*</code> (up to 2
          years). Used to count visits and see which pages, buttons and forms people use. IP addresses are not stored
          by Google Analytics 4.
        </li>
        <li>
          <strong>Microsoft Clarity</strong>, by Microsoft: cookies <code>_clck</code> (1 year), <code>_clsk</code>{' '}
          (1 day), and Microsoft's <code>CLID</code> and <code>MUID</code> (1 year). Used for heatmaps and anonymous
          session replays that show where pages confuse people. Text you type into forms is masked.
        </li>
        <li>
          <strong>Google Ads conversion counting</strong>, by Google: when you send our contact form or tap a
          WhatsApp, phone or email link, we tell Google Ads that an enquiry happened, so we can see whether our ads
          bring enquiries. Nothing you type in the form and none of your contact details are sent. Ad storage always
          stays off, so it sets no advertising cookies; the ad click ID travels in the page address instead. Without
          your consent this is a cookieless signal only.
        </li>
      </ul>
      <p>We don't use advertising or social-media tracking cookies.</p>

      <h2>3. What we do with analytics data</h2>
      <p>
        We look at totals and patterns: which pages bring enquiries, where visitors leave, and whether changes help.
        We don't use analytics to identify you, and we don't sell it. Google and Microsoft process this data under
        their own terms and may process it outside India.
      </p>

      <h2>4. Changing or withdrawing consent</h2>
      <p>
        Use "Cookie settings" at the bottom of every page, or the button above. If you withdraw consent, we stop
        loading analytics and remove the analytics cookies we can reach. You can also clear cookies in your browser
        settings.
      </p>

      <h2>5. Contact</h2>
      <p>
        Questions about cookies or your data: <a href="mailto:contact@siliconscale.dev">contact@siliconscale.dev</a>.
        See also our <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalShell>
  )
}
