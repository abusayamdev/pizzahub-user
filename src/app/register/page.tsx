"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, UserRound, LoaderCircle, Pizza } from "lucide-react";
import { toast } from "sonner";

import { api, dashboardPathForRole } from "@/lib/api";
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

type UserRole = "customer" | "vendor";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [role, setRole] = useState<UserRole>("customer");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectAfterRegister = async () => {
    try {
      const { json } = await api.get<{ data?: { user: SessionUser } }>(
        "/api/profile",
      );
      router.push(dashboardPathForRole(json?.data?.user?.role ?? role));
    } catch {
      router.push(dashboardPathForRole(role));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must contain uppercase and lowercase letters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const trimmedImage = imageUrl.trim();
      const { error: authError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...(trimmedImage ? { image: trimmedImage } : {}),
      });

      if (authError) {
        setError(authError.message || "Registration failed.");
        toast.error(authError.message || "Registration failed.");
        return;
      }

      toast.success("Your account has been created successfully!");
      await redirectAfterRegister();
    } catch {
      setError("Unable to connect to the server. Please try again.");
      toast.error("Unable to connect to the server. Please try again.");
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
        callbackURL: "/",
      });
      if (authError) {
        setError(
          authError.message ||
            "Google sign-up is not available right now. Please use email instead.",
        );
        toast.error("Google sign-up is not available right now.");
      }
    } catch {
      setError("Google sign-up is not available right now.");
      toast.error("Google sign-up is not available right now.");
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
            Create Your Account
          </h1>

          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Join PizzaHub and enjoy delicious food.
          </p>
        </div>

        <Card className="border-orange-100 shadow-lg dark:border-stone-800">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Choose your account type and enter your details.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3">
                <Label>Choose Account Type</Label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    aria-pressed={role === "customer"}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
                      role === "customer"
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-stone-200 hover:border-red-300 dark:border-stone-700"
                    }`}
                  >
                    <UserRound className="h-7 w-7" />
                    <span className="font-semibold">Customer</span>
                    <span className="text-xs text-center">
                      Order your favorite food
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("vendor")}
                    aria-pressed={role === "vendor"}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition ${
                      role === "vendor"
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-stone-200 hover:border-red-300 dark:border-stone-700"
                    }`}
                  >
                    <ChefHat className="h-7 w-7" />
                    <span className="font-semibold">Vendor</span>
                    <span className="text-xs text-center">
                      Manage your restaurant
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>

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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />
                <p className="text-xs text-stone-500">
                  Minimum 6 characters with at least one uppercase and one
                  lowercase letter.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">
                  Profile Image URL <span className="text-stone-400">(optional)</span>
                </Label>
                <Input
                  id="imageUrl"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://… (can be skipped)"
                  autoComplete="off"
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
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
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
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-red-700 hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
