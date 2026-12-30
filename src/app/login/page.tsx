import { redirect } from "next/navigation";
import LoginForm from "@/features/auth/components/login-form";
import { getUser } from "@/features/auth/lib/auth";
import { supabaseConfig } from "@/shared/supabase/config";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getUser()) redirect("/dashboard");
  const params = await searchParams;
  return <LoginForm configured={Boolean(supabaseConfig())} confirmationError={params.error === "confirmation"} />;
}
