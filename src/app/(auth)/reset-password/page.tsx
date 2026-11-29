"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, Mail, KeyRound, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { resetPasswordWithCode } = useAuth();

  const [email, setEmail] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const msg = await resetPasswordWithCode({
        email: email.trim(),
        employee_code: employeeCode.trim(),
        new_password: newPassword,
      });
      setSuccessMessage(msg);
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to reset password. Please check your credentials.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-p2p-frost px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#00D2FF_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white rounded-3xl border border-p2p-slate p-8 sm:p-10 shadow-card-modern">
          
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-p2p-ink-muted hover:text-p2p-navy transition-colors mb-6 font-mono"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Login</span>
          </Link>

          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative w-12 h-12 mb-3">
              <Image
                src="/p2plogo.png"
                alt="P2P Softwares Logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-p2p-navy font-display">
              Self-Service Password Reset
            </h1>
            <p className="text-xs text-p2p-ink-muted mt-1">
              Verify your identity using your onboarding Employee Code
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-600">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Reset Successful</p>
                <p className="mt-0.5">{successMessage}</p>
                <p className="mt-1 font-mono text-[10px] text-emerald-600">Redirecting to login in 3 seconds...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-p2p-ink-primary mb-1.5 font-mono">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@p2psoftwares.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-p2p-ink-primary mb-1.5 font-mono">
                Employee Code (e.g. P2P-2026-7842)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder="P2P-2026-XXXX"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-p2p-ink-primary mb-1.5 font-mono">
                New Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
              type="submit"
              className="w-full py-3 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-cobalt-glow transition-all disabled:opacity-60 cursor-pointer"
            >
              <span>{isSubmitting ? "Validating Code..." : "Update Password"}</span>
            </motion.button>
          </form>

        </div>
      </motion.div>
    </div>
  );
}