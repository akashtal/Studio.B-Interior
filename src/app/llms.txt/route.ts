import { services, steps } from "@/components/sections/Services";
import { getPosts, getProjects, liveContent } from "@/lib/content";
import { categories, paragraphs, projectsIn } from "@/lib/projects";
import { site } from "@/lib/site";

// /llms.txt: a plain-text summary of the studio for AI assistants (ChatGPT, Claude, Perplexity,
// Gemini) following the llms.txt convention: who the studio is, what it does, and links to the
// pages worth reading. Built from the same data as the site, so it never goes out of date.

export async function GET() {
  await liveContent(); // read the live projects and posts on each request, not the build-time copy
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const url = (path: string) => `${site.url}${path}`;
  const phones = site.phones.map((p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`).join(", ");

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is led by ${site.founder.name}, ${site.founder.jobTitle} (Council of Architecture registration ${site.coaRegistration}). The studio has completed ${site.stats.projects} projects over ${site.stats.years} years, based in ${site.address.city}, ${site.address.region}, and works across ${site.areaServed}.`,
    "",
    "## Contact",
    `- Address: ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}, India`,
    `- Phone / WhatsApp: ${phones}`,
    `- Email: ${site.email}`,
    `- Map: ${site.mapsUrl}`,
    `- Enquiry form: ${url("/contact")}`,
    "",
    "## Services",
    ...services.map((s) => `- ${s.title}: ${s.text}`),
    "",
    "## How a project works",
    ...steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    "",
    "## Main pages",
    `- [Home](${url("/")}): services, featured work, design cost calculator, reviews`,
    `- [About](${url("/about")}): the studio and its founder`,
    `- [Projects](${url("/projects")}): projects by category`,
    `- [Design cost guide](${url("/#cost-guide")}): instant estimate of the design fee by area and space type`,
    `- [Journal](${url("/blog")}): guides on planning, building and interiors in Northeast India`,
    `- [Contact](${url("/contact")})`,
    "",
    "## Projects",
    ...categories.flatMap((c) => {
      const list = projectsIn(projects, c).filter((p) => p.category === c);
      return list.length
        ? [`### ${c}`, ...list.map((p) => {
            const about = paragraphs(p.description)[0];
            return `- [${p.title}, ${p.location}](${url(`/projects/${p.slug}`)})${about ? `: ${about}` : ""}`;
          }), ""]
        : [];
    }),
    ...(posts.length
      ? ["## Journal articles", ...posts.map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)})${p.excerpt ? `: ${p.excerpt}` : ""}`), ""]
      : []),
  ];

  return new Response(lines.join("\n").replace(/\n{3,}/g, "\n\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
