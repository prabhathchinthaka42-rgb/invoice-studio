import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.invoice-studio.app";
  const currentDate = new Date().toISOString();

  // අපේ ප්‍රධාන පිටු
  const routes = ["", "/about", "/pricing", "/contact", "/blog", "/free-invoice-generator-for-freelancers", "/professional-services-invoice-generator"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: route === "" || route === "/blog" ? "weekly" : "monthly" as any,
    priority: route === "" ? 1.0 : route === "/pricing" || route.includes("invoice-generator") ? 0.9 : 0.8,
  }));

  // බ්ලොග් පෝස්ට් ඔක්කොම ඉබේම හදාගන්නවා
  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: currentDate,
    changeFrequency: "monthly" as any,
    priority: 0.7,
  }));

  return [...routes, ...blogRoutes];
}