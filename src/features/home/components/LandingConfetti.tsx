import * as React from "react";

/**
 * زخرفة شرائط ونقاط خفيفة (confetti) تُستخدم كخلفية لبعض أقسام الصفحة الرئيسية.
 * SVG خالص بدون أي صور خارجية.
 */
export function LandingConfetti({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1200 400"
      fill="none"
    >
      <g strokeWidth="14" strokeLinecap="round">
        <path d="M80 40c40 10 20 60 60 70s50-30 80-10" stroke="#f9dbad" />
        <path d="M520 20c-30 40 30 60 0 100s20 70-10 110" stroke="#a56881" strokeOpacity=".35" />
        <path d="M860 30c30 30 80 0 100 40" stroke="#face8a" strokeOpacity=".8" />
        <path d="M1080 220c-40 10-30 60-80 60s-40 50-90 60" stroke="#a56881" strokeOpacity=".3" />
        <path d="M300 300c20-30 70-20 80 10s60 30 80 0" stroke="#f9dbad" />
        <path d="M700 330c30-20 60 10 90-10" stroke="#face8a" strokeOpacity=".7" />
        <path d="M1140 60c-20 30 10 60-10 90" stroke="#f9dbad" />
      </g>
      <g fill="#a56881" fillOpacity=".35">
        <circle cx="40" cy="250" r="8" />
        <circle cx="430" cy="120" r="6" />
        <circle cx="640" cy="260" r="7" />
        <circle cx="980" cy="140" r="6" />
        <circle cx="1170" cy="330" r="8" />
        <circle cx="240" cy="380" r="6" />
      </g>
    </svg>
  );
}
