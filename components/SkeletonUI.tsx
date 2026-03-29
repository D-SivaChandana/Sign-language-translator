"use client";

/* ─────────────────────────────────────────────────────────────────────────────
   SkeletonUI.tsx
   Reusable skeleton primitives used by all three pages.
   Import: import { Sk, HomePageSkeleton, TextToSignSkeleton, SignToTextSkeleton } from "@/components/SkeletonUI"
───────────────────────────────────────────────────────────────────────────── */

import React from "react";

/* ── Shimmer keyframe injected once ── */
const SHIMMER_CSS = `
@keyframes sk-shimmer {
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
}
.sk-shimmer {
  background: linear-gradient(
    90deg,
    #e8e5e0 25%,
    #f0ede8 50%,
    #e8e5e0 75%
  );
  background-size: 600px 100%;
  animation: sk-shimmer 1.6s ease-in-out infinite;
}
.sk-shimmer-dark {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.06) 25%,
    rgba(255,255,255,0.12) 50%,
    rgba(255,255,255,0.06) 75%
  );
  background-size: 600px 100%;
  animation: sk-shimmer 1.6s ease-in-out infinite;
}
`;

let injected = false;
function injectStyles() {
  if (typeof window === "undefined" || injected) return;
  const tag = document.createElement("style");
  tag.textContent = SHIMMER_CSS;
  document.head.appendChild(tag);
  injected = true;
}

