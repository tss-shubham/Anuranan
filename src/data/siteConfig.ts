import settings from '../content/settings.json';

/**
 * Site-wide text. The values live in src/content/settings.json and are edited from the /admin page
 * (Site settings). Defaults below keep the site working if a field is blank or missing.
 * An empty ISSN or social link is hidden from the page instead of showing a placeholder.
 */
const DEFAULTS = {
  name: 'Anuranan',
  tagline: 'An E-Magazine of Science, Engineering & Technology',
  university: 'The Neotia University',
  school: 'School of Science and Technology',
  address: '',
  email: '',
  issn: '',
  social: { instagram: '', facebook: '', x: '', linkedin: '', youtube: '', whatsapp: '' },
};

type Saved = Partial<Omit<typeof DEFAULTS, 'social'>> & { social?: Partial<typeof DEFAULTS.social> };
const saved = settings as Saved;

export const SITE = {
  ...DEFAULTS,
  ...saved,
  social: { ...DEFAULTS.social, ...saved.social },
};
