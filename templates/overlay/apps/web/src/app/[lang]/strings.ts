import { defineStrings } from "@__APP_SLUG__/core";

/**
 * Shared website texts: metadata and home page. The home page describes 1.0
 * (free, no account, everything on the phone): only announce accounts, sync
 * or __APP_NAME__ Plus once they are in service. No number that doesn't come
 * from the app itself.
 */
export const strings = defineStrings({
  en: {
    meta: {
      title: "__APP_NAME__ — __TAGLINE_EN__",
      description: "__TAGLINE_EN__ Free, no account, everything stays on your phone.",
      ogAlt: "__APP_NAME__",
    },
    home: {
      soon: "Coming soon to the App Store",
      tagline: "__TAGLINE_EN__",
      body: "One gesture when you open it, nothing in front of it. Free, in English and French, for iPhone.",
      facts: ["Free", "No account", "Your data stays on your phone"],
      terms: "Terms",
      privacy: "Privacy",
      support: "Support",
    },
  },
  fr: {
    meta: {
      title: "__APP_NAME__ — __TAGLINE_FR__",
      description: "__TAGLINE_FR__ Gratuit, sans compte, tout reste sur ton téléphone.",
      ogAlt: "__APP_NAME__",
    },
    home: {
      soon: "Bientôt sur l’App Store",
      tagline: "__TAGLINE_FR__",
      body: "Un seul geste à l’ouverture, rien devant. Gratuit, en français et en anglais, pour iPhone.",
      facts: ["Gratuit", "Sans compte", "Tes données restent sur ton téléphone"],
      terms: "Conditions",
      privacy: "Confidentialité",
      support: "Assistance",
    },
  },
});
