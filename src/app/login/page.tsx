"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Pizza } from "lucide-react";
import { toast } from "sonner";

import { api, dashboardPathForRole, safeNextPath } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectAfterLogin = async () => {
    if (nextPath) {
      router.push(nextPath);
      return;
    }

    try {
      const { json } = await api.get<{
        data?: { user: SessionUser };
      }>("/api/profile");
      const role = json?.data?.user?.role;
      router.push(dashboardPathForRole(role));
    } catch {
      router.push("/dashboard/customer");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError) {
        setError(authError.message || "Sign in failed. Please try again.");
        toast.error(authError.message || "Sign in failed.");
        return;
      }

      toast.success("Welcome back to PizzaHub!");
      await redirectAfterLogin();
    } catch {
      setError("Unable to connect to the server. Please try again.");
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath ?? "/",
      });
      if (authError) {
        setError(
          authError.message ||
            "Google sign-in is not available right now. Please use email instead.",
        );
        toast.error("Google sign-in is not available right now.");
      }
    } catch {
      setError("Google sign-in is not available right now.");
      toast.error("Google sign-in is not available right now.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-orange-50/50 px-4 py-12 dark:bg-stone-950">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-2xl font-bold text-red-700"
          >
            <Pizza className="h-8 w-8" />
            PizzaHub
          </Link>

          <h1 className="text-3xl font-bold text-stone-900 dark:text-white">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Sign in to order your favorite pizza.
          </p>
        </div>

        <Card className="border-orange-100 shadow-lg dark:border-stone-800">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Enter your email and password to continue.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-red-700 hover:bg-red-800"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-stone-200 dark:border-stone-700" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2 text-stone-500 dark:bg-stone-900">
                    or continue with
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogle}
                disabled={googleLoading}
              >
                {googleLoading ? (
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <span className="mr-2 flex size-5 items-center justify-center rounded-full border border-stone-300 text-xs font-black text-stone-600">
                    G
                  </span>
                )}
                Continue with Google
              </Button>

              <p className="text-center text-sm text-stone-600 dark:text-stone-400">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-red-700 hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
