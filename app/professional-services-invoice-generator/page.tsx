import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, TrendingUp, CheckCircle2, Rocket, ArrowRight, FileText, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Professional Services Invoice Generator | Invoice Studio",
  description: "Create high-end, branded invoices for your consulting business in seconds. Impress your clients with premium templates. Free to start, no credit card required.",
  alternates: {
    canonical: "/professional-services-invoice-generator",
  },
};

export default function ProfessionalServicesLandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600 rounded-full blur-[140px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      <div className="relative z-10">
        <Navbar />

        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-sm text-blue-400 font-medium">
            <Briefcase className="w-4 h-4" />
            Built for Consultants & Agencies
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight leading-[1.1]">
            <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
              Professional Services
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-200 bg-clip-text text-transparent">
              Invoice Generator
            </span>
          </h1>
          
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Your invoice is a reflection of your expertise. Impress your clients with premium, 
            branded PDF invoices generated in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="h-14 px-8 text-base shadow-2xl shadow-blue-500/30 w-full sm:w-auto">
              <Link href="/app">
                <Rocket className="w-5 h-5 mr-2" />
                Create Your First Invoice
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <span className="text-sm text-slate-500">Free forever plan available • No credit card required</span>
          </div>
        </section>

        {/* Value Props */}
        <section className="max-w-5xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
              <TrendingUp className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Look Premium</h3>
              <p className="text-sm text-slate-400">Add your company logo and custom brand colors to our Corporate and Elegant templates.</p>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
              <Clock className="w-8 h-8 text-purple-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Save Billable Hours</h3>
              <p className="text-sm text-slate-400">Stop manually typing client details. Our system remembers your clients, services, and rates.</p>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Get Paid Faster</h3>
              <p className="text-sm text-slate-400">Include clear payment terms and bank details automatically on every invoice.</p>
            </div>
          </div>
        </section>

        {/* Feature Section with Image Mockup */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Templates designed for professionals.</h2>
              <p className="text-lg text-slate-400 mb-6 leading-relaxed">
                Generic invoices don't cut it when you're billing for high-level consulting. 
                Choose from beautifully crafted templates that demand respect and get you paid.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-blue-500" /> Watermark-free PDF generation
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-blue-500" /> Multi-currency support
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-blue-500" /> Auto-calculation for hourly rates
                </li>
              </ul>
              <Button asChild size="lg" className="h-12 px-6">
                <Link href="/app">Try It For Free</Link>
              </Button>
            </div>
            <div className="flex-1 w-full">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900 shadow-2xl">
                 <div className="bg-slate-950 px-4 py-3 border-b border-white/10 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <img src="/app-preview.png" alt="Invoice Studio App" className="w-full opacity-80 hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof / Trust */}
        <section className="max-w-4xl mx-auto px-6 py-16 text-center">
            <div className="inline-flex items-center gap-1 mb-4 text-yellow-500">
                <Star className="w-5 h-5 fill-current" />
                <Star className="w-5 h-5 fill-current" />
                <Star className="w-5 h-5 fill-current" />
                <Star className="w-5 h-5 fill-current" />
                <Star className="w-5 h-5 fill-current" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">"The fastest invoicing tool I've ever used."</h2>
            <p className="text-slate-400">Join freelancers and consultants who have automated their billing workflow.</p>
        </section>

        {/* Final CTA */}
        <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-10"></div>
            <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-4">Ready to upgrade your billing?</h2>
                <p className="text-slate-400 mb-8 max-w-md mx-auto">
                Start generating professional invoices today. You can create up to 5 invoices a month for free.
                </p>
                <Button asChild size="lg" className="h-14 px-8 text-base shadow-2xl shadow-blue-500/30 hover:scale-105 transition-transform">
                <Link href="/app">
                    Create Free Invoice Now
                </Link>
                </Button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}