/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',            // static site -> works on Firebase Hosting (free Spark plan)
  trailingSlash: true,         // each route exports as a folder/index.html
  images: { unoptimized: true },
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
};
module.exports = nextConfig;
