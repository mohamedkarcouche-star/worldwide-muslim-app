import Svg, { Path } from 'react-native-svg';

const PATHS = {
  prayer: 'M12 2.5c2.5 2.6 6 4.4 6 8.2H6c0-3.8 3.500-5.600 6-8.200zM4 10.700h16M5.500 10.700V21h13V10.700M9.500 21v-4.500a2.500 2.500 0 0 1 5 0V21',
  quran: 'M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2v-14c-3.500 0-6.500.500-8.500 2zM12 6.500v14',
  hadith: 'M7 3.5h11.5v17H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM5 18.5a2 2 0 0 1 2-2h11.5M9 8h6M9 11.500h4',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  back: 'M15 5l-7 7 7 7',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  chevron: 'M9 5l7 7-7 7',
  pin: 'M12 21c4.500-4.700 6.500-8 6.500-11a6.500 6.500 0 0 0-13 0c0 3 2 6.300 6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z',
  tasbeeh: 'M12 3a6.500 6.500 0 0 1 2 12.700M12 3a6.500 6.500 0 0 0-2 12.700M12 14.500v3M10.500 17.500h3L14.500 21.500h-5zM5.500 7.500h.01M18.500 7.500h.01M5.500 12h.01M18.500 12h.01M12 3h.01',
  bell: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M12 5V3',
  play: 'M8 5.500v13l10.500-6.500z',
  pause: 'M8.500 5.500v13M15.500 5.500v13',
  stop: 'M6 6l12 12M18 6L6 18',
  add: 'M12 5v14M5 12h14',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  next: 'M6 6v12l9-6zM18 6v12',
  undo: 'M8 5L4 9l4 4M4 9h9.500a5.500 5.500 0 0 1 0 11H9',
} as const;
export function Icon({ name, color, size = 24, flip, fill }: { name: keyof typeof PATHS; color: string; size?: number; flip?: boolean; fill?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={flip ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={PATHS[name]} stroke={color} strokeWidth={name === 'pause' ? 3 : 1.7} fill={fill || name === 'play' || name === 'next' ? color : 'none'} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
