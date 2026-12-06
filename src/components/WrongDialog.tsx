import { useEffect } from 'react';
import type { Place } from '../data';
import { XIcon } from './icons';

/**
 * Red "wrong place" dialog. Mount it with a new key per attempt so its animations replay.
 * Taps pass through it to the map (see .wrongdlg in index.css) except on its button.
 */
export function WrongDialog({ place, onClose }: { place: Place; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="wrongdlg" role="alert">
      <div className="wrongbox">
        <span className="wrongicon">
          <XIcon />
        </span>
        <h3>טעות. אנא נסה שוב</h3>
        <p>הכרטיסייה “{place.name}” לא שייכת לנקודה הזאת.</p>
        <p className="hintline">רמז: {place.hint}</p>
        <button type="button" className="dlgbtn" onClick={onClose}>
          הבנתי
        </button>
        <span className="dlgbar" aria-hidden="true">
          <i />
        </span>
      </div>
    </div>
  );
}
