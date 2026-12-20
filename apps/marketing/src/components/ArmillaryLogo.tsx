import React from "react";

interface ArmillaryLogoProps {
  size?: number;
  className?: string;
}

export function ArmillaryLogo({ size = 30, className }: ArmillaryLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nav-brass" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f2d28b" />
          <stop offset="55%" stopColor="#d4a853" />
          <stop offset="100%" stopColor="#9e7428" />
        </linearGradient>
        <linearGradient id="nav-cyan" x1="12" y1="52" x2="52" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#4cc9f0" />
        </linearGradient>
        <radialGradient id="nav-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7ce0ff" />
          <stop offset="60%" stopColor="#4cc9f0" />
          <stop offset="100%" stopColor="#0b3b5a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="#0b111e" stroke="#23324d" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="22" stroke="url(#nav-brass)" strokeWidth="2.4" />
      <line x1="32" y1="6" x2="32" y2="11" stroke="#d4a853" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="32" y1="53" x2="32" y2="58" stroke="#d4a853" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse
        cx="32"
        cy="32"
        rx="22"
        ry="9.5"
        transform="rotate(-28 32 32)"
        stroke="url(#nav-cyan)"
        strokeWidth="2"
        opacity="0.92"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="20.5"
        ry="8.5"
        transform="rotate(34 32 32)"
        stroke="url(#nav-brass)"
        strokeWidth="1.7"
        opacity="0.88"
      />
      <circle cx="14.5" cy="22.5" r="2.1" fill="#4cc9f0" />
      <circle cx="49" cy="42.5" r="1.9" fill="#f2d28b" />
      <circle cx="32" cy="32" r="8" fill="url(#nav-core)" opacity="0.45" />
      <circle cx="32" cy="32" r="3.8" fill="#4cc9f0" stroke="#e6f7ff" strokeWidth="1" />
    </svg>
  );
}
