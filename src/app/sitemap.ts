import { MetadataRoute } from "next";

const PAGES: [string, number][] = [["", 1], ["/college", 0.9], ["/faq", 0.7], ["/team", 0.6], ["/verify", 0.5], ["/privacy", 0.3], ["/terms", 0.3]];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([p, priority]) => ({ url: `https://cruxion.in${p}`, lastModified: new Date(), changeFrequency: "monthly", priority }));
}
