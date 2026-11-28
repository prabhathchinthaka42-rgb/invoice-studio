import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ProGuard({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  
  // 1. User Login වෙලා ඉන්නවද බලනවා
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?redirect=/tools");
  }

  // 2. User ගේ Plan එක Pro ද බලනවා
  const { data: company } = await supabase
    .from("companies")
    .select("plan")
    .eq("user_id", user.id)
    .maybeSingle();

  // Pro නෙවෙයි නම් ආයේ /tools එකටම යවනවා
  if (company?.plan !== "pro") {
    redirect("/tools");
  }

  return <>{children}</>;
}