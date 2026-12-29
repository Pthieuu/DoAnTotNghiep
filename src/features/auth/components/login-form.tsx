"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/shared/ui/icon";
import { useState, type FormEvent } from "react";

const highlights = [
  { icon: "psychology", title: "AI Adaptive Simulation", badge: "CV×JD", detail: "In-depth questions based on your resume and the target company's JD, just like the real interview." },
  { icon: "groups", title: "Real-time Voice Keigo", badge: "Feedback & Keigo", detail: "Real-time correction of speaking speed (mora/s) and Keigo usage via voice analysis." },
  { icon: "fact_check", title: "Enterprise Benchmarking", badge: "Japan Standards", detail: "Predicts your pass rate based on the hiring standards of major Japanese IT companies." },
] as const;

export default function LoginForm({ configured, confirmationError }: { configured: boolean; confirmationError: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "forgot_password" | "verify_otp">("login");
  const [resetEmail, setResetEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(confirmationError ? "This confirmation link is invalid or expired. Please sign in or request a new confirmation by registering again." : "");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    setNotice("");
    try {
      if (mode === "forgot_password") {
        const email = form.get("email") as string;
        const response = await fetch(`/api/auth/reset-password`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const result = await response.json();
        if (!response.ok) setError(result.error || "Unable to send reset code.");
        else {
          setNotice("Verification code sent to your email.");
          setResetEmail(email);
          setMode("verify_otp");
        }
      } else if (mode === "verify_otp") {
        const response = await fetch(`/api/auth/update-password-otp`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail, otp: form.get("otp"), password: form.get("password") }),
        });
        const result = await response.json();
        if (!response.ok) setError(result.error || "Unable to update password.");
        else {
          router.replace("/dashboard");
          router.refresh();
          return;
        }
      } else {
        const response = await fetch(`/api/auth/${mode}`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.get("email"), password: form.get("password"), name: form.get("name") }),
        });
        const result = await response.json();
        if (!response.ok) setError(result.error || "Unable to sign in. Please try again.");
        else if (result.redirect) { router.replace("/dashboard"); router.refresh(); return; }
        else setNotice(result.message);
      }
    } catch { setError("Cannot connect. Check your connection and try again."); }
    setPending(false);
  }
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function showMockNotice() {
    setNotice("This feature is not connected yet. Please use email and password.");
  }

  function handleForgotPassword() {
    setMode("forgot_password");
    setError("");
    setNotice("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-3 py-4 sm:px-8 sm:py-16">
      <div className="grid w-full max-w-[1140px] overflow-hidden rounded-lg bg-white shadow-[0_16px_28px_-12px_rgba(15,23,42,0.28)] md:grid-cols-[5fr_7fr]">
        <aside className="order-2 flex flex-col bg-[linear-gradient(115deg,#14294b_0%,#061432_55%,#122749_100%)] p-7 text-white sm:p-10 md:order-none">
          <Link href="/" className="mb-5 flex w-fit items-center gap-2.5" aria-label="Aizuchi.AI — Home">
            <svg aria-hidden="true" viewBox="0 0 36 40" fill="none" className="h-10 w-9 shrink-0">
              <rect x="2" y="4" width="32" height="32" rx="8" fill="#1b2a4a" />
              <path d="M10 24L18 10L26 24" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M13 19.5H23" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="25" cy="12" r="3.5" fill="#ef4444" />
              <path d="M22 27C24.5 29 27.5 29 30 27" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>
              <span className="block text-xl font-semibold tracking-tight">Aizuchi.AI</span>
              <span className="block text-[10px] tracking-wider text-slate-400">AI Japanese Interview Trainer</span>
            </span>
          </Link>

          <span className="mb-6 w-fit rounded-full bg-white/5 px-2 py-1 text-[10px] tracking-wider text-teal-200">
            <span className="mr-1 inline-block size-1.5 rounded-full bg-teal-300" />
            VKU &amp; VN Engineers Career Fast-Track
          </span>
          <h1 className="text-[28px] leading-snug font-bold tracking-tight lg:text-[32px]">
            Paving the <span className="text-blue-200">shortest route</span><br />
            to a Japanese IT job offer.
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
            An AI interview simulator for IT professionals. Real-time scoring for honorific errors, missing particles, and logical structure.
          </p>

          <div className="my-6 space-y-3">
            {highlights.map((item, index) => (
              <div key={item.title} className="flex items-start gap-3 rounded-sm bg-white/5 p-2.5">
                <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center align-middle rounded-sm p-1.5 text-[22px] ${index === 1 ? "bg-teal-900/50 text-teal-300" : "bg-blue-300/25 text-blue-200"}`}><Icon name={item.icon} /></span>
                <div>
                  <h2 className="text-sm leading-6 font-semibold text-slate-200">
                    {item.title}{" "}
                    <span className={`whitespace-nowrap rounded-sm px-1 py-0.5 text-[9px] font-medium ${index === 1 ? "bg-teal-900/50 text-teal-200" : "bg-blue-300/20 text-blue-200"}`}>{item.badge}</span>
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <figure className="mt-auto rounded-sm bg-white/5 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span aria-label="5 out of 5 stars" className="text-sm tracking-[3px] text-blue-200">★★★★★</span>
              <span className="rounded-sm bg-teal-950 px-2 py-0.5 text-[10px] text-teal-200">Proven Track Record</span>
            </div>
            <blockquote className="text-xs leading-relaxed italic text-slate-200">
              &ldquo;Aizuchi.AI helped me pass Rakuten &amp; LINE Yahoo technical interviews with complete confidence!&rdquo;
            </blockquote>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="flex items-center gap-1.5"><span className="flex size-6 items-center justify-center rounded-full bg-blue-200 text-sm font-bold text-primary">H</span>Phạm Trung Hiếu</span>
              <span className="text-[10px] tracking-wide text-slate-400">VKU IT • JLPT N2</span>
            </figcaption>
          </figure>
        </aside>

        <section aria-labelledby="login-heading" className="order-1 flex flex-col p-6 sm:p-10 md:order-none">


          <div className="mx-auto w-full max-w-[440px]">
            <h2 id="login-heading" className="text-2xl font-bold text-primary">
              {mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : mode === "forgot_password" ? "Reset Password" : "Enter Verification Code"}
            </h2>
            <p className="mt-2 text-[13px] text-on-surface-variant">
              {mode === "forgot_password" ? "Enter your email and we will send you a verification code." : mode === "verify_otp" ? "Enter the verification code sent to your email and your new password." : "Enter your credentials to access your interview workspace."}
            </p>

            {!configured && <p role="status" className="mt-5 rounded bg-amber-50 p-3 text-xs text-amber-900">Supabase setup is required. Add your project URL and publishable key to .env.local, then restart the app. See docs/supabase-setup.md.</p>}

            {(mode === "login" || mode === "signup") && (
              <>
                <div className="mt-4 grid grid-cols-1 gap-2">
                  <a href="/api/auth/google" className="flex items-center justify-center gap-1.5 rounded-sm bg-surface-container py-2 text-xs font-medium hover:bg-surface-container-high transition-colors">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0">
                      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" />
                      <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.61 0-4.83-1.76-5.62-4.13H3.04v2.59A10 10 0 0 0 12 22Z" />
                      <path fill="#FBBC05" d="M6.38 13.92a6 6 0 0 1 0-3.84V7.49H3.04a10 10 0 0 0 0 9.02l3.34-2.59Z" />
                      <path fill="#EA4335" d="M12 5.95c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.96 5.49l3.34 2.59A5.98 5.98 0 0 1 12 5.95Z" />
                    </svg>Continue with Google
                  </a>
                </div>

                <div className="my-4 flex items-center gap-3 text-[10px] text-on-surface-variant"><span className="h-px flex-1 bg-surface-container" />Or continue with email<span className="h-px flex-1 bg-surface-container" /></div>
              </>
            )}

            <form onSubmit={submit} className="space-y-3" aria-busy={pending}>
              <fieldset disabled={pending || !configured} className="space-y-3 disabled:opacity-60">
                {mode === "signup" && <div><label htmlFor="name" className="mb-1 block text-[11px] text-primary">Full name</label><input id="name" name="name" autoComplete="name" required minLength={2} maxLength={80} className="w-full rounded-sm bg-surface-container-low p-3 text-[13px]" /></div>}
                {(mode !== "verify_otp") && (
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]"><label htmlFor="email" className="text-primary">Email Address</label></div>
                    <div className="relative">
                      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center align-middle pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-outline"><Icon name="mail" /></span>
                      <input id="email" name="email" type="email" maxLength={254} autoComplete="email" placeholder="hieu.pham@vku.udn.vn" required className="w-full rounded-sm bg-surface-container-low py-3 pr-3 pl-10 text-[13px] outline-offset-2 placeholder:text-outline focus:outline-2 focus:outline-secondary" />
                    </div>
                  </div>
                )}
                {mode === "verify_otp" && (
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <label htmlFor="otp" className="text-primary">Verification Code</label>
                      <button type="button" onClick={handleForgotPassword} className="text-[10px] text-secondary hover:underline">Resend or change email</button>
                    </div>
                    <div className="relative">
                      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center align-middle pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-outline"><Icon name="pin_invoke" /></span>
                      <input id="otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="Enter verification code" required className="w-full rounded-sm bg-surface-container-low py-3 pr-3 pl-10 text-[13px] outline-offset-2 placeholder:text-outline focus:outline-2 focus:outline-secondary tracking-widest" />
                    </div>
                  </div>
                )}
                {mode !== "forgot_password" && (
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]"><label htmlFor="password" className="text-primary">{mode === "verify_otp" ? "New Password" : "Password"}</label>{mode === "login" && <button type="button" onClick={handleForgotPassword} className="text-[10px] text-secondary hover:underline">Forgot your password?</button>}</div>
                    <div className="relative">
                      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center align-middle pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-outline"><Icon name="lock" /></span>
                      <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : mode === "verify_otp" ? "new-password" : "current-password"} minLength={(mode === "signup" || mode === "verify_otp") ? 12 : undefined} maxLength={128} placeholder="••••••••••••" required className="w-full rounded-sm bg-surface-container-low py-3 pr-11 pl-10 text-[13px] outline-offset-2 placeholder:text-outline focus:outline-2 focus:outline-secondary" />
                      <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-2 z-10 flex size-8 -translate-y-1/2 items-center justify-center text-outline hover:text-primary transition-colors cursor-pointer"><span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center align-middle text-[18px]"><Icon name={showPassword ? "visibility_off" : "visibility"} /></span></button>
                    </div>
                  </div>
                )}
                <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-sm bg-primary py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-primary-container">{pending ? "Please wait…" : mode === "signup" ? "Create Account" : mode === "forgot_password" ? "Send Verification Code" : mode === "verify_otp" ? "Update Password" : "Sign In to Workspace"}<span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center align-middle text-[18px]"><Icon name="arrow_forward" /></span></button>
                {(mode === "signup" || mode === "verify_otp") && <p className="text-xs text-on-surface-variant">Use at least 12 characters.</p>}
              </fieldset>
              {error && <p role="alert" className="text-sm text-error">{error}</p>}
            </form>

            <p className="mt-7 text-center text-xs text-on-surface-variant">
              {(mode === "forgot_password" || mode === "verify_otp") ? "Remembered your password? " : mode === "login" ? "New to Aizuchi.AI? " : "Already have an account? "}
              <button type="button" disabled={pending} onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setNotice(""); }} className="font-semibold text-secondary hover:underline">
                {(mode === "forgot_password" || mode === "verify_otp") ? "Back to Sign In" : mode === "login" ? "Create an Account" : "Sign In"}
              </button>
            </p>
            <p role="status" className="mt-3 text-center text-xs text-secondary">{notice}</p>
          </div>
          <p className="mx-auto mt-auto max-w-[510px] pt-7 text-center text-[10px] leading-relaxed tracking-wide text-on-surface-variant">Your account is managed by Supabase Auth. Interview statistics and reports currently use sample data.</p>
        </section>
      </div>
    </main>
  );
}
