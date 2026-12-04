import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

/** On touch a card is picked up only after this hold, so the card gallery can still scroll. */
const HOLD_MS = 230;
/** On touch the ghost floats above the finger so the finger does not hide the pin. */
const TOUCH_LIFT = 64;
const MOUSE_SLOP = 8;
const TOUCH_SLOP = 10;

export interface DragView {
  id: string;
  x: number;
  y: number;
  /** The drop target under the ghost, if any. */
  target: string | null;
  /** The card has actually moved since it was lifted (a touch hold lifts it before any movement). */
  moving: boolean;
}

interface Session {
  id: string;
  pid: number;
  touch: boolean;
  armed: boolean;
  moved: boolean;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  /** Farthest the pointer got from where it went down. */
  travel: number;
  timer?: number;
}

interface Options {
  /** Finds the drop target at a viewport point. */
  hitTest: (x: number, y: number) => string | null;
  onStart: (id: string) => void;
  /** Called when the card is released; target is null when dropped on nothing. */
  onDrop: (id: string, target: string | null) => void;
  /** A touch held long enough to lift the card, then released without moving: a slow tap. */
  onTap: (id: string) => void;
}

/**
 * Pointer drag for cards, with window-level listeners so a drag survives leaving the card.
 * Returns the current drag (for the ghost), a pointerdown handler, and a guard that tells
 * the card's click handler to ignore the click that follows a drag.
 */
export function useCardDrag(opts: Options) {
  const [drag, setDrag] = useState<DragView | null>(null);
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });
  const stopRef = useRef<() => void>(() => {});
  const active = useRef<Session | null>(null);
  const suppressUntil = useRef(0);

  useEffect(() => {
    // Once a touch drag is armed, stop the page/gallery from scrolling under the finger. The listener is
    // permanent rather than added mid-gesture, since browsers (notably iOS Safari) decide at touchstart
    // whether a touch's moves can be cancelled.
    const onTouchMove = (ev: TouchEvent) => {
      if (active.current?.touch && active.current.armed && ev.cancelable) ev.preventDefault();
    };
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      stopRef.current();
    };
  }, []);

  const begin = useCallback((id: string, e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (active.current?.moved) return; // a second finger while a card is already lifted
    stopRef.current();

    const s: Session = {
      id, pid: e.pointerId, touch: e.pointerType === 'touch', armed: e.pointerType !== 'touch', moved: false,
      sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, travel: 0,
    };
    active.current = s;

    const ghostAt = (): DragView => {
      const x = s.cx;
      const y = s.cy - (s.touch ? TOUCH_LIFT : 0);
      const moving = !s.touch || s.travel > TOUCH_SLOP;
      // until a lifted touch card moves, releasing it is a tap, so don't show a drop target yet
      return { id: s.id, x, y, target: moving ? optsRef.current.hitTest(x, y) : null, moving };
    };
    const lift = () => {
      s.moved = true;
      optsRef.current.onStart(s.id);
      setDrag(ghostAt());
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pid) return;
      // a mouse moving with no button held: the pointerup was lost (e.g. released outside the window)
      if (!s.touch && ev.buttons === 0) return cancel();
      s.cx = ev.clientX;
      s.cy = ev.clientY;
      const dist = Math.hypot(s.cx - s.sx, s.cy - s.sy);
      s.travel = Math.max(s.travel, dist);
      if (!s.armed) {
        // the finger moved before the hold finished: this is a scroll, not a drag
        if (dist > TOUCH_SLOP) stop();
        return;
      }
      if (!s.moved) {
        if (dist < MOUSE_SLOP) return;
        lift();
        return;
      }
      setDrag(ghostAt());
    };

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pid) return;
      stop();
      if (!s.moved) return; // a plain tap: the click handler takes it
      suppressUntil.current = performance.now() + 160;
      if (s.touch && s.travel <= TOUCH_SLOP) optsRef.current.onTap(s.id);
      else optsRef.current.onDrop(s.id, ghostAt().target);
    };

    const onCancel = (ev: PointerEvent) => ev.pointerId === s.pid && cancel();
    function cancel() {
      stop();
      if (s.moved) optsRef.current.onDrop(s.id, null);
    }

    function stop() {
      clearTimeout(s.timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', cancel);
      if (active.current === s) active.current = null;
      stopRef.current = () => {};
      setDrag(null);
    }
    stopRef.current = stop;

    if (s.touch) {
      s.timer = window.setTimeout(() => {
        s.armed = true;
        navigator.vibrate?.(12);
        lift();
      }, HOLD_MS);
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', cancel);
  }, []);

  const cancel = useCallback(() => stopRef.current(), []);
  const isClickSuppressed = useCallback(() => performance.now() < suppressUntil.current, []);

  return { drag, begin, cancel, isClickSuppressed };
}
