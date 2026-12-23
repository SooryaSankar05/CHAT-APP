import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { AuthField, AuthLayout } from "../components/AuthLayout";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField label="Email" icon={Mail}>
          <input
            type="email"
            autoComplete="email"
            className="min-w-0 grow"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </AuthField>

        <AuthField label="Password" icon={Lock}>
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="min-w-0 grow"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm -mr-2 opacity-70"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </AuthField>

        <button type="submit" className="btn btn-primary mt-2 w-full" disabled={isLoggingIn}>
          {isLoggingIn ? <Loader2 className="size-5 animate-spin" /> : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm text-base-content/60">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="link link-primary font-medium">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};
export default LoginPage;
