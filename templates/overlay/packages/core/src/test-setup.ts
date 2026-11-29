import { beforeEach } from 'vitest';

import { setLocale } from './i18n';

// Every test starts in English, the default language. A French test asks for
// it itself (`setLocale('fr')` or `withLocale('fr', …)`).
beforeEach(() => {
  setLocale('en');
});
