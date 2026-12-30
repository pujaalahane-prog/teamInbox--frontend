import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  MessageCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { authService } from "../../services/authService";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: authService.login,

    onSuccess: (response) => {
      localStorage.setItem("gpgs_token", response.token);

      localStorage.setItem("gpgs_employee", JSON.stringify(response.data));

      navigate("/inbox", { replace: true });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    loginMutation.mutate({
      email: email.trim(),
      password,
    });
  };

  const errorMessage =
    loginMutation.error?.response?.data?.message ||
    (loginMutation.isError ? "Unable to connect. Please try again." : "");

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-black text-white shadow-lg">
            <MessageCircle size={28} />
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">
            GPGS WhatsApp Messenger
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your team's shared WhatsApp workspace
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-7 sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold text-gray-900">
              Welcome back
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Sign in with your employee account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@gpgsconnect.com"
                  required
                  autoComplete="username"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-300 bg-white text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full h-12 pl-11 pr-12 rounded-xl border border-gray-300 bg-white text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-black text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {loginMutation.isPending ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={16} />
            Secure employee access
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          GPGS Connect © 2026. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Login;
