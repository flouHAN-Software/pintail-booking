// Pintail design tokens. Values come from the approved identity (KIMLIK.md, 26 Nov 2026).
// Contrast ratios are checked against WCAG 2.x in the identity page and in scripts/check.mjs.

export type Scheme = 'light' | 'dark';

export type ToneKey = 'kesim' | 'renk' | 'bakim' | 'tirnak' | 'kas' | 'makyaj';

export type Colors = {
  zemin: string; // app background, warm cream / dark plum
  yuzey: string; // cards, sheets, tab bar
  yuzey2: string; // pressed and quiet fills
  metin: string; // all reading text
  metin2: string;
  metin3: string; // faintest reading text
  pasif: string; // disabled only, never reading text
  cizgi: string; // hairlines
  cerceve: string; // input and unselected control borders (3:1)
  ruj: string; // brand colour
  rujUstu: string; // text on ruj
  rujYazi: string; // ruj used as text: links, selected
  pudra: string; // large soft fields
  sahne: string; // stage: brand header, confirmation
  sahneUstu: string;
  bordo: string;
  bordoUstu: string;
  odak: string; // focus ring
  tones: Record<ToneKey, { serit: string; zemin: string }>;
};

export const palette: Record<Scheme, Colors> = {
  light: {
    zemin: '#FBF1EB',
    yuzey: '#FFFAF7',
    yuzey2: '#F5E4DE',
    metin: '#2A1119',
    metin2: '#5B3A44',
    metin3: '#76535D',
    pasif: '#A88C93',
    cizgi: '#EBD6D4',
    cerceve: '#957680',
    ruj: '#A8124A',
    rujUstu: '#FFF1EC',
    rujYazi: '#9E1043',
    pudra: '#F7D6DE',
    sahne: '#A8124A',
    sahneUstu: '#FFF1EC',
    bordo: '#4A0A21',
    bordoUstu: '#FFF1EC',
    odak: '#2A1119',
    tones: {
      kesim: { serit: '#4C6578', zemin: '#E2E9EF' },
      renk: { serit: '#A8124A', zemin: '#F8DBE3' },
      bakim: { serit: '#4F6B34', zemin: '#E2EBD6' },
      tirnak: { serit: '#74449A', zemin: '#EDE2F4' },
      kas: { serit: '#7A4826', zemin: '#F2E4D7' },
      makyaj: { serit: '#8C6200', zemin: '#F7EACA' },
    },
  },
  dark: {
    zemin: '#150A0E',
    yuzey: '#211218',
    yuzey2: '#2C1820',
    metin: '#FBEDEE',
    metin2: '#DCC2C8',
    metin3: '#B8979F',
    pasif: '#7A5E66',
    cizgi: '#3A2229',
    cerceve: '#8C6D76',
    ruj: '#F0598C',
    rujUstu: '#1A0A10',
    rujYazi: '#FF8FB1',
    pudra: '#4C1B2E',
    sahne: '#5C0B2A',
    sahneUstu: '#FFF1EC',
    bordo: '#2C0815',
    bordoUstu: '#FFF1EC',
    odak: '#FBEDEE',
    tones: {
      kesim: { serit: '#9DB8CC', zemin: '#1C262E' },
      renk: { serit: '#F0598C', zemin: '#36121F' },
      bakim: { serit: '#A6C487', zemin: '#1D2716' },
      tirnak: { serit: '#C9A4E6', zemin: '#2A1C35' },
      kas: { serit: '#D9A47E', zemin: '#2D1F15' },
      makyaj: { serit: '#E2B954', zemin: '#30260E' },
    },
  },
};

// Natural hair shades from the colour chart. Illustration only, never text or controls.
export const hairShades = {
  '3/0': ['#24160F', '#33201A', '#422B20', '#2B1A14'],
  '5/5': ['#4A1C1A', '#5E2622', '#72302A', '#53201D'],
  '6/34': ['#7A3E1C', '#8E4C24', '#A35C2E', '#844522'],
  '7/3': ['#8F6738', '#A57A45', '#B98D55', '#9A6F3E'],
  '9/1': ['#C2AD88', '#D3C09C', '#E2D2B4', '#CBB794'],
  ruj: ['#8E0E3D', '#A8124A', '#C21E5A', '#9C1043'],
  pudra: ['#E28FAA', '#EEA9BF', '#F6C2D2', '#E89DB4'],
  sahneLight: ['#FFF1EC', '#F6C2D2', '#EEA9BF', '#C21E5A'],
  sahneDark: ['#FFF1EC', '#F0598C', '#C21E5A', '#8E1A47'],
} as const;

// 4 px base. Spacing scale from the identity.
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 14: 56, 20: 80 } as const;

export const radius = { tag: 9, control: 14, sheet: 26, arch: 999 } as const;

// Breakpoints: phone below 768 (bottom tabs), rail 768-1279, full side menu from 1280.
export const bp = { rail: 768, full: 1280 } as const;

export const touch = { min: 48, primary: 56 } as const;

export const motion = { fast: 140, med: 260, slow: 480 } as const;
