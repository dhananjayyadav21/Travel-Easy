const BASE_URL = "https://traveleasyhai.vercel.app";

export default function sitemap() {
  const staticRoutes = [
    { url: BASE_URL,                      priority: 1.0,  changeFrequency: "daily" },
    { url: `${BASE_URL}/available-rides`, priority: 0.9,  changeFrequency: "hourly" },
    { url: `${BASE_URL}/about`,           priority: 0.7,  changeFrequency: "monthly" },
    { url: `${BASE_URL}/contact`,         priority: 0.6,  changeFrequency: "monthly" },
    { url: `${BASE_URL}/help`,            priority: 0.6,  changeFrequency: "monthly" },
    { url: `${BASE_URL}/privacy`,         priority: 0.5,  changeFrequency: "yearly"  },
    { url: `${BASE_URL}/terms`,           priority: 0.5,  changeFrequency: "yearly"  },
    { url: `${BASE_URL}/login`,           priority: 0.5,  changeFrequency: "monthly" },
    { url: `${BASE_URL}/register`,        priority: 0.6,  changeFrequency: "monthly" },
    { url: `${BASE_URL}/offers`,          priority: 0.7,  changeFrequency: "weekly"  },
  ].map((r) => ({ ...r, lastModified: new Date() }));

  return staticRoutes;
}
