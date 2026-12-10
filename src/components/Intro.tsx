import { useEffect, useRef } from 'react';
import logo from '../assets/southern-command-logo.webp';
import { ChevronIcon } from './icons';

/** The opening screen: what the game is about and how to play. */
export function Intro({ onStart }: { onStart: () => void }) {
  const startRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    startRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStart();
      // the start button is the only focusable thing on the screen: keep Tab on it
      else if (e.key === 'Tab') {
        e.preventDefault();
        startRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="introbox">
        <div className="introhead">
          <img className="logo" src={logo} alt="סמל פיקוד הדרום" width="250" height="250" />
          <div className="titles">
            <span className="kicker">משחק התאמה: מקום וסיפור</span>
            <h1 id="intro-title">מפת עוטף עזה</h1>
          </div>
        </div>

        <div className="introbody">
          <section>
            <h2>על המשחק</h2>
            <p>באוקטובר 2026 ציינו בפיקוד הדרום שלוש שנים למלחמת התקומה, בשבוע זיכרון ומורשת שבו השתתפו כ-5,000 משרתים.</p>
            <p>מתוך ההבנה כי מרחב העוטף הוא לא רק זירת משימה, אלא גם מרחב אנושי וערכי, נולד המשחק ״משבר נצמיח תקומה״.</p>
            <p>
              המשחק מאגד נקודות ציון, אתרי הנצחה וסיפורי מורשת בגזרה שחשוב שנזכור, נכיר ונשמר - מקומות המחברים בין אדם לאדמה,
              בין משימה לרוח ובין עבר להווה.
            </p>
            <blockquote className="introquote">
              <p>״כִּי הָאָדָם עֵץ הַשָּׂדֶה״</p>
              <cite>(דברים כ׳, י״ט)</cite>
            </blockquote>
            <p className="introcall">תלמדו, תחקרו ותיהנו!</p>
          </section>

          <section>
            <h2>איך משחקים</h2>
            <ol>
              <li>בתחתית המסך מופיעות כרטיסיות, ועל כל אחת מהן שם של מקום.</li>
              <li>גררו כל כרטיסייה אל הנקודה המתאימה לה במפה. ניתן גם להקיש על הכרטיסייה ולאחר מכן על הנקודה הרצויה.</li>
              <li>בחרתם נכון? הכרטיסייה תסתובב ותחשוף בפניכם את הסיפור שמאחורי המקום.</li>
              <li>טעיתם? יופיע רמז שיסייע לכם לנסות שוב.</li>
            </ol>
          </section>

          <p className="note">המפה סכמטית: המיקומים בה מקורבים והיא אינה בקנה מידה מדויק.</p>

          <button type="button" className="btn introstart" ref={startRef} onClick={onStart}>
            יוצאים לדרך
            <ChevronIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