/* ── Base primitive ── */
export function Sk({
  w = "100%",
  h = 16,
  r = 8,
  dark = false,
  className = "",
  style = {},
}: {
  w?: string | number;
  h?: string | number;
  r?: number;
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (typeof window !== "undefined") injectStyles();
  return (
    <div
      className={`${dark ? "sk-shimmer-dark" : "sk-shimmer"} ${className}`}
      style={{
        width: typeof w === "number" ? `${w}px` : w,
        height: typeof h === "number" ? `${h}px` : h,
        borderRadius: r,
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

/* ── Shared nav skeleton (same across all pages) ── */
function NavSkeleton({ dark = false }: { dark?: boolean }) {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        borderBottom: dark
          ? "1px solid rgba(255,255,255,0.06)"
          : "1px solid rgba(10,10,15,0.07)",
        background: dark ? "rgba(13,13,18,0.9)" : "rgba(245,243,238,0.9)",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Sk w={8} h={8} r={4} dark={dark} />
        <Sk w={110} h={14} r={6} dark={dark} />
      </div>
      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Sk w={90} h={30} r={100} dark={dark} />
        <Sk w={80} h={26} r={100} dark={dark} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   HOME PAGE SKELETON
═══════════════════════════════════════════════════════════════════ */
export function HomePageSkeleton() {
  return (
    <>
      <style>{`body{background:#f5f3ee;overflow:hidden;}`}</style>
      <NavSkeleton />

      {/* Hero section */}
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 24px 60px",
          gap: 24,
        }}
      >
        {/* Eyebrow pill */}
        <Sk w={180} h={28} r={100} />

        {/* Hero title lines */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%", maxWidth: 560 }}>
          <Sk w="80%" h={56} r={10} />
          <Sk w="65%" h={56} r={10} />
          <Sk w="50%" h={56} r={10} />
        </div>

        {/* Description */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%", maxWidth: 440, marginTop: 8 }}>
          <Sk w="100%" h={14} r={6} />
          <Sk w="90%"  h={14} r={6} />
          <Sk w="75%"  h={14} r={6} />
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", alignItems: "center", gap: 32, marginTop: 16 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Sk w={70} h={28} r={6} />
              <Sk w={50} h={10} r={4} />
            </div>
          ))}
        </div>
      </div>

      {/* Cards section */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "60px 32px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: 20,
        }}
      >
        {[0, 1].map(i => (
          <div
            key={i}
            style={{
              background: "white",
              borderRadius: 24,
              border: "1px solid rgba(10,10,15,0.07)",
              padding: 36,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <Sk w={52} h={52} r={14} />
            <Sk w={80} h={12} r={5} />
            <Sk w="70%" h={32} r={8} />
            <Sk w="85%" h={32} r={8} />
            <Sk w="100%" h={12} r={5} />
            <Sk w="90%"  h={12} r={5} />
            <Sk w="75%"  h={12} r={5} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {[0, 1, 2].map(j => (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Sk w={18} h={18} r={9} />
                  <Sk w="60%" h={11} r={4} />
                </div>
              ))}
            </div>
            <Sk w={160} h={42} r={100} style={{ marginTop: 8 }} />
          </div>
        ))}
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TEXT-TO-SIGN PAGE SKELETON
═══════════════════════════════════════════════════════════════════ */
export function TextToSignSkeleton() {
  return (
    <>
      <style>{`body{background:#f5f3ee;overflow:hidden;}`}</style>
      <NavSkeleton />

      <main
        style={{
          minHeight: "100vh",
          paddingTop: 112,
          paddingBottom: 80,
          paddingLeft: "clamp(20px, 4vw, 40px)",
          paddingRight: "clamp(20px, 4vw, 40px)",
          maxWidth: 900,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Page header */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 4 }}>
          <Sk w={120} h={11} r={5} />
          <Sk w={220} h={48} r={10} />
          <Sk w={260} h={48} r={10} />
          <Sk w="55%" h={13} r={5} />
          <Sk w="45%" h={13} r={5} />
        </div>

        {/* Input card */}
        <div
          style={{
            background: "white",
            borderRadius: 28,
            border: "1px solid rgba(10,10,15,0.07)",
            padding: "28px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Label row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Sk w={110} h={11} r={5} />
            <Sk w={90} h={32} r={100} />
          </div>

          {/* Textarea placeholder */}
          <Sk w="100%" h={88} r={16} />

          {/* Char count row */}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Sk w={32} h={10} r={4} />
            <Sk w={160} h={10} r={4} />
          </div>

          {/* Divider + speed + buttons */}
          <div
            style={{
              borderTop: "1px solid rgba(10,10,15,0.06)",
              paddingTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            {/* Speed slider group */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, minWidth: 160 }}>
              <Sk w={40} h={11} r={4} />
              <Sk h={5} r={3} style={{ flex: 1 }} />
              <Sk w={44} h={11} r={4} />
            </div>
            {/* Buttons */}
            <div style={{ display: "flex", gap: 10 }}>
              <Sk w={90} h={42} r={100} />
              <Sk w={130} h={42} r={100} />
            </div>
          </div>
        </div>

        {/* Output card placeholder */}
        <div
          style={{
            background: "white",
            borderRadius: 28,
            border: "1px solid rgba(10,10,15,0.07)",
            overflow: "hidden",
          }}
        >
          {/* Focal area */}
          <div
            style={{
              background: "#faf9f6",
              padding: "56px 24px 48px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
            }}
          >
            <Sk w={88} h={88} r={16} />
            <Sk w={80} h={56} r={10} />
            <Sk w={120} h={12} r={5} />
          </div>

          {/* Token grid */}
          <div style={{ padding: "24px 28px" }}>
            <Sk w={180} h={11} r={5} style={{ marginBottom: 16 }} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {Array.from({ length: 14 }).map((_, i) => (
                <Sk key={i} w={56} h={64} r={16} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SIGN-TO-TEXT PAGE SKELETON
═══════════════════════════════════════════════════════════════════ */
export function SignToTextSkeleton() {
  return (
    <>
      <style>{`
        body{background:#f5f3ee;overflow:hidden;}
        html,body{height:100%;}
      `}</style>
      <NavSkeleton />

      <div style={{ height: "100dvh", paddingTop: 56, display: "flex", flexDirection: "column" }}>
        {/* Main two-column area */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "row",
            gap: 12,
            padding: 12,
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          {/* ── LEFT 50%: camera ── */}
          <div
            style={{
              width: "50%",
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              minHeight: 0,
            }}
          >
            {/* Camera viewport */}
            <div
              style={{
                flex: 1,
                borderRadius: 20,
                border: "1px solid rgba(10,10,15,0.08)",
                overflow: "hidden",
                position: "relative",
                minHeight: 0,
              }}
            >
              {/* Dark camera placeholder */}
              <div
                className="sk-shimmer-dark"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg,#141418 25%,#1c1c22 50%,#141418 75%)",
                  backgroundSize: "600px 100%",
                  animation: "sk-shimmer 1.6s ease-in-out infinite",
                  borderRadius: 20,
                }}
              />
              {/* Corner brackets (cosmetic) */}
              {["top-3 left-3", "top-3 right-3", "bottom-3 left-3", "bottom-3 right-3"].map(
                (pos, i) => (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      ...(i === 0 ? { top: 12, left: 12 } : {}),
                      ...(i === 1 ? { top: 12, right: 12 } : {}),
                      ...(i === 2 ? { bottom: 12, left: 12 } : {}),
                      ...(i === 3 ? { bottom: 12, right: 12 } : {}),
                      width: 20,
                      height: 20,
                      borderTop: i < 2 ? "1.5px solid rgba(26,107,255,0.35)" : "none",
                      borderBottom: i >= 2 ? "1.5px solid rgba(26,107,255,0.35)" : "none",
                      borderLeft: i % 2 === 0 ? "1.5px solid rgba(26,107,255,0.35)" : "none",
                      borderRight: i % 2 === 1 ? "1.5px solid rgba(26,107,255,0.35)" : "none",
                      borderRadius: ["5px 0 0 0", "0 5px 0 0", "0 0 0 5px", "0 0 5px 0"][i],
                      pointerEvents: "none",
                    }}
                  />
                )
              )}
            </div>

            {/* Camera button */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
              <Sk w={160} h={40} r={100} />
            </div>

            {/* Signs strip */}
            <div
              style={{
                background: "white",
                borderRadius: 14,
                border: "1px solid rgba(10,10,15,0.07)",
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexShrink: 0,
                flexWrap: "wrap",
              }}
            >
              <Sk w={42} h={10} r={4} />
              {Array.from({ length: 13 }).map((_, i) => (
                <Sk key={i} w={26} h={26} r={7} />
              ))}
            </div>
          </div>

          {/* ── RIGHT 50%: output panel ── */}
          <div
            style={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              minHeight: 0,
            }}
          >
            {/* Detection + translation card */}
            <div
              style={{
                background: "white",
                borderRadius: 20,
                border: "1px solid rgba(10,10,15,0.07)",
                padding: 20,
                flexShrink: 0,
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <Sk w={100} h={10} r={4} />
                  <Sk w={130} h={10} r={4} />
                </div>
                <Sk w={110} h={34} r={100} />
              </div>

              {/* Letter tile + text */}
              <div style={{ display: "flex", gap: 16 }}>
                <Sk w={88} h={88} r={18} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <Sk w={80} h={10} r={4} />
                    <Sk w={48} h={34} r={8} />
                  </div>
                  {/* Confidence bar */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Sk style={{ flex: 1 }} h={5} r={3} />
                    <Sk w={44} h={10} r={4} />
                  </div>
                  {/* Translation block */}
                  <div
                    style={{
                      borderRadius: 12,
                      padding: "10px 14px",
                      background: "rgba(26,107,255,0.04)",
                      border: "1px solid rgba(26,107,255,0.12)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <Sk w={80} h={10} r={4} />
                    <Sk w="60%" h={24} r={6} />
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <Sk style={{ flex: 1 }} h={40} r={100} />
                <Sk w={130} h={40} r={100} />
              </div>
            </div>

            {/* History card */}
            <div
              style={{
                background: "white",
                borderRadius: 20,
                border: "1px solid rgba(10,10,15,0.07)",
                padding: 16,
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Sk w={140} h={10} r={4} />
                <Sk w={50} h={26} r={100} />
              </div>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 12px",
                    borderRadius: 14,
                    border: "1px solid rgba(10,10,15,0.05)",
                    opacity: Math.max(0.4, 1 - i * 0.14),
                  }}
                >
                  <Sk w={36} h={36} r={10} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Sk w={18} h={11} r={4} />
                      <Sk w={8}  h={11} r={3} />
                      <Sk w={60} h={11} r={4} />
                    </div>
                    <Sk w="80%" h={4} r={2} />
                  </div>
                  <Sk w={52} h={10} r={4} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom word builder */}
        <div
          style={{
            flexShrink: 0,
            borderTop: "1px solid rgba(10,10,15,0.07)",
            background: "white",
            padding: "12px 16px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          {/* Word display */}
          <Sk style={{ flex: 1 }} h={46} r={14} />
          {/* Buttons */}
          <Sk w={88}  h={38} r={8}   />
          <Sk w={88}  h={38} r={8}   />
          <Sk w={70}  h={38} r={100} />
          <Sk w={110} h={38} r={100} />
        </div>
      </div>
    </>
  );
}
