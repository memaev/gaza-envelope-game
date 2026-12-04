import { useEffect, useRef } from 'react';
import type { Place } from '../data';
import { typeClass } from '../game';
import { PinIcon } from './icons';

interface Props {
  place: Place;
  done: boolean;
  onClose: () => void;
}

/** The story card: pops in showing the place name, then flips to the story on its back. */
export function StoryOverlay({ place, done, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // the close button is the only focusable thing in the dialog: keep Tab on it
      else if (e.key === 'Tab') {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const tc = typeClass(place);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`הסיפור של ${place.name}`}>
      <button type="button" className="scrim" aria-label="סגירה" tabIndex={-1} onClick={onClose} />
      <div className="stage3d">
        <div className="flipper">
          <div className={`face front ${tc}`} aria-hidden="true">
            <span className="ctype">{place.type}</span>
            <span className="cname big">{place.name}</span>
            <PinIcon />
          </div>
          <div className={`face back ${tc}`}>
            <span className="btype">{place.type}</span>
            <h2>{place.name}</h2>
            <div className="story">
              <div className={`gallery n${place.images.length}`}>
                {place.images.map((src, i) => (
                  <img key={src} src={src} alt={`${place.name}${place.images.length > 1 ? ` (${i + 1})` : ''}`} />
                ))}
              </div>
              {place.story.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
            <button type="button" className="close" ref={closeRef} onClick={onClose}>
              {done ? 'סיום' : 'סגירה וממשיכים'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
