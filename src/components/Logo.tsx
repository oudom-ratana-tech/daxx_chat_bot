import React from "react";

interface LogoProps {
  className?: string;
}

/**
 * Minimalist gold SVG fusing a rounded chat bubble with flowing Khmer Kbach flame curves.
 */
export function Logo({ className = "h-10 w-10" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Gemini Khmer Logo"
    >
      <defs>
        <linearGradient id="gemini-khmer-gold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6BE8A" />
          <stop offset="50%" stopColor="#C89B62" />
          <stop offset="100%" stopColor="#9E713B" />
        </linearGradient>
      </defs>
      {/* Rounded chat bubble */}
      <path
        d="M16 14 H40 C45.5228 14 50 18.4772 50 24 V35 C50 40.5228 45.5228 45 40 45 H27 L17 52 V45 H16 C10.4772 45 6 40.5228 6 35 V24 C6 18.4772 10.4772 14 16 14 Z"
        stroke="url(#gemini-khmer-gold)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Three chat dots */}
      <circle cx="20" cy="29.5" r="2.3" fill="url(#gemini-khmer-gold)" />
      <circle cx="28" cy="29.5" r="2.3" fill="url(#gemini-khmer-gold)" />
      <circle cx="36" cy="29.5" r="2.3" fill="url(#gemini-khmer-gold)" />
      {/* Flowing Kbach flame curves embracing the right side */}
      <path
        d="M47 18 C54 14 57 8 53 4 C58 10 59 19 52 25 C56 27 59 33 55 39 C51 45 42 46 36 49 C44 51 54 48 58 40"
        stroke="url(#gemini-khmer-gold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 49 C48 53 45 58 39 58"
        stroke="url(#gemini-khmer-gold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
