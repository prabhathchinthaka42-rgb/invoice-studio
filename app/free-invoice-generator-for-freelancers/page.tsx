import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Rocket, Zap, Lock, FileText, CheckCircle2, ArrowRight, UserCheck, Clock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Invoice Generator for Freelancers | Invoice Studio",
  description: "Stop wasting hours on admin. Set up your business details once and generate professional PDF invoices in seconds. Free to start, no credit card required.",
  alternates: {
    canonical: "/free-invoice-generator-for-freelancers",
  },
};

export default function FreelancerLandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-600 rounded-full blur-[140px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      <div className="relative z-10">
        <Navbar />

        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-sm text-blue-400 font-medium">
            <UserCheck className="w-4 h-4" />
            Built specifically for Freelancers
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight leading-[1.1]">
            <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
              Free Invoice Generator
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-200 bg-clip-text text-transparent">
              for Freelancers
            </span>
          </h1>
          
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop wasting hours on admin work. Set up your business details once, 
            and generate professional PDF invoices in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="h-14 px-8 text-base shadow-2xl shadow-blue-500/30 w-full sm:w-auto">
              <Link href="/app">
                <Rocket className="w-5 h-5 mr-2" />
                Create Your First Invoice
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <span className="text-sm text-slate-500">Free to start • No credit card required</span>
          </div>
        </section>

        {/* The Problem Section */}
        <section className="max-w-4xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why traditional invoicing sucks for freelancers</h2>
            <p className="text-slate-400">You didn't become a freelancer to spend hours formatting Word documents.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
              <Clock className="w-8 h-8 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Wasting Time</h3>
              <p className="text-sm text-slate-400">Re-typing your bank details, company address, and client info for every single invoice.</p>
            </div>
            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
              <FileText className="w-8 h-8 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ugly Templates</h3>
              <p className="text-sm text-slate-400">Using messy Excel sheets or outdated Word templates that make your business look amateur.</p>
            </div>
            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
              <ShieldCheck className="w-8 h-8 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Privacy Concerns</h3>
              <p className="text-sm text-slate-400">Uploading your client data to bloated software that you don't really trust.</p>
            </div>
          </div>
        </section>

        {/* The Solution Section */}
        <section className="max-w-5xl mx-auto px-6 py-20 bg-slate-900/50 border-y border-white/5">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The Invoice Studio Advantage</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Set up once. Generate in seconds. The fastest way to get paid.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Lightning Fast</h3>
              <p className="text-slate-400 text-sm">Our "Set up once" technology remembers your clients and services. Generate a PDF in under 10 seconds.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">6 Premium Templates</h3>
              <p className="text-slate-400 text-sm">Choose from Classic, Modern, Minimal, Corporate, Creative, or Elegant. Look like a pro agency.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/20">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3">Privacy First</h3>
              <p className="text-slate-400 text-sm">Your business data is secure. We don't sell your info, and you have full control over your client data.</p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-4xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold mb-12">How it works</h2>
          <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold mb-4 border border-slate-700">1</div>
              <h4 className="font-semibold mb-2">Add your details</h4>
              <p className="text-sm text-slate-400 max-w-[200px]">Enter your company info, bank details, and logo once.</p>
            </div>
            <div className="hidden md:block w-16 h-px bg-slate-700"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold mb-4 border border-slate-700">2</div>
              <h4 className="font-semibold mb-2">Add Client & Items</h4>
              <p className="text-sm text-slate-400 max-w-[200px]">Select a saved client and add your line items.</p>
            </div>
            <div className="hidden md:block w-16 h-px bg-slate-700"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold mb-4 border border-slate-700">3</div>
              <h4 className="font-semibold mb-2">Download PDF</h4>
              <p className="text-sm text-slate-400 max-w-[200px]">Hit download and get a professional, watermark-free PDF.</p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
          <div className="bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-white/10 rounded-3xl p-12">
            <h2 className="text-3xl font-bold mb-4">Ready to save hours on invoicing?</h2>
            <p className="text-slate-300 mb-8 max-w-md mx-auto">
              Join freelancers who look more professional and get paid faster with Invoice Studio.
            </p>
            <Button asChild size="lg" className="h-14 px-8 text-base shadow-2xl shadow-blue-500/30 hover:scale-105 transition-transform">
              <Link href="/app">
                Start Creating Free Invoices
              </Link>
            </Button>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}