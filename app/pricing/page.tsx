import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Crown, Zap, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing | Invoice Studio",
  description: "Simple, honest pricing. Start free with 5 invoices per month, or upgrade to Pro for unlimited invoices and premium features at just $5/month.",
  alternates: {
    canonical: "/pricing",
  },
};

const FREE_FEATURES = [
  { text: "5 invoices per month", included: true },
  { text: "Basic PDF export", included: true },
  { text: "Copy to clipboard", included: true },
  { text: "3 saved invoices", included: true },
  { text: "Company logo", included: false },
  { text: "Custom brand colors", included: false },
  { text: "Watermark-free invoices", included: true }, // Updated: We removed the watermark
  { text: "Tools tab access", included: false },
];

const PRO_FEATURES = [
  { text: "Unlimited invoices", included: true },
  { text: "Basic PDF export", included: true },
  { text: "Copy to clipboard", included: true },
  { text: "Unlimited saved invoices", included: true },
  { text: "Company logo", included: true },
  { text: "Custom brand colors", included: true },
  { text: "Watermark-free invoices", included: true },
  { text: "Tools tab access", included: true },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-purple-600 rounded-full blur-[140px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-0 right-1/3 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px] opacity-20 pointer-events-none" />

      <div className="relative z-10">
        <Navbar />

        {/* Hero */}
        <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
          <Badge variant="outline" className="mb-4 border-blue-500/30 text-blue-400 bg-blue-500/10">
            <Zap className="w-3.5 h-3.5 mr-2" />
            Simple Pricing
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
            <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
              Simple, honest,
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-200 bg-clip-text text-transparent">
              and affordable.
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Start free, upgrade when you need more. No hidden fees, no
            surprises — just a tool that works.
          </p>
        </section>

        {/* Pricing Cards */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* FREE PLAN */}
            <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-800 flex flex-col">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-white">Free</CardTitle>
                <CardDescription className="text-slate-400">Perfect for trying things out</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="mb-8">
                  <span className="text-5xl font-bold text-white">$0</span>
                  <span className="text-slate-400 ml-2">/ month</span>
                </div>
                <ul className="space-y-3">
                  {FREE_FEATURES.map((feature) => (
                    <li key={feature.text} className="flex items-start gap-3 text-sm">
                      <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${feature.included ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-500"}`}>
                        {feature.included ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      </span>
                      <span className={feature.included ? "text-slate-300" : "text-slate-500 line-through"}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full border-slate-700 text-white hover:bg-slate-800">
                  <Link href="/app">Start Free</Link>
                </Button>
              </CardFooter>
            </Card>

            {/* PRO PLAN */}
            <Card className="relative bg-slate-900/80 backdrop-blur-sm border-blue-500/30 flex flex-col shadow-2xl shadow-blue-500/10 overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <Crown className="w-24 h-24 text-blue-500" />
              </div>
              
              <CardHeader className="relative z-10">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold text-white">Pro</CardTitle>
                  <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
                    Most Popular
                  </Badge>
                </div>
                <CardDescription className="text-slate-400">For professionals & growing businesses</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 relative z-10">
                <div className="mb-8">
                  <span className="text-5xl font-bold text-white">$5</span>
                  <span className="text-slate-400 ml-2">/ month</span>
                </div>
                <ul className="space-y-3">
                  {PRO_FEATURES.map((feature) => (
                    <li key={feature.text} className="flex items-start gap-3 text-sm">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 bg-blue-500/20 text-blue-400">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="text-slate-200 font-medium">
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="relative z-10">
                <Button asChild className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-600/25 group">
                  <Link href="/app">
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade to Pro
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>

          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-6 pb-20">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center tracking-tight">
            Frequently asked questions
          </h2>

          <div className="space-y-4">
            {[
              {
                q: "What happens after 5 invoices on the Free plan?",
                a: "You can still view and download your existing invoices, but you'll need to upgrade to Pro to create new ones. Your data is never deleted.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes — Pro is a month-to-month subscription. Cancel anytime, and you'll keep Pro access until the end of your billing period.",
              },
              {
                q: "Is my data safe?",
                a: "Your invoice data stays in your browser by default. We don't sell or share your information with third parties.",
              },
              {
                q: "Do you offer refunds?",
                a: "Yes — if you're not satisfied within 14 days, we'll refund your Pro subscription, no questions asked.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit and debit cards through our secure payment provider. Payments are secure and encrypted.",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="group bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden hover:bg-slate-800/50 transition-colors"
              >
                <summary className="cursor-pointer px-6 py-4 font-medium flex justify-between items-center list-none text-white">
                  <span>{faq.q}</span>
                  <span className="text-slate-400 group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <div className="px-6 pb-4 text-sm text-slate-400 leading-relaxed border-t border-slate-800/50 pt-4 mt-2">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight">
            Still have questions?
          </h2>
          <p className="text-slate-400 mb-8">
            We're happy to help. Get in touch.
          </p>
          <Button asChild variant="outline" className="border-slate-700 text-white hover:bg-slate-800">
            <Link href="/contact">Contact Us</Link>
          </Button>
        </section>

        <Footer />
      </div>
    </div>
  );
}