/** Message de l'administrateur, lu par toutes les apps. Publié par .github/workflows/admin.yml, que seul le propriétaire du dépôt peut déclencher. */
export interface Announcement { id: number; text: Partial<Record<string, string>>; link?: string; until: string }
export const REPO = 'mohamedkarcouche-star/worldwide-muslim-app';
export const FEED = `https://raw.githubusercontent.com/${REPO}/admin/admin.json`;
export const MAX_TEXT = 300;

/** Rien de ce qui vient du réseau n'est cru sur parole : forme, longueur, date et adresse https sont vérifiées. */
export function readAnnouncement(raw: unknown, today: string): Announcement | null {
  if (!raw || typeof raw !== 'object') return null;
  const { id, text, link, until } = raw as Record<string, unknown>;
  if (!Number.isSafeInteger(id) || !text || typeof text !== 'object' || typeof until !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(until) || until < today) return null;
  const kept = Object.fromEntries(Object.entries(text).filter(([lang, v]) => /^[a-z]{2}$/.test(lang) && typeof v === 'string' && v.trim() && v.length <= MAX_TEXT));
  if (!Object.keys(kept).length) return null;
  return { id: id as number, text: kept, until, ...(isSafeLink(link) ? { link } : {}) };
}
export const isSafeLink = (link: unknown): link is string => typeof link === 'string' && link.length <= 300 && /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+([/?#][^\s<>"]*)?$/i.test(link);
export const textFor = (a: Announcement, lang: string) => a.text[lang] ?? a.text.en ?? a.text.fr ?? Object.values(a.text)[0]!;

/** Page GitHub préremplie : c'est la connexion GitHub du propriétaire qui autorise la publication, aucun secret n'est dans l'app. */
export function publishUrl(content: Omit<Announcement, 'id'> | { clear: true }) {
  const title = 'clear' in content ? '[Admin] Retirer le message' : '[Admin] Message aux utilisateurs';
  const body = `Touchez le bouton vert pour confirmer. Ne changez rien ci-dessous.\n\n\`\`\`json\n${JSON.stringify(content, null, 1)}\n\`\`\`\n`;
  return `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
