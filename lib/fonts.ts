import { Bricolage_Grotesque, Fraunces, Hind, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';

export const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-display', display: 'swap' });
export const body = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-body', display: 'swap' });
export const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--font-mono', display: 'swap' });
export const serif = Fraunces({ subsets: ['latin'], weight: ['500', '600'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
export const hindi = Hind({ subsets: ['devanagari', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-hindi', display: 'swap' });
