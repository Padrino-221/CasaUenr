import type { Metadata, Viewport } from "next";
import { Nunito, Baloo_2 } from "next/font/google";
import { Providers } from "@/components/Providers";
import ScrollToTop from "@/components/site/ScrollToTop";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "500", "600", "700", "800"],
});

const baloo2 = Baloo_2({
  subsets: ["latin"],
  variable: "--font-baloo-2",
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  themeColor: "#1E67FC",
};

const description =
  "Christ Apostolic Students & Associates (CASA) at the University of Energy and Natural Resources, Sunyani — a vibrant Christian fellowship of students and associates. Find a church, join a ministry, follow the news, and give online.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CASA UENR | Christ Apostolic Students & Associates",
    template: "%s | CASA UENR",
  },
  description,
  applicationName: "CASA UENR",
  keywords: [
    "CASA UENR",
    "Christ Apostolic Church",
    "CASA",
    "university church",
    "Sunyani",
    "UENR",
    "Christian fellowship",
    "students",
    "campus church",
    "ministries",
  ],
  authors: [{ name: "CASA UENR" }],
  creator: "CASA UENR",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "CASA UENR",
    locale: "en_GH",
    title: "CASA UENR | Christ Apostolic Students & Associates",
    description,
    images: [
      {
        url: `${SITE_URL}/logo.png`,
        width: 1080,
        height: 1080,
        alt: "CASA UENR Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CASA UENR | Christ Apostolic Students & Associates",
    description,
    images: [`${SITE_URL}/logo.png`],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nunito.variable} ${baloo2.variable}`}>
      <body className="antialiased">
        <Providers>
          {children}
          <ScrollToTop />
        </Providers>
      </body>
    </html>
  );
}
