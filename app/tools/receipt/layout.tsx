import { Suspense } from "react";
import ProGuard from "@/components/tools/ProGuard";

export default function QuoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Verifying access...</div>}>
      <ProGuard>{children}</ProGuard>
    </Suspense>
  );
}