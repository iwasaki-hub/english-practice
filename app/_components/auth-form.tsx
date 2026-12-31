"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, MailCheck } from "lucide-react";
import { createClient } from "../_lib/supabase/client";
import { useAccountEmail } from "../_lib/supabase/use-account-email";

const inputStyle = "mt-2 block min-h-12 w-full rounded-xl border border-[#becfc1] bg-white px-4 text-base font-normal outline-brand";
const actionStyle = "flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-5 font-semibold text-white hover:bg-[#144c3a] disabled:opacity-60";

function PasswordField({ signup, repeat = false }: { signup: boolean; repeat?: boolean }) {
  const [visible, setVisible] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const field = input.current;
    return () => {
      if (field) field.value = "";
      setVisible(false);
    };
  }, []);
  const id = repeat ? "confirm" : "password";
  const label = repeat ? "Confirm password" : "Password";
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <div className="relative">
        <input ref={input} required id={id} name={id} type={visible ? "text" : "password"}
          minLength={signup ? 8 : undefined} autoComplete={signup ? "new-password" : "current-password"}
          className={inputStyle + " pr-12"} aria-describedby={signup && !repeat ? "password-help" : undefined} />
        <button type="button" className="absolute inset-y-0 right-0 w-12 rounded-xl"
          aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {signup && !repeat && <p id="password-help" className="mt-1 text-sm text-[#526c60]">Use at least 8 characters.</p>}
    </div>
  );
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const account = useAccountEmail();
  const params = useSearchParams();
  const [notice, setNotice] = useState(params.get("confirmation") === "failed"
    ? "We couldn’t finish signing you in. If you confirmed your email, log in below. Otherwise, reopen the link in the browser you used to sign up."
    : "");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    if (signup && password !== fields.get("confirm")) {
      setNotice("Passwords don’t match. Please try again.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const { auth } = createClient();
      const { data, error } = signup
        ? await auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth/callback" } })
        : await auth.signInWithPassword({ email, password });
      if (error) {
        if (error.status === 429) setNotice("Too many attempts. Please wait a few minutes and try again.");
        else if (error.code === "email_not_confirmed") setNotice("Confirm your email before logging in.");
        else if (error.code === "weak_password") setNotice("Please choose a stronger password.");
        else if (!error.status || error.status >= 500) setNotice("The sign-in service is unavailable. Please try again later.");
        else setNotice(signup ? "Couldn’t create an account. Check your details or try logging in." : "Check your email and password and try again.");
      } else if (signup && !data.session) {
        setSentTo(email);
      } else {
        router.replace("/");
        router.refresh();
      }
    } catch {
      setNotice("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setNotice("");
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch {
      setNotice("Couldn’t log out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const heading = account ? "Your account" : sentTo ? "Check your email" : signup ? "Create an account" : "Welcome back";

  return (
    <main className="mx-auto my-5 w-[92%] max-w-md overflow-hidden rounded-3xl border border-[#dde4d9] bg-white wide:my-12">
      <div className="flex min-h-28 items-center justify-between gap-2 bg-[#e4efdf] px-5 py-5 sm:px-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight">{heading}</h1>
        {sentTo ? <MailCheck size={40} className="shrink-0 text-brand" /> :
          <div aria-hidden="true" className="h-20 w-20 shrink-0 bg-[url(/break.svg)] bg-contain bg-center bg-no-repeat sm:w-24" />}
      </div>
      <div className="space-y-5 p-5 sm:p-8">
        {account ? (
          <>
            <p className="wrap-anywhere">Signed in as <strong>{account}</strong></p>
            <button className={actionStyle} disabled={busy} onClick={logout}>Log out</button>
          </>
        ) : sentTo ? (
          <div role="status" className="space-y-4">
            <p className="wrap-anywhere">Check <strong>{sentTo}</strong> for a confirmation link. Open it in this browser. If you’re not signed in automatically, log in after confirming.</p>
            <Link href="/login" className={actionStyle}>Go to login</Link>
          </div>
        ) : (
          <>
            <form className="space-y-4" onSubmit={submit} method="post">
              <label className="block text-sm font-semibold">Email address
                <input required type="email" name="email" autoComplete="email" className={inputStyle} />
              </label>
              <PasswordField signup={signup} />
              {signup && <PasswordField signup repeat />}
              <button className={actionStyle} disabled={busy}>
                {busy ? "Please wait…" : signup ? "Create account" : "Log in"} <ArrowRight size={18} />
              </button>
            </form>
            <p className="text-center text-sm">
              {signup ? "Already have an account? " : "New to Phrase? "}
              <Link className="inline-block py-2 font-bold text-brand underline underline-offset-4" href={signup ? "/login" : "/signup"}>
                {signup ? "Log in" : "Sign up"}
              </Link>
            </p>
          </>
        )}
        {notice && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{notice}</p>}
      </div>
    </main>
  );
}
