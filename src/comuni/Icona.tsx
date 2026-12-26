// Icone SVG disegnate a mano, senza librerie.
const P = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
}

export function Icona({ name }: { name: "whatsapp" | "mail" | "close" | "instagram" | "arrow" | "shield" | "cloud" | "pin" | "star" | "clock" | "phone" }) {
  switch (name) {
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      )
    case "mail":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      )
    case "close":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
        </svg>
      )
    case "arrow":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case "shield":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case "cloud":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7Z" />
          <path d="M9 21l1-2M13 21l1-2" />
        </svg>
      )
    case "pin":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
      )
    case "star":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
        </svg>
      )
    case "clock":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case "phone":
      return (
        <svg viewBox="0 0 24 24" {...P} aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      )
  }
}
