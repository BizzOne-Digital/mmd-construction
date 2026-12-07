"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { api } from "@/lib/client-api";
import { passwordRule } from "@/lib/validation";
import { Logo } from "@/components/shared/Logo";
import { Spinner } from "@/components/ui/kit";

type Portal = "admin" | "customer";

export function AuthCard({ title, subtitle, children, portal }: { title: string; subtitle: string; children: React.ReactNode; portal: Portal }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-dark lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero/hero-desktop.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-dark via-navy-deep/90 to-navy/60" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo variant="light" className="h-14 w-[210px]" />
          <div>
            <span className="block h-1 w-14 bg-brand-red" />
            <h2 className="mt-6 max-w-md font-display text-4xl font-extrabold leading-tight">
              {portal === "admin" ? "Administration Portal" : "Trade Portal"}
            </h2>
            <p className="mt-4 max-w-md text-slate-300">
              {portal === "admin"
                ? "Manage website content, inquiries, trades, tenders, and bids in one place."
                : "View open tenders, download drawings and specifications, and submit your bids to MMD Construction."}
            </p>
          </div>
          <p className="text-xs text-slate-400">Secure access · MMD Construction</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-mist px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo className="h-12 w-[180px]" />
          </div>
          <div className="rounded-xl border border-line bg-white p-7 shadow-lift sm:p-9">
            <h1 className="font-display text-2xl font-extrabold text-navy-deep">{title}</h1>
            <p className="mt-1 text-sm text-muted">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy">
            <ArrowLeft className="size-4" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}

const loginForm = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });

export function LoginForm({ portal }: { portal: Portal }) {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState } = useForm<z.infer<typeof loginForm>>({ resolver: zodResolver(loginForm) });
  const forgot = useForm<{ email: string }>({ resolver: zodResolver(z.object({ email: z.string().email("Enter a valid email") })) });

  const onLogin = async (v: z.infer<typeof loginForm>) => {
    try {
      const res = await api<{ redirect: string }>("/api/auth/login", { body: { ...v, portal } });
      toast.success("Signed in");
      const next = params.get("next");
      router.replace(next && next.startsWith(portal === "admin" ? "/admin" : "/portal") ? next : res.redirect);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const onForgot = async (v: { email: string }) => {
    try {
      const res = await api<{ message: string }>("/api/auth/forgot-password", { body: v });
      toast.success(res.message);
      setMode("login");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (mode === "forgot") {
    return (
      <form onSubmit={forgot.handleSubmit(onForgot)} className="space-y-5" noValidate>
        <p className="text-sm text-muted">Enter your account email and we will send you a secure reset link.</p>
        <IconInput icon={<Mail className="size-4" />} label="Email address" id="forgot-email" error={forgot.formState.errors.email?.message}>
          <input id="forgot-email" type="email" autoComplete="email" className="field !pl-10" {...forgot.register("email")} />
        </IconInput>
        <button className="btn-navy w-full" disabled={forgot.formState.isSubmitting}>
          {forgot.formState.isSubmitting && <Spinner />} Send reset link
        </button>
        <button type="button" onClick={() => setMode("login")} className="w-full text-center text-sm font-semibold text-navy hover:underline">
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit(onLogin)} className="space-y-5" noValidate>
      {params.get("expired") && <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">Your session has expired. Please sign in again.</p>}
      <IconInput icon={<Mail className="size-4" />} label="Email address" id="email" error={formState.errors.email?.message}>
        <input id="email" type="email" autoComplete="username" className="field !pl-10" {...register("email")} />
      </IconInput>
      <IconInput icon={<Lock className="size-4" />} label="Password" id="password" error={formState.errors.password?.message}>
        <input id="password" type={show ? "text" : "password"} autoComplete="current-password" className="field !px-10" {...register("password")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </IconInput>
      <div className="flex justify-end">
        <button type="button" onClick={() => setMode("forgot")} className="text-sm font-semibold text-navy hover:underline">
          Forgot password?
        </button>
      </div>
      <button className="btn-red w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <Spinner />} Sign in
      </button>
      {portal === "customer" && <p className="text-center text-xs text-muted">Portal accounts are created by MMD Construction for active clients.</p>}
    </form>
  );
}

const resetForm = z
  .object({ password: passwordRule, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

export function ResetPasswordForm({ portal }: { portal: Portal }) {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";
  const { register, handleSubmit, formState } = useForm<z.infer<typeof resetForm>>({ resolver: zodResolver(resetForm) });
  const loginPath = portal === "admin" ? "/admin/login" : "/portal/login";

  if (!/^[a-f0-9]{64}$/.test(token)) {
    return (
      <div className="space-y-4 text-sm text-muted">
        <p>This link is invalid or incomplete. Please request a new link.</p>
        <Link href={loginPath} className="btn-navy w-full">
          Go to sign in
        </Link>
      </div>
    );
  }

  const onSubmit = async (v: z.infer<typeof resetForm>) => {
    try {
      await api("/api/auth/reset-password", { body: { token, password: v.password } });
      toast.success("Password saved. You can now sign in.");
      router.replace(loginPath);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <IconInput icon={<KeyRound className="size-4" />} label="New password" id="new-password" error={formState.errors.password?.message}>
        <input id="new-password" type="password" autoComplete="new-password" className="field !pl-10" {...register("password")} />
      </IconInput>
      <IconInput icon={<KeyRound className="size-4" />} label="Confirm password" id="confirm-password" error={formState.errors.confirm?.message}>
        <input id="confirm-password" type="password" autoComplete="new-password" className="field !pl-10" {...register("confirm")} />
      </IconInput>
      <p className="text-xs text-muted">At least 10 characters, including a letter and a number.</p>
      <button className="btn-red w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <Spinner />} Save password
      </button>
    </form>
  );
}

function IconInput({ icon, label, id, error, children }: { icon: React.ReactNode; label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">{icon}</span>
        {children}
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
