import type { MetadataRoute } from "next"
import { pages, siteSuggestions } from "routing/base/routes"

export const dynamic = "force-static"

const BASE_URL = "https://mnarulabuilds.github.io/AlgoLens"

/** Generated from the route registry so it never drifts from the app. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...pages.map((category) => ({
      url: `${BASE_URL}/${category.topic}/`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...siteSuggestions.map((site) => ({
      url: `${BASE_URL}${site.route}/`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
