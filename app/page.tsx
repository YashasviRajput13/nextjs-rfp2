"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  return (
    <div className="min-h-screen bg-[#0D0D0E] text-white relative overflow-hidden">
      
      {/* Background Grid */}
      <div className="fixed inset-0 glow-grid opacity-30 pointer-events-none" />

      {/* ======================= NAVBAR ======================= */}
      <nav className="relative z-50 bg-[#0D0D0E] border-b border-[rgba(0,255,117,0.2)]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          <div className="flex items-center">
            <span className="text-xl font-bold neon-text">RFP AI Automation</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="hover:text-[#00FF75] transition-colors">Features</Link>
            <Link href="#docs" className="hover:text-[#00FF75] transition-colors">Docs</Link>
            <Link href="#contact" className="hover:text-[#00FF75] transition-colors">Contact</Link>
          </div>

          <Link
            href="/upload"
            className="px-6 py-2 bg-[#00FF75] text-[#0D0D0E] font-semibold rounded-lg hover:bg-[#00CC5A] transition-all animate-glow"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* ======================= HERO SECTION ======================= */}
      <section className="relative z-10 pt-20 pb-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left */}
            <div className="space-y-8">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                Automated RFP Responses{" "}
                <span className="text-[#00FF75] neon-text">Powered by AI Agents</span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-300 leading-relaxed">
                Upload an RFP. Our AI extracts requirements, maps solutions, estimates pricing,
                and generates a ready-to-send proposal.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/upload"
                  className="px-8 py-4 bg-[#00FF75] text-[#0D0D0E] font-semibold rounded-lg hover:bg-[#00CC5A] transition-all animate-glow"
                >
                  Try Demo
                </Link>

                <button
                  onClick={() => setIsVideoPlaying(true)}
                  className="px-8 py-4 border border-[rgba(0,255,117,0.3)] rounded-lg hover:border-[#00FF75] transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-6 h-6 text-[#00FF75]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Watch Video
                </button>
              </div>
            </div>

            {/* Right */}
            <div className="relative animate-float">
              <div className="rounded-2xl p-6 space-y-4 shadow-2xl bg-[#111] border border-[#1a1a1a]">

                {/* Upload Widget */}
                <div className="bg-[#111] border border-[rgba(0,255,117,0.3)] rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#00FF75] rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-[#0D0D0E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-semibold">RFP Document.pdf</p>
                      <p className="text-sm text-gray-400">Uploaded • Processing...</p>
                    </div>
                  </div>
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#00FF75]">Requirements Extracted</h3>
                  <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                    <div className="h-full bg-[#00FF75] rounded-full w-[85%]" />
                  </div>
                  <p className="text-xs text-gray-400">23 requirements identified</p>
                </div>

                {/* Proposal */}
                <div className="bg-[#111] border border-[rgba(0,255,117,0.3)] rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Proposal Generated</p>
                      <p className="text-xs text-gray-400">Ready to send</p>
                    </div>

                    <div className="w-10 h-10 bg-[#00FF75] rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#0D0D0E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ======================= FEATURES ======================= */}
      <section id="features" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Everything you need to respond to{" "}
            <span className="text-[#00FF75] neon-text">RFPs in minutes</span>
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
            {[
              { title: "Requirement Extraction (AI)", desc: "Automatically extract every requirement", icon: "🔍" },
              { title: "Product/Service Mapping", desc: "Match RFP needs to your portfolio", icon: "🗺️" },
              { title: "Pricing Engine", desc: "AI-driven estimation logic", icon: "💰" },
              { title: "Proposal PDF Generator", desc: "Instant, professional proposals", icon: "📄" },
              { title: "Multi-Agent Workflow", desc: "AI agents collaborate independently", icon: "🤖" },
              { title: "Enterprise Integration", desc: "Connect with existing systems", icon: "🔗" }
            ].map((feature, idx) => (
              <div key={idx}
                className="rounded-xl p-6 border border-[#1a1a1a] hover:border-[#00FF75] transition-all bg-[#111]">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-[#00FF75]">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ======================= WORKFLOW ======================= */}
      <section className="relative z-10 py-24 px-6 bg-[#101010]">
        <div className="max-w-7xl mx-auto">
          
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16">
            How Our <span className="text-[#00FF75] neon-text">AI Agents</span> Work
          </h2>

          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            {[
              { step: "Upload", icon: "📤" },
              { step: "Extract", icon: "🔍" },
              { step: "Map", icon: "🗺️" },
              { step: "Price", icon: "💰" },
              { step: "Generate", icon: "✨" }
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col gap-3 items-center flex-1">
                <div className="w-20 h-20 rounded-full border-2 border-[#00FF75] flex items-center justify-center text-3xl">
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold text-[#00FF75]">{item.step}</h3>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ======================= DEMO SECTION ======================= */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          
          <div className="rounded-2xl p-8 md:p-12 bg-[#111] border border-[#1a1a1a] relative overflow-hidden">
            <div className="relative z-10 text-center space-y-6">

              <h2 className="text-3xl md:text-4xl font-bold">
                See it in <span className="text-[#00FF75] neon-text">Action</span>
              </h2>

              <p className="text-gray-400 text-lg">
                Watch how our AI agents process an RFP in under 2 minutes
              </p>

              <button
                onClick={() => setIsVideoPlaying(true)}
                className="w-24 h-24 mx-auto bg-[#00FF75] rounded-full flex items-center justify-center hover:bg-[#00CC5A]"
              >
                <svg className="w-10 h-10 text-[#0D0D0E] ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>

            </div>
          </div>

        </div>
      </section>

      {/* ======================= STATS ======================= */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            { stat: "90%", label: "Faster RFP Processing" },
            { stat: "70%", label: "Less Manual Work" },
            { stat: "99%", label: "Requirement Accuracy" }
          ].map((item, idx) => (
            <div key={idx}
              className="rounded-xl p-8 text-center bg-[#111] border border-[#1a1a1a]">
              <div className="text-6xl font-bold text-[#00FF75] mb-4">{item.stat}</div>
              <p className="text-gray-400 text-lg">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ======================= FOOTER ======================= */}
      <footer id="contact" className="relative z-10 py-12 px-6 border-t border-[rgba(0,255,117,0.1)] bg-[#050505]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          
          <div>
            <span className="font-bold">RFP AI</span>
            <p className="text-gray-400 text-sm mt-2">
              Automated RFP responses powered by multi-agent AI systems.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-[#00FF75]">Product</h4>
            <ul className="text-gray-400 text-sm space-y-2">
              <li><Link href="#features" className="hover:text-[#00FF75]">Features</Link></li>
              <li><Link href="/upload" className="hover:text-[#00FF75]">Demo</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-[#00FF75]">Resources</h4>
            <ul className="text-gray-400 text-sm space-y-2">
              <li><Link href="#docs" className="hover:text-[#00FF75]">API Docs</Link></li>
              <li><Link href="#" className="hover:text-[#00FF75]">Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-[#00FF75]">Contact</h4>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>
                <a href="mailto:ryashasvi77@gmail.com" className="hover:text-[#00FF75]">
                  ryashasvi77@gmail.com
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-[rgba(0,255,117,0.1)] pt-6 text-center text-gray-500 text-sm">
          © 2025 RFP AI Automation. All rights reserved.
        </div>
      </footer>

      {/* ======================= VIDEO MODAL (YOUTUBE) ======================= */}
      {isVideoPlaying && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setIsVideoPlaying(false)}
        >
          <div
            className="relative max-w-4xl w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsVideoPlaying(false)}
              className="absolute -top-12 right-0 text-white hover:text-[#00FF75]"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* YOUTUBE PLAYER */}
            <iframe
              className="w-full h-[500px] rounded-lg border border-[rgba(0,255,117,0.3)]"
              src="https://www.youtube.com/embed/JWpiajxtp_w?autoplay=1"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}

    </div>
  );
}
