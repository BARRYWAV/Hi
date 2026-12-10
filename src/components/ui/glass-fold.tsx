"use client";

import React from "react";

export interface GlassFoldProps {
  className?: string;
  style?: React.CSSProperties;
  /** Tema activo: "dark" | "light". */
  mode?: "dark" | "light";
}

/**
 * GlassFold
 * Fondo base nativo conforme a Apple HIG:
 * - Light mode: Gris claro de iOS (#F2F2F7)
 * - Dark mode: Negro puro de iOS (#000000)
 */
export function GlassFold({ className = "", style, mode = "dark" }: GlassFoldProps) {
  const isLight = mode === "light";

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`relative block w-full h-full select-none pointer-events-none overflow-hidden transition-colors duration-300 ${
        isLight ? "bg-[#F2F2F7]" : "bg-black"
      } ${className}`}
    />
  );
}

export default GlassFold;
