"use client";

import React, { useState } from "react";
import { Mail, Phone, Linkedin, Github, Copy, Check, ArrowUpRight, Send, CheckCircle2 } from "lucide-react";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCopy = (text: string, field: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    setIsSending(true);
    setErrorMessage(null);
    setSubmitted(false);

    try {
      const response = await fetch("https://formsubmit.co/ajax/tejaswisen27@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          _subject: formData.subject || `Portfolio Inquiry from ${formData.name}`,
          message: formData.message,
          _captcha: "false",
          _template: "table",
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || (data && data.success === "false")) {
        throw new Error(data?.message || "Failed to send message.");
      }

      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setSubmitted(false), 6000);
    } catch {
      setErrorMessage("Could not send message right now. Please try again or email tejaswisen27@gmail.com directly.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="relative z-10 w-full min-h-screen pt-0 sm:pt-2 pb-20 sm:pb-28 px-4 sm:px-8 lg:px-12 bg-[#060709] text-white select-none">
      {/* Subtle Tech Grid Background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
        }}
      />

      {/* Ambient Warm Orange Lighting */}
      <div className="pointer-events-none absolute top-10 left-1/3 w-96 h-96 rounded-full bg-orange-500/[0.08] blur-[150px]" />
      <div className="pointer-events-none absolute bottom-20 right-1/4 w-96 h-96 rounded-full bg-amber-500/[0.06] blur-[160px]" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-8 sm:space-y-10">
        
        {/* =====================================================================
           MAIN HEADLINE & SUBHEAD
           ===================================================================== */}
        <div className="space-y-3 pt-2">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.08]">
            Let&apos;s build something that{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-amber-200 drop-shadow-[0_0_30px_rgba(245,158,11,0.35)]">
              stays up.
            </span>
          </h1>

          <p className="max-w-3xl text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
            Internship, junior backend/full-stack role, freelance project, or a question about RELAY AEGIS — I read every message and reply as soon as I can.
          </p>
        </div>

        {/* =====================================================================
           HORIZONTAL ROW OF 4 CONTACT CARDS (EMAIL, PHONE, LINKEDIN, GITHUB)
           ===================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* EMAIL */}
          <div className="rounded-2xl border border-amber-500/40 bg-[#0c0e14] p-4 sm:p-5 shadow-[0_0_22px_rgba(245,158,11,0.15)] transition-all hover:border-amber-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] flex flex-col justify-between group">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Mail className="w-4 h-4 text-orange-400" />
                <span>EMAIL</span>
              </div>
              <button
                onClick={(e) => handleCopy("tejaswisen27@gmail.com", "email", e)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-white/10 hover:border-orange-500/40 text-[11px] text-neutral-400 hover:text-white transition-colors cursor-pointer"
                title="Copy Email"
              >
                {copiedField === "email" ? (
                  <>
                    <Check className="w-3 h-3 text-orange-400" />
                    <span className="text-orange-400 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <a
              href="mailto:tejaswisen27@gmail.com"
              className="text-xs sm:text-sm font-medium text-white truncate hover:text-orange-300 transition-colors"
            >
              tejaswisen27@gmail.com
            </a>
          </div>

          {/* PHONE */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0c0e14] p-4 sm:p-5 transition-all hover:border-orange-500/40 hover:shadow-[0_0_22px_rgba(245,158,11,0.15)] flex flex-col justify-between group">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Phone className="w-4 h-4 text-orange-400" />
                <span>PHONE</span>
              </div>
              <button
                onClick={(e) => handleCopy("+918209925051", "phone", e)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-white/10 hover:border-orange-500/40 text-[11px] text-neutral-400 hover:text-white transition-colors cursor-pointer"
                title="Copy Phone"
              >
                {copiedField === "phone" ? (
                  <>
                    <Check className="w-3 h-3 text-orange-400" />
                    <span className="text-orange-400 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <a
              href="tel:+918209925051"
              className="text-xs sm:text-sm font-medium text-white truncate hover:text-orange-300 transition-colors"
            >
              +91 82099 25051
            </a>
          </div>

          {/* LINKEDIN */}
          <a
            href="https://www.linkedin.com/in/tejaswi-sen/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-white/[0.08] bg-[#0c0e14] p-4 sm:p-5 transition-all hover:border-orange-500/40 hover:shadow-[0_0_22px_rgba(245,158,11,0.15)] flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Linkedin className="w-4 h-4 text-blue-400" />
                <span>LINKEDIN</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 transition-colors" />
            </div>
            <div className="text-xs sm:text-sm font-medium text-white truncate group-hover:text-orange-300 transition-colors">
              tejaswi-sen
            </div>
          </a>

          {/* GITHUB */}
          <a
            href="https://github.com/tejaswiiiiiisen"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-white/[0.08] bg-[#0c0e14] p-4 sm:p-5 transition-all hover:border-orange-500/40 hover:shadow-[0_0_22px_rgba(245,158,11,0.15)] flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Github className="w-4 h-4 text-purple-400" />
                <span>GITHUB</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 transition-colors" />
            </div>
            <div className="text-xs sm:text-sm font-medium text-white truncate group-hover:text-orange-300 transition-colors">
              tejaswiiiiiisen
            </div>
          </a>

        </div>

        {/* =====================================================================
           SEND A MESSAGE FORM CONTAINER (HORIZONTALLY BALANCED)
           ===================================================================== */}
        <div className="rounded-2xl sm:rounded-3xl border border-white/[0.08] bg-[#0c0e14] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
          {/* Card Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-white/[0.06] mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Send a message
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-light mt-0.5">
                Direct dispatch — goes straight to my inbox.
              </p>
            </div>

            <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
              AVG. RESPONSE: &lt; 12 HRS
            </div>
          </div>

          {/* Form Grid */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Inputs (Name, Email, Subject) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-neutral-400 block">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#12151d] px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-neutral-400 block">Email</label>
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#12151d] px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-neutral-400 block">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Internship, project, question..."
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#12151d] px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all"
                />
              </div>
            </div>

            {/* Right Message Box + Bottom-Right Send Button */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-xs font-mono text-neutral-400 block">Message</label>
                <textarea
                  required
                  placeholder="What are you working on, and how can I help?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full flex-1 min-h-[160px] lg:min-h-[190px] rounded-xl border border-white/[0.08] bg-[#12151d] p-4 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all resize-y"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5">
                <div className="min-h-[24px] text-xs font-mono">
                  {submitted && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Message sent successfully! It has been delivered to my email.</span>
                    </span>
                  )}
                  {errorMessage && (
                    <span className="text-red-400">{errorMessage}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-amber-400 hover:from-orange-400 hover:via-amber-400 hover:to-amber-300 disabled:opacity-60 disabled:cursor-not-allowed text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(245,158,11,0.35)] transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >
                  {isSending ? (
                    <>
                      <Send className="w-4 h-4 text-black animate-pulse" />
                      <span>Sending...</span>
                    </>
                  ) : submitted ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-black" />
                      <span>Message Sent!</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-black" />
                      <span>Send message</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Stacked Collaboration Cards */}
        <div className="mt-20">
          <div className="mb-8 flex items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-amber-300">
              Ways to Collaborate
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-amber-500/30 via-white/10 to-transparent" />
          </div>
          <ScrollStack
            theme="dark"
            stackPosition="15%"
            itemDistance={100}
            itemStackDistance={24}
            itemScale={0.05}
            baseScale={0.8}
            dimAmount={0.2}
            holdDistance={200}
            useWindowScroll={true}
            smoothScroll={true}
            snap={false}
          >
            <ScrollStackItem>
              <div className="flex h-full flex-col justify-between gap-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">01 // Backend &amp; API Engineering</span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Full-Stack &amp; Scalable Backends</h3>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                    Need a reliable Node.js, Express, and MongoDB backend or a complete Next.js product shipped end-to-end? Let&apos;s architect it cleanly.
                  </p>
                </div>
              </div>
            </ScrollStackItem>
            <ScrollStackItem>
              <div className="flex h-full flex-col justify-between gap-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">02 // AI Integration</span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Smart Automation &amp; AI Workflows</h3>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                    From Gemini API assistants and n8n pipelines to custom Python desktop automation, I build practical AI features that solve real bottlenecks.
                  </p>
                </div>
              </div>
            </ScrollStackItem>
            <ScrollStackItem>
              <div className="flex h-full flex-col justify-between gap-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">03 // Internships &amp; Full-Time Roles</span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Open to Engineering Teams</h3>
                  <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                    Final-year BCA developer with 3 months of on-site production internship experience at Macenza — ready to contribute from day one.
                  </p>
                </div>
              </div>
            </ScrollStackItem>
          </ScrollStack>
        </div>

      </div>
    </section>
  );
}
