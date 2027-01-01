/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a second copy of the site build and run beside the first.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    return [
      // The individual-learner tour was /students before it became the home
      // page; keep links already shared from that week working.
      { source: "/students", destination: "/", permanent: true },
      // Pages that went away with the old design. Temporary, so any of them can come back.
      ...[["/home", "/"], ["/v2", "/"], ["/new", "/"], ["/new/brand", "/"], ["/pricing", "/"], ["/cs-track", "/"], ["/ec-track", "/"], ["/cruxion-pulse", "/"], ["/glossary", "/faq"], ["/understanding-verification", "/faq"], ["/ai-native-curriculum", "/college"]].map(([source, destination]) => ({ source, destination, permanent: false })),
      {
        // Certificate verification lives in the platform app, but its URL is
        // printed on certificates and scanned by people who have never heard
        // of us — so it goes out on the brand domain, not an "app." subdomain
        // that reads as "log in here".
        //
        // A redirect rather than a rewrite, deliberately: a rewrite proxies the
        // app's HTML through this origin, so its /_next/static/* assets would be
        // requested from cruxion.in and 404 against this build. Making that work
        // needs an assetPrefix on the platform app plus a CSP here widened to
        // allow scripts and styles from app.cruxion.in — a real weakening of
        // this site's headers for a cosmetic gain in the address bar.
        source: "/verify/:code",
        destination: "https://app.cruxion.in/verify/:code",
        permanent: true,
      },
      // Job pages (Cruxion and partner companies) live in the platform app: they
      // post applications to the API, which this site's CSP deliberately does not
      // allow. Temporary redirects so the brand URL can move in-house later.
      { source: "/jobs", destination: "https://app.cruxion.in/jobs", permanent: false },
      { source: "/jobs/:slug", destination: "https://app.cruxion.in/jobs/:slug", permanent: false },
      { source: "/careers", destination: "https://app.cruxion.in/jobs", permanent: false },
      { source: "/careers/:slug", destination: "https://app.cruxion.in/jobs/:slug", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob:",
              "connect-src 'self' https://api.resend.com",
              "frame-ancestors 'none'",
            ].join("; "),
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
