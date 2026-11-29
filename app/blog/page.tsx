import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BLOG_POSTS } from "@/lib/blog-data";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowRight, BookOpen } from "lucide-react";

export const metadata = {
  title: "Blog | Invoice Studio",
  description: "Tips, guides, and insights on freelancing, small business management, and invoicing.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600 rounded-full blur-[140px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600 rounded-full blur-[120px] opacity-10 pointer-events-none" />

      <div className="relative z-10">
        <Navbar />

        <div className="max-w-6xl mx-auto px-6 pt-20 pb-32">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-blue-500/30 text-blue-400 bg-blue-500/10">
              <BookOpen className="w-3.5 h-3.5 mr-2" />
              Resources & Guides
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              The Invoice Studio Blog
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Actionable insights, templates, and guides to help freelancers and small businesses get paid faster.
            </p>
          </div>

          {/* Blog Grid */}
          <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {BLOG_POSTS.map((post) => (
              <Card 
                key={post.slug} 
                className="bg-slate-900/50 backdrop-blur-sm border-slate-800 hover:border-slate-700 hover:bg-slate-800/50 transition-all duration-200 group flex flex-col"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2 text-xs text-blue-400 font-medium mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.date}
                  </div>
                  <h2 className="text-2xl font-bold text-white leading-tight group-hover:text-blue-300 transition-colors">
                    {post.title}
                  </h2>
                </CardHeader>
                
                <CardContent className="flex-1">
                  <p className="text-slate-400 leading-relaxed">
                    {post.description}
                  </p>
                </CardContent>

                <CardFooter className="pt-4 border-t border-slate-800/50 mt-auto">
                  <Link 
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center text-sm font-semibold text-white hover:text-blue-400 transition-colors"
                  >
                    Read full article
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </main>
        </div>

        <Footer />
      </div>
    </div>
  );
}