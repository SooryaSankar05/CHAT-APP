import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/useAuthStore";
import { AuthField, AuthLayout } from "../components/AuthLayout";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "" });
  const { signup, isSigningUp } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("Full name is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!/\S+@\S+\.\S+/.test(formData.email)) return toast.error("Invalid email format");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6) return toast.error("Password must be at least 6 characters");
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm() === true) signup(formData);
  };

  return (
    <AuthLayout title="Create account" subtitle="Start chatting in seconds">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField label="Full name" icon={User}>
          <input
            type="text"
            autoComplete="name"
            className="min-w-0 grow"
            placeholder="Jane Doe"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          />
        </AuthField>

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
            autoComplete="new-password"
            className="min-w-0 grow"
            placeholder="At least 6 characters"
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

        <button type="submit" className="btn btn-primary mt-2 w-full" disabled={isSigningUp}>
          {isSigningUp ? <Loader2 className="size-5 animate-spin" /> : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-base-content/60">
        Already have an account?{" "}
        <Link to="/login" className="link link-primary font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};
export default SignUpPage;
