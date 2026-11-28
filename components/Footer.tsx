import Link from "next/link";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="col-span-1 md:col-span-2">
          <Link href="/" className="flex items-center gap-2 mb-4 group w-fit">
            <img 
              src="/logo.png" 
              alt="Invoice Studio" 
              className="h-10 w-auto object-contain opacity-80 group-hover:opacity-100 transition-opacity" 
            />
          </Link>
          <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
            Create professional invoices in seconds. Built for freelancers and small businesses who value their time.
          </p>
        </div>

        {/* Links Column 1 */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Product</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li>
              <Link href="/app" className="hover:text-white transition-colors">Invoice Generator</Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-white transition-colors">Extra Tools</Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            </li>
          </ul>
        </div>

        {/* Links Column 2 */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Company</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
        <p>© 2026 Invoice Studio. A product of <span className="text-slate-300 font-medium">ApexAI Company</span>.</p>
        <div className="flex items-center gap-1.5">
          <span>Built with</span>
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span>for creators</span>
        </div>
      </div>
    </footer>
  );
}