/** @type {import('next').NextConfig} */
const nextConfig = {
  // Old /services/ addresses for the free tools, still linked from earlier blog
  // posts and shared links. The tools live at /tools/.
  async redirects() {
    const tools = ["topic-validator", "smart-objectives", "literature-review", "methodology"];
    return tools.map((t) => ({
      source: `/services/${t}`,
      destination: `/tools/${t}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
