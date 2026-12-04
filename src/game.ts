import { PLACES, type Place, type PlaceType } from './data';

export type Sheet = 'peek' | 'mid' | 'full';
export type Msg = 'idle' | 'right' | 'wrong' | 'noCard';

export interface GameState {
  order: string[];
  placed: Record<string, true>;
  mistakes: number;
  selected: string | null;
  reveal: string | null;
  sheet: Sheet;
  msg: Msg;
  /** The latest wrong attempt: its card fills the red dialog and the hint in the status line. */
  wrong: { card: string; pin: string } | null;
  /** Bumped on every wrong attempt so the shake and dialog animations replay. */
  wrongN: number;
  shaking: boolean;
  dialog: boolean;
}

export type Action =
  | { type: 'restart' }
  | { type: 'attempt'; card: string; pin: string }
  | { type: 'cardClick'; id: string }
  | { type: 'pinClick'; id: string }
  | { type: 'dragStart' }
  | { type: 'dragEnd' }
  | { type: 'closeReveal' }
  | { type: 'endShake' }
  | { type: 'closeDialog' }
  | { type: 'sheet'; sheet: Sheet };

const TYPE_CLASS: Record<PlaceType, string> = {
  'אתר הנצחה': 't-site',
  'אנדרטה': 't-monument',
  'מצפה': 't-lookout',
  'יער': 't-forest',
};
export const typeClass = (p: Place) => TYPE_CLASS[p.type];

const BY_ID = new Map(PLACES.map((p) => [p.id, p]));
export const placeById = (id: string): Place => BY_ID.get(id)!;
export const shortName = (p: Place) => p.label ?? p.name;

/** The map's frame; must match LON0/LAT1 and the spans in tools/mapsvg.py. */
const LON0 = 34.23;
const LON_SPAN = 0.38;
const LAT1 = 31.54;
const LAT_SPAN = (LON_SPAN * 0.52) / 0.48;

/** Pin position in % of the map. `nudge` (in % of the map) moves pins that would otherwise overlap. */
export const pinPosition = (p: Place) => ({
  left: `${(((p.lon - LON0) / LON_SPAN) * 100 + (p.nudge?.[0] ?? 0)).toFixed(3)}%`,
  top: `${(((LAT1 - p.lat) / LAT_SPAN) * 100 + (p.nudge?.[1] ?? 0)).toFixed(3)}%`,
});

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function freshState(): GameState {
  return {
    order: shuffled(PLACES.map((p) => p.id)),
    placed: {},
    mistakes: 0,
    selected: null,
    reveal: null,
    sheet: 'mid',
    msg: 'idle',
    wrong: null,
    wrongN: 0,
    shaking: false,
    dialog: false,
  };
}

function attempt(s: GameState, card: string, pin: string): GameState {
  if (s.placed[pin]) return { ...s, msg: 'idle' };
  if (card === pin) {
    return {
      ...s,
      placed: { ...s.placed, [card]: true },
      reveal: card,
      // a drag can place a card other than the tap-selected one; keep that selection
      selected: s.selected === card ? null : s.selected,
      msg: 'right',
      shaking: false,
      dialog: false,
    };
  }
  return {
    ...s,
    mistakes: s.mistakes + 1,
    msg: 'wrong',
    // the dialog and hint now talk about this card, so a following pin tap should try it too
    selected: card,
    wrong: { card, pin },
    wrongN: s.wrongN + 1,
    shaking: true,
    dialog: true,
  };
}

export function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'restart':
      return freshState();
    case 'attempt':
      return attempt(s, a.card, a.pin);
    case 'cardClick':
      if (s.placed[a.id]) return { ...s, reveal: a.id, dialog: false };
      return {
        ...s,
        dialog: false,
        selected: s.selected === a.id ? null : a.id,
        msg: 'idle',
        // a full sheet would cover the map, so step it down to make room for the pin tap
        sheet: s.sheet === 'full' ? 'mid' : s.sheet,
      };
    case 'pinClick':
      if (s.placed[a.id]) return { ...s, reveal: a.id, dialog: false };
      return s.selected ? attempt(s, s.selected, a.id) : { ...s, msg: 'noCard', dialog: false };
    case 'dragStart':
      // keep `selected`: a hold that ends without moving is a tap, and a drop on nothing should change nothing
      return { ...s, msg: 'idle', dialog: false };
    case 'dragEnd':
      return { ...s, msg: 'idle' };
    case 'closeReveal':
      return { ...s, reveal: null, msg: 'idle' };
    case 'endShake':
      return { ...s, shaking: false };
    case 'closeDialog':
      return { ...s, dialog: false };
    case 'sheet':
      return { ...s, sheet: a.sheet };
  }
}
