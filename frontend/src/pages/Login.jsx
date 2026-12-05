import { AuthLayout } from "@/layouts/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  usePageMeta({
    title: "Admin sign in — XDEV Club",
    description: "Sign in to the XDEV Club admin console.",
    path: "/admin/login",
    noindex: true,
  });

  return (
    <AuthLayout>
      <h1 className="sr-only">Admin sign in — XDEV Club</h1>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Sign in to the admin console to manage your club.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
