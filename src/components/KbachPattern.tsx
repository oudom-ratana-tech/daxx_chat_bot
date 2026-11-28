import React from "react";

interface KbachPatternProps {
  idSuffix?: string;
  className?: string;
}

/**
 * Lightweight inline SVG pattern of traditional Khmer Kbach floral/scroll motifs.
 * Rendered at very low opacity (5%–7%) with a soft radial fade.
 */
export function KbachPattern({ idSuffix = "main", className = "" }: KbachPatternProps) {
  const patternId = `kbach-motif-${idSuffix}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden kbach-radial-mask opacity-[0.06] ${className}`}
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Central diamond lotus bud (Kbach Pka Chan) */}
            <path
              d="M60 14 C66 28, 76 38, 90 44 C76 50, 66 60, 60 74 C54 60, 44 50, 30 44 C44 38, 54 28, 60 14 Z"
              fill="none"
              stroke="#C89B62"
              strokeWidth="1.25"
            />
            <path
              d="M60 26 C64 34, 70 40, 78 44 C70 48, 64 54, 60 62 C56 54, 50 48, 42 44 C50 40, 56 34, 60 26 Z"
              fill="none"
              stroke="#D4A373"
              strokeWidth="0.9"
            />
            {/* Flowing Kbach flame scrolls */}
            <path
              d="M12 18 C24 8, 38 14, 34 28 C31 36, 20 35, 22 25"
              fill="none"
              stroke="#C89B62"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M108 18 C96 8, 82 14, 86 28 C89 36, 100 35, 98 25"
              fill="none"
              stroke="#C89B62"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M12 102 C24 112, 38 106, 34 92 C31 84, 20 85, 22 95"
              fill="none"
              stroke="#C89B62"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M108 102 C96 112, 82 106, 86 92 C89 84, 100 85, 98 95"
              fill="none"
              stroke="#C89B62"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            {/* Connecting vine filigree */}
            <path
              d="M0 60 Q15 48 30 60 T60 90 T90 60 T120 60"
              fill="none"
              stroke="#C89B62"
              strokeWidth="0.85"
              strokeDasharray="2 3"
            />
            <circle cx="60" cy="44" r="2.2" fill="#D4A373" />
            <circle cx="15" cy="60" r="1.5" fill="#C89B62" />
            <circle cx="105" cy="60" r="1.5" fill="#C89B62" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
