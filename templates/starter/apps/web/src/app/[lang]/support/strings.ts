import { defineStrings } from "@__APP_SLUG__/core";

type Answer = { id: string; question: string; answer: string[] };

/**
 * Support page texts (App Store Support URL). They describe 1.0: no account,
 * everything on the phone. Add the app's own questions; revisit when accounts
 * or __APP_NAME__ Plus open (`LEGAL.features`).
 */
export const strings = defineStrings<{
  title: string;
  description: string;
  intro: string;
  contactTitle: string;
  contactBody: string;
  contactNote: string;
  faqTitle: string;
  faq: Answer[];
}>({
  en: {
    title: "Support",
    description: "Help with __APP_NAME__, and how to reach us.",
    intro: "A question, something that doesn’t work as you expected, an idea? Here are the quick answers, and how to write to us.",
    contactTitle: "Write to us",
    contactBody: "One email is enough, in English or in French:",
    contactNote:
      "Tell us your iPhone model and iOS version if something isn’t working; a screenshot helps too. We usually reply within a few days.",
    faqTitle: "Quick answers",
    faq: [
      {
        id: "account",
        question: "Do I need an account?",
        answer: ["No. In this version, __APP_NAME__ works without an account and without signing up."],
      },
      {
        id: "data",
        question: "Where is my data kept?",
        answer: [
          "On your phone, and only there. We don’t receive it: there is no server behind the app.",
          "Deleting the app deletes your data with it.",
        ],
      },
      {
        id: "language",
        question: "How do I change the language?",
        answer: [
          "__APP_NAME__ follows your iPhone’s language: French if your iPhone is in French, English otherwise. To choose a different language for __APP_NAME__ only, open the Settings app, then __APP_NAME__, then Language.",
          "If that option doesn’t appear, add the language in Settings, General, Language & Region first.",
        ],
      },
    ],
  },
  fr: {
    title: "Assistance",
    description: "De l’aide sur __APP_NAME__, et comment nous écrire.",
    intro: "Une question, quelque chose qui ne marche pas comme prévu, une idée ? Voici les réponses rapides, et comment nous écrire.",
    contactTitle: "Nous écrire",
    contactBody: "Un e-mail suffit, en français ou en anglais :",
    contactNote:
      "Si quelque chose ne marche pas, indique le modèle de ton iPhone et ta version d’iOS ; une capture d’écran aide aussi. Nous répondons en général en quelques jours.",
    faqTitle: "Réponses rapides",
    faq: [
      {
        id: "account",
        question: "Faut-il un compte ?",
        answer: ["Non. Dans cette version, __APP_NAME__ fonctionne sans compte et sans inscription."],
      },
      {
        id: "data",
        question: "Où sont gardées mes données ?",
        answer: [
          "Sur ton téléphone, et seulement là. Nous ne les recevons pas : il n’y a pas de serveur derrière l’app.",
          "Supprimer l’app supprime aussi tes données.",
        ],
      },
      {
        id: "language",
        question: "Comment changer de langue ?",
        answer: [
          "__APP_NAME__ suit la langue de ton iPhone : le français si ton iPhone est en français, l’anglais sinon. Pour choisir une autre langue pour __APP_NAME__ seulement, ouvre l’app Réglages, puis __APP_NAME__, puis Langue.",
          "Si l’option n’apparaît pas, ajoute d’abord la langue dans Réglages, Général, Langue et région.",
        ],
      },
    ],
  },
});
