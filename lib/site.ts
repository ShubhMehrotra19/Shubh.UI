/** Facts the pages share. */
export const site = {
  name: "Crescent UI",
  url: process.env.NEXT_PUBLIC_SITE_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  description: "React and Tailwind CSS components that become code in your own project, with notes your AI tools can read.",
  repository: "https://github.com/ShubhMehrotra19/Shubh.UI",
  maker: {
    name: "Shubh Mehrotra",
    links: [
      { label: "Portfolio", href: "https://shubh-portfolio-delta.vercel.app/" },
      { label: "GitHub", href: "https://github.com/ShubhMehrotra19/" },
      { label: "Instagram", href: "https://www.instagram.com/who.isshubh/" },
      { label: "X", href: "https://twitter.com/ShubhMehro40210" },
    ],
  },
};
