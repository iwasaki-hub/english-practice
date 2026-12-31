import { Suspense } from "react";
import AuthForm from "../_components/auth-form";

export const metadata = { title: "Sign up | Phrase" };

export default function SignupPage() {
  return <Suspense fallback={<p className="p-6">Loading…</p>}><AuthForm mode="signup" /></Suspense>;
}
