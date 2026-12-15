import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { GameMap } from './components/GameMap';
import { track } from './analytics';
import { Header } from './components/Header';
import { Intro } from './components/Intro';
import { Panel } from './components/Panel';
import { StoryOverlay } from './components/StoryOverlay';
import { Tray } from './components/Tray';
import { WrongDialog } from './components/WrongDialog';
import { freshState, placeById, reducer, shortName, typeClass } from './game';
import { useCardDrag } from './useCardDrag';

/** A drop counts for the nearest unsolved pin within this many px of the ghost centre. */
const DROP_RADIUS = 46;
const SHAKE_MS = 700;
/** Matches the dialog's CSS fade-out (dlgOut .35s, starting at 5.65s). */
const DIALOG_MS = 6000;

/**
 * The id of the pin (matching `selector`) whose centre is nearest to a viewport point, within `radius`.
 * With `under`, only pins whose button contains the point count.
 */
function nearestPin(root: HTMLElement | null, selector: string, x: number, y: number, radius = Infinity, under = false) {
  let best: string | null = null;
  let bestDist = radius;
  for (const pin of root?.querySelectorAll<HTMLElement>(selector) ?? []) {
    const r = pin.getBoundingClientRect();
    if (under && (x < r.left || x > r.right || y < r.top || y > r.bottom)) continue;
    const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
    if (d <= bestDist) {
      bestDist = d;
      best = pin.dataset.place ?? null;
    }
  }
  return best;
}

export default function App() {
  const [s, dispatch] = useReducer(reducer, undefined, freshState);
  const [intro, setIntro] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);

  const hitTest = useCallback((x: number, y: number) => {
    // search solved pins too: a drop on a solved pin is a drop on nothing, not a guess at its unsolved neighbour
    const id = nearestPin(mapRef.current, '.pin', x, y, DROP_RADIUS);
    return id && !mapRef.current?.querySelector(`.pin.solved[data-place="${id}"]`) ? id : null;
  }, []);

  const { drag, begin, cancel, isClickSuppressed } = useCardDrag({
    hitTest,
    onStart: () => dispatch({ type: 'dragStart' }),
    onDrop: (card, pin) => dispatch(pin ? { type: 'attempt', card, pin } : { type: 'dragEnd' }),
    onTap: (id) => dispatch({ type: 'cardClick', id }),
  });

  // wrong attempt: stop the shake, then auto-close the red dialog (restarted on every new attempt)
  useEffect(() => {
    if (!s.shaking) return;
    const t = setTimeout(() => dispatch({ type: 'endShake' }), SHAKE_MS);
    return () => clearTimeout(t);
  }, [s.shaking, s.wrongN]);
  useEffect(() => {
    if (!s.dialog) return;
    const t = setTimeout(() => dispatch({ type: 'closeDialog' }), DIALOG_MS);
    return () => clearTimeout(t);
  }, [s.dialog, s.wrongN]);

  const closeReveal = useCallback(() => dispatch({ type: 'closeReveal' }), []);
  const closeDialog = useCallback(() => dispatch({ type: 'closeDialog' }), []);
  const total = s.order.length;
  const found = Object.keys(s.placed).length;

  const startedAt = useRef(0);
  const startGame = useCallback((source: 'intro' | 'restart') => {
    startedAt.current = Date.now();
    track('game_start', { source });
  }, []);
  const closeIntro = useCallback(() => {
    setIntro(false);
    startGame('intro');
  }, [startGame]);

  useEffect(() => {
    if (s.wrong) track('wrong_attempt', { card: s.wrong.card, pin: s.wrong.pin });
  }, [s.wrong]);
  useEffect(() => {
    if (found === total && startedAt.current) {
      track('game_complete', { mistakes: s.mistakes, duration_sec: Math.round((Date.now() - startedAt.current) / 1000), places: total });
      startedAt.current = 0;
    }
  }, [found, total, s.mistakes]);
  const ghost = drag && placeById(drag.id);

  return (
    <div className="app">
      <Header
        found={found}
        total={total}
        onRestart={() => {
          cancel();
          if (startedAt.current) track('game_restart', { found, mistakes: s.mistakes });
          dispatch({ type: 'restart' });
          startGame('restart');
        }}
      />

      <main className="stage">
        <Panel mistakes={s.mistakes} />
        <section className="mapcol">
          <GameMap
            ref={mapRef}
            placed={s.placed}
            targeting={!!(drag || s.selected)}
            hover={drag?.target ?? null}
            shake={s.shaking && s.wrong ? { pin: s.wrong.pin, n: s.wrongN } : null}
            onPinClick={(id, e) => {
              // Some pins sit close together on a phone and their buttons overlap, so a tap goes to the
              // overlapping pin nearest the finger rather than whichever button is on top. Keyboard clicks have no point.
              const at = e.detail === 0 ? null : nearestPin(mapRef.current, '.pin', e.clientX, e.clientY, Infinity, true);
              dispatch({ type: 'pinClick', id: at ?? id });
            }}
          />
        </section>
      </main>

      <Tray
        state={s}
        dragId={drag?.id ?? null}
        dragMoving={!!drag?.moving}
        onCardPointerDown={begin}
        onCardClick={(id) => !isClickSuppressed() && dispatch({ type: 'cardClick', id })}
        onSheet={(sheet) => dispatch({ type: 'sheet', sheet })}
      />

      {ghost && (
        <div className={`ghost ${typeClass(ghost)}`} style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          <span className="ctype">{ghost.type}</span>
          <span className="cname">{shortName(ghost)}</span>
        </div>
      )}

      {s.dialog && s.wrong && (
        <WrongDialog key={s.wrongN} place={placeById(s.wrong.card)} onClose={closeDialog} />
      )}

      {s.reveal && (
        <StoryOverlay key={s.reveal} place={placeById(s.reveal)} done={found === total} onClose={closeReveal} />
      )}

      {intro && <Intro onStart={closeIntro} />}
    </div>
  );
}
