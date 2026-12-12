import { cn } from "@/lib/utils"

/** Petit motif étoile marocaine (khatam) — élément décoratif discret. */
export function ZelligeStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5", className)}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 1l2.9 5.2 5.9.9-4 4.3 1 5.9L12 20l-5.7 2.5 1-5.9-4-4.3 5.9-.9L12 1z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.5l1.8 3.2 3.6.6-2.5 2.6.6 3.6L12 17.6l-3.6 1.5.6-3.6-2.5-2.6 3.6-.6L12 5.5z"
        fill="currentColor"
        opacity="0.25"
      />
    </svg>
  )
}

/** Séparateur horizontal orné avec étoile centrale. */
export function ZelligeDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4 text-accent", className)}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-accent/70" />
      <ZelligeStar className="size-5" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-accent/70" />
    </div>
  )
}

/** Petit label de section stylé. */
export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-2 text-accent">
      <ZelligeStar className="size-4" />
      <span className="text-sm font-medium uppercase tracking-[0.25em]">{children}</span>
      <ZelligeStar className="size-4" />
    </div>
  )
}
