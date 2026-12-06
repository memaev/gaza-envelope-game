import { useLayoutEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, UIEvent } from 'react';
import { placeById, shortName, typeClass, type GameState, type Sheet } from '../game';
import { CheckIcon, ChevronIcon } from './icons';

const SHEETS: Sheet[] = ['peek', 'mid', 'full'];
const SWIPE = 24;
/** Longer than the sheet's .32s height transition (see .tray in index.css). */
const SHEET_SETTLE_MS = 450;

interface Props {
  state: GameState;
  dragId: string | null;
  /** The lifted card is moving: shrink the sheet so the map is free. */
  dragMoving: boolean;
  onCardPointerDown: (id: string, e: ReactPointerEvent) => void;
  onCardClick: (id: string) => void;
  onSheet: (sheet: Sheet) => void;
}

function statusText(s: GameState, activeId: string | null, done: boolean): string {
  if (done) return 'כל הכבוד! חשפתם את כל הסיפורים. אפשר ללחוץ על כרטיסייה כדי לקרוא שוב.';
  if (s.msg === 'wrong' && s.wrong) return `טעות. אנא נסה שוב. רמז: ${placeById(s.wrong.card).hint}`;
  if (activeId) {
    const p = placeById(activeId);
    return `${shortName(p)} – רמז: ${p.hint}`;
  }
  if (s.msg === 'right') return 'נכון! קראו את הסיפור שמאחורי הכרטיסייה.';
  if (s.msg === 'noCard') return 'בחרו קודם כרטיסייה מהמדף, ואז הקישו על נקודה במפה.';
  return 'הקישו על כרטיסייה ואז על נקודה במפה. אפשר גם להחזיק כרטיסייה ולגרור אותה.';
}

/** The card shelf. On phones it is a bottom sheet with peek / mid / full heights. */
export function Tray({ state: s, dragId, dragMoving, onCardPointerDown, onCardClick, onSheet }: Props) {
  const total = s.order.length;
  const found = Object.keys(s.placed).length;
  const done = found === total;
  const grabY = useRef<number | null>(null);
  // the sheet was opened by scrolling the gallery, so scrolling back to the top closes it again
  const autoExpanded = useRef(false);
  // While the sheet changes height, the browser clamps/snaps the gallery's scroll position and fires
  // scroll events the user did not make; reacting to those would bounce the sheet straight back to full.
  const sheet = dragMoving ? 'peek' : s.sheet;
  const settleUntil = useRef(0);
  useLayoutEffect(() => {
    settleUntil.current = performance.now() + SHEET_SETTLE_MS;
  }, [sheet]);

  const setSheet = (sheet: Sheet, auto = false) => {
    autoExpanded.current = auto;
    onSheet(sheet);
  };
  const step = (dir: 1 | -1) => {
    const k = Math.max(0, Math.min(SHEETS.length - 1, SHEETS.indexOf(s.sheet) + dir));
    setSheet(SHEETS[k]);
  };
  const toggleDir = (): 1 | -1 => (s.sheet === 'full' ? -1 : 1);

  const onGrabUp = (e: ReactPointerEvent) => {
    const y0 = grabY.current;
    grabY.current = null;
    if (y0 === null) return;
    const dy = e.clientY - y0;
    step(dy < -SWIPE ? 1 : dy > SWIPE ? -1 : toggleDir());
  };

  const onCardsScroll = (e: UIEvent<HTMLDivElement>) => {
    if (dragId || performance.now() < settleUntil.current) return;
    const top = e.currentTarget.scrollTop;
    if (top > 12 && s.sheet === 'mid') setSheet('full', true);
    else if (top <= 2 && s.sheet === 'full' && autoExpanded.current) setSheet('mid');
  };

  return (
    <section className={`tray sheet-${sheet}`} aria-label="מדף הכרטיסיות">
      <button
        type="button"
        className="grab"
        aria-label={s.sheet === 'full' ? 'כיווץ מדף הכרטיסיות' : 'הרחבת מדף הכרטיסיות'}
        onPointerDown={(e) => {
          grabY.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={onGrabUp}
        onPointerCancel={() => (grabY.current = null)}
        // keyboard activation only: a real tap/swipe is handled on pointer up
        onClick={(e) => e.detail === 0 && step(toggleDir())}
      >
        <span />
      </button>
      <div className="trayhead">
        <b>מדף הכרטיסיות · נשארו {total - found}</b>
        <div className="status" aria-live="polite">
          {statusText(s, dragId ?? s.selected, done)}
        </div>
      </div>
      <div className="cards" onScroll={onCardsScroll}>
        {s.order.map((id) => {
          const p = placeById(id);
          const placed = !!s.placed[id];
          let cls = `card ${typeClass(p)}`;
          if (placed) cls += ' placed';
          if (s.selected === id) cls += ' sel';
          if (dragId === id) cls += ' lift';
          if (s.shaking && s.wrong?.card === id) cls += ` shk${s.wrongN % 2}`;
          return (
            <button
              key={id}
              type="button"
              className={cls}
              aria-pressed={s.selected === id}
              aria-label={placed ? `נחשף: ${p.name}. לקריאת הסיפור שוב` : `כרטיסייה: ${p.name}, ${p.type}. בחירה, ואז הקשה על נקודה במפה`}
              onPointerDown={placed ? undefined : (e) => onCardPointerDown(id, e)}
              onClick={() => {
                autoExpanded.current = false;
                onCardClick(id);
              }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <span className="ctype">{p.type}</span>
              {placed ? (
                <>
                  <span className="cname small">{shortName(p)}</span>
                  <span className="cdone">
                    <CheckIcon size={14} />
                    <span>לקריאה שוב</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="cname">{shortName(p)}</span>
                  <span className="chev" aria-hidden="true">
                    <ChevronIcon />
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
