// Centralized configuration and fallback constants

export const APP_CONFIG = {
  name: "Zlaviya Store",
  defaultCurrency: "Rs.",
  defaultCity: "Pakistan",
  orderPrefix: "ZS-",
  defaultPlaceholderImage: "/placeholder.png",
  // Cloudinary image base or sample fallback
  cloudinaryPlaceholder: "/placeholder.png",
  // Brand color palette constants for category badges (presentation styling)
  categoryColorAccents: [
    "bg-sky-50 hover:bg-sky-100/70 border-sky-100",
    "bg-amber-50 hover:bg-amber-100/70 border-amber-100",
    "bg-indigo-50 hover:bg-indigo-100/70 border-indigo-100",
    "bg-rose-50 hover:bg-rose-100/70 border-rose-100",
    "bg-emerald-50 hover:bg-emerald-100/70 border-emerald-100",
    "bg-purple-50 hover:bg-purple-100/70 border-purple-100",
  ],
} as const;

