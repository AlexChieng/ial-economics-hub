/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages 部署在子路径下时需要 basePath（zai.site 根域名不需要）
  basePath: process.env.NEXT_BASEPATH || "",
};

export default nextConfig;
