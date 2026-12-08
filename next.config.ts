import type { NextConfig } from "next";

/**
 * Content-Security-Policy. Die Seite lädt Schriften, Skripte und Bilder vom
 * eigenen Server; die Statistik läuft über den Rewrite /stats (siehe unten)
 * und zählt damit ebenfalls als 'self'. Next.js braucht für seine
 * Start-Skripte 'unsafe-inline'; eine Nonce-Lösung würde jede Seite dynamisch
 * machen und ist hier bewusst nicht gewählt.
 * In der Entwicklung braucht React zusätzlich 'unsafe-eval'.
 */
const isDev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        // www.schwabenspart.com dauerhaft auf die Hauptadresse leiten.
        source: "/:path*",
        has: [{ type: "host", value: "www.schwabenspart.com" }],
        destination: "https://schwabenspart.com/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/stats/:path*",
        destination: "https://cloud.umami.is/:path*",
      },
    ];
  },
};

export default nextConfig;
