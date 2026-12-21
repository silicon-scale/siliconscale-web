import { defineConfig, type Plugin } from "vite";
import { LOCALES } from "./lib/server/locales";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from 'vite-plugin-pwa';
import { imagetools } from 'vite-imagetools';

/**
 * Plain `vite` (`pnpm dev`) serves `/api/*` as transformed TypeScript source,
 * which breaks `res.json()` in the blog/admin clients. Intercept those routes
 * with a clear JSON error; use `pnpm dev:full` (vercel dev) for real API handlers.
 */
function apiRoutesRequireVercelDev(): Plugin {
  return {
    name: 'api-routes-require-vercel-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0] ?? ''
        if (!pathname.startsWith('/api/')) {
          next()
          return
        }
        res.statusCode = 503
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(
          JSON.stringify({
            error:
              'API routes are unavailable under `pnpm dev` (Vite only). Stop that process and run `pnpm dev:full` so Vercel serves /api/*.',
          }),
        )
      })
    },
  }
}

// https://vitejs.dev/config/
/**
 * Each page's code lives in its own file, which the browser normally discovers
 * only after the main script has run. This adds a few lines to index.html that
 * start fetching the right page file straight away, in parallel with the main
 * script, so inner pages paint sooner.
 */
const ROUTE_ENTRIES: [pattern: string, source: string][] = [
  ["^/$", "components/home/HomeSections.tsx"],
  ["^/services$", "components/ServicesPage.tsx"],
  ["^/services/[^/]+$", "components/ServiceLandingPage.tsx"],
  ["^/work$", "components/Work.tsx"],
  ["^/work/[^/]+$", "components/WorkCaseStudy.tsx"],
  ["^/blog$", "pages/Blog.tsx"],
  ["^/blog/[^/]+$", "pages/BlogPost.tsx"],
  ["^/about$", "components/About.tsx"],
  ["^/team$", "components/Team.tsx"],
  ["^/contact$", "components/Contact.tsx"],
  ["^/whatsapp-agent$", "components/agent/WhatsAppAgentPage.tsx"],
];

/** Language folders, longest first, for the path check in the preload script. */
const LOCALE_CODES = [...LOCALES].sort((a, b) => b.length - a.length).join("|");

function routePreload(): Plugin {
  return {
    name: "ss-route-preload",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const chunks = Object.values(ctx.bundle).filter((c) => c.type === "chunk");
        const table: [string, string[], string[]][] = [];
        for (const [pattern, source] of ROUTE_ENTRIES) {
          const chunk = chunks.find(
            (c) => c.type === "chunk" && (c.facadeModuleId ?? "").replace(/\\/g, "/").endsWith(`/src/${source}`),
          );
          if (!chunk || chunk.type !== "chunk") continue;
          const css = Array.from(
            (chunk as unknown as { viteMetadata?: { importedCss?: Set<string> } }).viteMetadata?.importedCss ?? [],
          );
          table.push([pattern, [chunk.fileName], css]);
        }
        if (!table.length) return html;
        const script =
          `<script>(function(){try{var p=location.pathname.replace(/^\\/(${LOCALE_CODES})(?=\\/|$)/,"").replace(/\\/+$/,"")||"/",t=${JSON.stringify(table)};` +
          `for(var i=0;i<t.length;i++){if(new RegExp(t[i][0]).test(p)){` +
          `t[i][1].forEach(function(f){var l=document.createElement("link");l.rel="modulepreload";l.href="/"+f;document.head.appendChild(l)});` +
          `t[i][2].forEach(function(f){var l=document.createElement("link");l.rel="preload";l.as="style";l.href="/"+f;document.head.appendChild(l)});` +
          `break}}}catch(e){}})();</script>`;
        return html.replace("</head>", `  ${script}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    esbuild: {
      drop: ['console', 'debugger'],
    },
    rollupOptions: {
      output: {
        // Language files get a recognisable name so the offline cache can skip them.
        chunkFileNames: (chunk) =>
          (chunk.facadeModuleId ?? "").replace(/\\/g, "/").includes("/src/i18n/locales/")
            ? "assets/lang-[name]-[hash].js"
            : "assets/[name]-[hash].js",
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['framer-motion'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  plugins: [
    routePreload(),
    apiRoutesRequireVercelDev(),
    imagetools({
      // `?responsive` imports → AVIF+WebP variants at 800/1400/2000w consumed
      // by <OptimizedImage> as a <picture>. Plain imports are untouched.
      defaultDirectives: (url) => {
        if (url.searchParams.has('responsive')) {
          return new URLSearchParams('w=800;1400;2000&format=avif;webp&as=picture')
        }
        return new URLSearchParams()
      },
    }),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'android-chrome-192x192.png',
        'android-chrome-512x512.png',
        'site.webmanifest',
        'robots.txt',
        'llms.txt',
        'og-image.png',
      ],
      workbox: {
        // One language's text and fonts are fetched when that language is opened,
        // not stored on every visitor's device in advance.
        globIgnores: ['**/lang-*.js', '**/font-*.css', '**/node_modules/**/*', 'sw.js', 'workbox-*.js'],
        // Don't serve the SPA shell for API/meta routes (was causing React 404 on /sitemap.xml)
        navigateFallbackDenylist: [
          /^\/api\//,
          /\/sitemap\.xml$/i,
          /\/robots\.txt$/i,
          /\/llms\.txt$/i,
        ],
      },
      manifest: {
        name: 'SiliconScale',
        short_name: 'SiliconScale',
        description: 'Creative technology agency for modern digital experiences',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: 'android-chrome-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      }
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
