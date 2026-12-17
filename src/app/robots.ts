import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Search engines and AI assistants may read every public page; the admin stays private.
// The AI crawlers are named so it is explicit that the studio wants to be found and quoted in
// Google AI Overviews / Gemini, ChatGPT, Claude, Perplexity and Copilot answers.
const aiCrawlers = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: aiCrawlers, allow: "/", disallow },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
