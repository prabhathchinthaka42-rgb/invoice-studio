"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { Menu, X, LayoutDashboard, LogOut, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Route වෙනස් වෙද්දී mobile menu එක auto close වෙන්න
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { name: "About", href: "/about" },
    { name: "Pricing", href: "/pricing" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group z-50">
          <img
            src="/logo.png"
            alt="Invoice Studio"
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* Desktop Center Links */}
        <div className="hidden md:flex gap-8 text-sm text-slate-400">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "hover:text-white transition-colors",
                pathname === link.href && "text-white font-medium"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Right side — Auth-aware */}
        <div className="hidden md:flex items-center gap-3">
          {loading ? (
            <div className="w-24 h-9 bg-white/5 rounded-lg animate-pulse" />
          ) : user ? (
            <>
              <Link
                href="/tools"
                className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Tools
              </Link>
              <Button asChild variant="secondary" className="gap-2">
                <Link href="/app">
                  <FileText className="w-4 h-4" />
                  Open App
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                <LogOut className="w-4 h-4 text-slate-400" />
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Button asChild>
                <Link href="/signup">Sign up</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center z-50">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-slate-950 border-b border-white/10 shadow-xl py-4 px-6 flex flex-col gap-4 animate-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-base text-slate-300 hover:text-white py-2 border-b border-white/5"
            >
              {link.name}
            </Link>
          ))}
          
          <div className="pt-4 flex flex-col gap-3">
            {user ? (
              <>
                <Link href="/tools" className="flex items-center gap-2 text-slate-300 py-2">
                  <LayoutDashboard className="w-5 h-5" /> Tools
                </Link>
                <Link href="/app" className="flex items-center gap-2 text-slate-300 py-2">
                  <FileText className="w-5 h-5" /> Open App
                </Link>
                <Button variant="destructive" onClick={handleLogout} className="w-full justify-start gap-2 mt-2">
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild className="w-full">
                  <Link href="/signup">Sign up</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}