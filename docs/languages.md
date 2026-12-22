# Languages

The site is written in English. Thirteen other versions live at their own
addresses: `/te`, `/hi`, `/ta`, `/en-gb`, `/fr`, `/es`, `/pt`, `/de`, `/nl`,
`/ar`, `/ur`, `/ja`, `/ko`. Ten pages are translated (see `LOCALIZED_PATHS` in
`lib/server/locales.ts`); the blog, case studies and legal pages are English only,
and their addresses under a language folder redirect to the English page.

## Where things are

| What | Where |
| --- | --- |
| Language list, names, direction, detection rules | `lib/server/locales.ts` |
| Text of each language (English string → translation) | `src/i18n/locales/<code>.json` |
| Fonts for non-Latin scripts | `src/i18n/fonts/font-<code>.css` |
| The layer that swaps text on the page | `src/i18n/dom.ts` |
| Headlines with a highlighted phrase | `src/i18n/Marked.tsx` |
| Titles, descriptions and crawler text per language | `public/i18n/<code>.json` (generated) |
| Language menu, footer picker, location offer | `src/components/LanguageControls.tsx` |
| Redirect and offer at the edge | `middleware.ts` (`languageRedirect`, `languageHint`) |

## Who sees which language

1. A language someone picked in the menu is remembered (cookie `ss-lang`) and always wins.
2. Otherwise the first language their device asks for: a phone set to Hindi opens `/hi`.
   Crawlers send no language, so they always get the address they asked for.
3. Location never redirects. In Andhra Pradesh, Telangana, Tamil Nadu, the Hindi
   belt and the countries listed in `COUNTRY_LOCALE`, visitors reading English are
   offered their language in a small bar. Closing it remembers English.

## Changing or adding text

1. Change the English in the component as usual.
2. Add the new English string and its translation to every `src/i18n/locales/*.json`.
3. `npm run i18n:check` confirms nothing is missing and no price was altered.
4. `node scripts/i18n-extract.mjs hi` (with `vite preview` running) lists any
   English text a page still shows.
5. `npm run prerender` rebuilds the crawler text (`-- --langs=hi,ta` for some only).

## Rules for translators

- Rupee amounts stay exactly as written (`₹2,999`, `₹12.8 lakh+`). The site
  converts them to the visitor's currency and can only find them in that form.
  Hindi, Tamil, Urdu and Telugu may use their own word for lakh.
- Western digits everywhere.
- Brand, product and client names stay in Latin letters; the plan names Care,
  Growth and Partner stay in English.
- A headline's highlighted phrase is marked `[[like this]]` and may sit anywhere
  in the translated sentence.
