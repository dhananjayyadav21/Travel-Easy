const BASE_URL = "https://traveleasyhai.vercel.app";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/available-rides", "/about", "/contact", "/help", "/offers", "/privacy", "/terms", "/login", "/register"],
        disallow: [
          "/admin/",
          "/api/",
          "/traveler-dashboard",
          "/provider-dashboard",
          "/provider-earnings",
          "/providertrips",
          "/travelertrips",
          "/booktrips/",
          "/profile",
          "/settings",
          "/wallet",
          "/notifications",
          "/tracking/",
          "/navigate/",
          "/onboarding",
          "/verifyemail",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
