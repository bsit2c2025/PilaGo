/** PilaGo's shared inline SVG brand lockups. */
export function TVHeaderBadge() {
  return (
    <div
      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[var(--accent-gold)] text-[#0A1E3F] flex flex-col items-center justify-center p-1.5 shrink-0 shadow-md border border-amber-300/60 select-none"
      aria-label="PilaGo Terminal Submark"
    >
      <svg
        viewBox="0 0 110 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M82 3C73.7 3 67 9.7 67 18C67 27.9 82 40 82 40C82 40 97 27.9 97 18C97 9.7 90.3 3 82 3ZM82 23.2C79.1 23.2 76.8 20.9 76.8 18C76.8 15.1 79.1 12.8 82 12.8C84.9 12.8 87.2 15.1 87.2 18C87.2 20.9 84.9 23.2 82 23.2Z"
          fill="#0077E6"
        />
        <rect x="8" y="22" width="13" height="3.2" rx="1.6" fill="#0077E6" />
        <rect x="4" y="28.5" width="16" height="3.2" rx="1.6" fill="#0077E6" />
        <rect x="7" y="35" width="12" height="3.2" rx="1.6" fill="#0077E6" />
        <path
          d="M27 20C28 14 40 10.5 53 10.5C61 10.5 67 13.5 68.5 18L27 20Z"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M28 20L24 37H59L66.5 29L68.5 18L28 20Z"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M32 22.5H49L52 35H30L32 22.5Z"
          fill="#FFFFFF"
          stroke="#0A1E3F"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="41" r="6.5" fill="#0A1E3F" />
        <circle cx="27" cy="41" r="2.8" fill="#FFFFFF" />
        <circle cx="74" cy="42" r="7.2" fill="#0A1E3F" />
        <circle cx="74" cy="42" r="3" fill="#FFFFFF" />
        <path
          d="M14 51C39 46 68 46 94 51.5C68 49 39 49 14 51Z"
          fill="#0A1E3F"
        />
        <text
          x="17"
          y="81"
          fill="#0A1E3F"
          fontSize="33"
          fontWeight="900"
          fontStyle="italic"
          fontFamily="'Inter', 'Arial Black', sans-serif"
        >
          P
        </text>
        <text
          x="48"
          y="81"
          fill="#0077E6"
          stroke="#0A1E3F"
          strokeWidth="1.2"
          fontSize="33"
          fontWeight="900"
          fontStyle="italic"
          fontFamily="'Inter', 'Arial Black', sans-serif"
        >
          G
        </text>
      </svg>
    </div>
  );
}
/**
 * Circular Speed-Line Seal with 'PG' and Location Pin
 */
export function PilaGoMonogram({ className = 'w-10 h-10', inverted = false }) {
  const primaryStroke = inverted ? '#FFFFFF' : 'var(--text-primary)';
  const accentStroke = inverted ? '#38BDF8' : 'var(--brand-primary)';

  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 22C25 14 33 10 43 10C59 10 71 23 71 40C71 54 62 66 49 69"
        stroke={accentStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M36 69C23 67 14 56 14 43"
        stroke={primaryStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path d="M5 27H23" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M2 34H21" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M6 41H20" stroke={primaryStroke} strokeWidth="3.5" strokeLinecap="round" />
      <text
        x="21"
        y="46"
        fill={primaryStroke}
        fontSize="24"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Arial Black, sans-serif"
      >
        P
      </text>
      <text
        x="41"
        y="46"
        fill={accentStroke}
        fontSize="24"
        fontWeight="900"
        fontStyle="italic"
        fontFamily="Arial Black, sans-serif"
      >
        G
      </text>
      <path
        d="M42 48C36.5 48 32 52.3 32 57.7C32 64.5 42 74 42 74C42 74 52 64.5 52 57.7C52 52.3 47.5 48 42 48ZM42 61.5C39.8 61.5 38 59.7 38 57.5C38 55.3 39.8 53.5 42 53.5C44.2 53.5 46 55.3 46 57.5C46 59.7 44.2 61.5 42 61.5Z"
        fill={accentStroke}
      />
    </svg>
  );
}

/**
 * Full Navbar Brand Lockup: Tricycle Emblem + Bold Italic PilaGo Wordmark
 */
export function PilaGoLogoLockup({ darkMode }) {
  const hullStroke = darkMode ? '#E2E8F0' : '#0A1E3F';
  const wheelFill = darkMode ? '#38BDF8' : '#0A1E3F';
  const accentBlue = darkMode ? '#38BDF8' : '#0077E6';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 112 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-11 h-7 sm:w-12 sm:h-8 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M84 4C75.7 4 69 10.7 69 19C69 28.9 84 41 84 41C84 41 99 28.9 99 19C99 10.7 92.3 4 84 4ZM84 24.2C81.1 24.2 78.8 21.9 78.8 19C78.8 16.1 81.1 13.8 84 13.8C86.9 13.8 89.2 16.1 89.2 19C89.2 21.9 86.9 24.2 84 24.2Z"
          fill={accentBlue}
        />
        <rect x="8" y="23" width="14" height="3.2" rx="1.6" fill={accentBlue} />
        <rect x="4" y="29.5" width="17" height="3.2" rx="1.6" fill={accentBlue} />
        <rect x="7" y="36" width="13" height="3.2" rx="1.6" fill={accentBlue} />
        <path
          d="M28 21C29 15 41 11.5 54 11.5C62 11.5 68 14.5 69.5 19L28 21Z"
          fill={accentBlue}
          stroke={hullStroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M29 21L25 38H60L67.5 30L69.5 19L29 21Z"
          fill={accentBlue}
          stroke={hullStroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M33 23.5H50L53 36H31L33 23.5Z"
          fill="#FFFFFF"
          stroke={hullStroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="42" r="6.5" fill={wheelFill} />
        <circle cx="28" cy="42" r="2.8" fill="#FFFFFF" />
        <circle cx="75" cy="43" r="7.2" fill={wheelFill} />
        <circle cx="75" cy="43" r="3" fill="#FFFFFF" />
        <path
          d="M14 53C40 48 69 48 96 53.5C69 51 40 51 14 53Z"
          fill={hullStroke}
        />
      </svg>
      <span className="text-xl sm:text-2xl font-black italic tracking-tight leading-none">
        <span className="text-[var(--text-primary)]">Pila</span>
        <span className="text-[var(--brand-primary)]">Go</span>
      </span>
    </div>
  );
}
