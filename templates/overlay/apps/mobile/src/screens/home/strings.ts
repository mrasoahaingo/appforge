import { defineStrings } from '@__APP_SLUG__/core';

export const strings = defineStrings({
  en: {
    eyebrow: '__APP_NAME__',
    welcome: 'Your first day starts with one tap.',
    welcomeBody: 'No account, nothing to set up.',
    streakUnit: (days: number): string => (days === 1 ? 'day in a row' : 'days in a row'),
    grace: (count: number): string => (count === 1 ? 'including 1 grace day' : `including ${count} grace days`),
    doneToday: 'Done for today. See you tomorrow.',
    checkIn: 'Check in',
    undo: 'Undo today',
  },
  fr: {
    eyebrow: '__APP_NAME__',
    welcome: 'Ton premier jour commence d’un tap.',
    welcomeBody: 'Pas de compte, rien à régler.',
    streakUnit: (days: number): string => (days === 1 ? 'jour d’affilée' : 'jours d’affilée'),
    grace: (count: number): string => (count === 1 ? 'dont 1 jour pardonné' : `dont ${count} jours pardonnés`),
    doneToday: 'C’est fait pour aujourd’hui. À demain.',
    checkIn: 'Valider',
    undo: 'Annuler aujourd’hui',
  },
});
