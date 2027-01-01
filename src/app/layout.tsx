import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cruxion.in"),
  icons: {
    icon: "/cruxion-logo.png",
    shortcut: "/cruxion-logo.png",
    apple: "/cruxion-logo.png",
  },
  title: "Cruxion: the placement buddy who knows you",
  description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.",
  authors: [{ name: "Cruxion", url: "https://cruxion.in" }],
  openGraph: {
    title: "Cruxion: the placement buddy who knows you",
    description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.",
    url: "https://cruxion.in",
    siteName: "Cruxion",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cruxion: the placement buddy who knows you",
    description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "https://cruxion.in",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Cruxion",
  url: "https://cruxion.in",
  logo: "https://cruxion.in/cruxion-logo.png",
  description: "Crux remembers what you can solve and where you slip, then gives you the right next step. Coding and electronics for engineering students.",
  foundingLocation: "India",
  applicationCategory: "EducationalApplication",
  audience: {
    "@type": "EducationalAudience",
    educationalRole: "student",
    audienceType: "Engineering students",
  },
  sameAs: [
    "https://www.linkedin.com/company/cruxion/",
    "https://app.cruxion.in",
    "https://github.com/Cruxion15",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Cruxion",
  url: "https://cruxion.in",
  publisher: { "@type": "Organization", name: "Cruxion" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
