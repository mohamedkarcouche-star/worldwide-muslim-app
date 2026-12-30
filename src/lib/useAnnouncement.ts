import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FEED, readAnnouncement, type Announcement } from './announcement';

const KEY = 'announcement.seen.v1';
export const loadAnnouncement = async (): Promise<Announcement | null> => {
  const answer = await fetch(FEED, { cache: 'no-cache', credentials: 'omit' });
  if (!answer.ok) throw new Error(String(answer.status));
  return readAnnouncement(await answer.json(), new Date().toISOString().slice(0, 10));
};

/** Message en cours, sauf s'il a déjà été fermé. Hors ligne, il n'y en a simplement pas. */
export function useAnnouncement() {
  const [message, setMessage] = useState<Announcement | null>(null);
  useEffect(() => {
    let gone = false;
    Promise.all([loadAnnouncement(), AsyncStorage.getItem(KEY)]).then(([a, seen]) => { if (!gone && a && String(a.id) !== seen) setMessage(a); }).catch(() => {});
    return () => { gone = true; };
  }, []);
  const close = () => { if (message) AsyncStorage.setItem(KEY, String(message.id)).catch(() => {}); setMessage(null); };
  return { message, close };
}
