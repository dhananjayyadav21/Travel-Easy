import "@/style/globals.css";
import Navbar from "./Navbar/page";
import { Toaster } from "react-hot-toast";

import GoogleMapsProvider from "@/components/GoogleMapsProvider";

import PushNotificationSetup from "@/components/PushNotificationSetup";

const BASE_URL = "https://traveleasyhai.vercel.app";

export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "TravelEasyHai | Affordable Seat Sharing & Carpooling in India",
    template: "%s | TravelEasyHai",
  },
  description:
    "TravelEasyHai is India's most affordable carpooling platform. Book intercity ride-sharing seats, save money, and travel smart. Starting at just ₹4/km.",
  keywords: [
    "carpooling india", "ride sharing india", "intercity cab sharing",
    "affordable travel india", "seat booking india", "mumbai pune carpool",
    "delhi jaipur ride share", "travel easy hai", "traveleasyhai",
    "shared cab booking", "cheap intercity travel",
  ],
  authors: [{ name: "TravelEasyHai", url: BASE_URL }],
  creator: "TravelEasyHai",
  publisher: "TravelEasyHai",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "TravelEasyHai",
    title: "TravelEasyHai | Affordable Seat Sharing & Carpooling in India",
    description:
      "India's most affordable carpooling platform. Book intercity ride-sharing seats, save money, and travel smart. Starting at just ₹4/km.",
    images: [
      {
        url: "/images/logo.png",
        width: 512,
        height: 512,
        alt: "TravelEasyHai Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "TravelEasyHai | Affordable Carpooling in India",
    description: "Book intercity ride-sharing seats at just ₹4/km. Travel smart with TravelEasyHai.",
    images: ["/images/logo.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/images/logo.png", type: "image/png" },
    ],
    apple: "/images/logo.png",
    shortcut: "/favicon.svg",
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: BASE_URL,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-sans">
        <GoogleMapsProvider>
          <PushNotificationSetup />
          <Navbar />
          <main className="flex-1 md:pt-14">
            {children}
          </main>

<Toaster
            position="top-center"
            toastOptions={{
              style: { background: "#1e1b4b", color: "#fff", borderRadius: "12px", fontSize: "14px", fontWeight: "600" },
              success: { iconTheme: { primary: "#4ade80", secondary: "#fff" }, duration: 2500 },
              error:   { iconTheme: { primary: "#f87171", secondary: "#fff" }, duration: 3000 },
            }}
          />
        </GoogleMapsProvider>
      </body>
    </html>
  );
}
