export function Logo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d0bcff" />
          <stop offset="50%" stopColor="#a078ff" />
          <stop offset="100%" stopColor="#6d3bd7" />
        </linearGradient>
        <linearGradient id="innerGlow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#d0bcff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#a078ff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {/* Outer ring */}
      <circle 
        cx="20" 
        cy="20" 
        r="18" 
        stroke="url(#logoGradient)" 
        strokeWidth="2.5"
        fill="none"
      />
      {/* Inner filled circle with gradient */}
      <circle 
        cx="20" 
        cy="20" 
        r="12" 
        fill="url(#logoGradient)"
      />
      {/* Inner glow overlay */}
      <circle 
        cx="20" 
        cy="20" 
        r="12" 
        fill="url(#innerGlow)"
      />
      {/* Center highlight */}
      <circle 
        cx="20" 
        cy="20" 
        r="4" 
        fill="#15121b"
        opacity="0.6"
      />
    </svg>
  )
}
