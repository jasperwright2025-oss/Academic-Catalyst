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
  // Product cover images for the Selar card listings (29 Dec 2026), readable from selar.com.
  async headers() {
    return [{ source: "/selar/:file*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }];
  },
};

export default nextConfig;
