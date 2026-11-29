"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Mail, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email, password });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid credentials or server connection failure.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-p2p-frost px-4 relative overflow-hidden">
      {/* Decorative Network Grid Watermark */}
      <div className="absolute inset-0 bg-[radial-gradient(#00D2FF_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white rounded-3xl border border-p2p-slate p-8 sm:p-10 shadow-card-modern relative">
          {/* Brand Logo Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative w-14 h-14 mb-3">
              <Image
                src="/p2plogo.png"
                alt="P2P Softwares Logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-p2p-navy font-display">
              P2P Softwares Office Suite
            </h1>
            <p className="text-xs text-p2p-ink-muted mt-1 font-sans">
              Enter your corporate credentials to access the quantum mesh
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-600"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form Engine */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-p2p-ink-primary mb-1.5 font-mono">
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input suppressHydrationWarning
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@p2psoftwares.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary transition-all shadow-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-p2p-ink-primary font-mono">
                  Password
                </label>
                <Link
                  href="/reset-password"
                  className="text-[11px] font-medium text-p2p-cobalt hover:text-p2p-electric transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-p2p-frost border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary transition-all shadow-xs"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
              type="submit"
              className="w-full mt-2 py-3 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-cobalt-glow transition-all disabled:opacity-60 cursor-pointer"
            >
              <span>{isSubmitting ? "Authenticating..." : "Sign In to Workspace"}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </form>

          {/* Footer Security Badge */}
          <div className="mt-8 pt-6 border-t border-p2p-slate flex items-center justify-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-p2p-electric" />
            <span className="text-[11px] font-mono">Secured by JWT & Redis Revocation</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}