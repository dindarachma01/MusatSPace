interface LeafAccentProps {
  className?: string
}

export function LeafAccent({ className = "" }: LeafAccentProps) {
  return (
    <svg
      viewBox="0 0 60 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M30 75 C10 55 2 35 8 15 C14 0 30 5 30 5 C30 5 46 0 52 15 C58 35 50 55 30 75Z"
        fill="#2D5A40"
        opacity="0.35"
      />
      <line
        x1="30"
        y1="75"
        x2="30"
        y2="10"
        stroke="#2D5A40"
        strokeWidth="1.5"
        opacity="0.5"
      />
    </svg>
  )
}
