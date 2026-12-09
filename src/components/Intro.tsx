import { useEffect, useRef } from 'react';
import logo from '../assets/southern-command-logo.webp';
import { PLACES } from '../data';
import { ChevronIcon } from './icons';

const TYPES = [
  { cls: 't-site', name: 'אתר הנצחה' },
  { cls: 't-monument', name: 'אנדרטה' },
  { cls: 't-lookout', name: 'מצפה' },
  { cls: 't-forest', name: 'יער' },
];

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
            <h2>על מה המשחק</h2>
            <p>
              עוטף עזה הוא האזור שלאורך הגבול עם רצועת עזה: קיבוצים, מושבים, שדות ויערות. ב־7 באוקטובר 2023 הותקף האזור,
              ויישוביו, בסיסיו ודרכיו היו לזירת קרבות.
            </p>
            <p>
              היום פזורים באזור אתרי הנצחה, אנדרטאות, מצפים ויער. כל מקום מספר סיפור על האנשים שהיו שם ועל מה שקרה בו. במשחק
              תכירו {PLACES.length} מקומות כאלה ואת הסיפורים שלהם.
            </p>
          </section>

          <section>
            <h2>איך משחקים</h2>
            <ol>
              <li>במדף הכרטיסיות מחכות כרטיסיות, ועל כל אחת שם של מקום.</li>
              <li>גררו כרטיסייה אל הנקודה במפה שלדעתכם מסמנת את המקום. אפשר גם להקיש על כרטיסייה ואז על נקודה.</li>
              <li>בחרתם נכון? הכרטיסייה מסתובבת ומגלה את הסיפור שמאחורי המקום.</li>
              <li>טעיתם? יופיע רמז שיעזור לכם לנסות שוב.</li>
            </ol>
          </section>

          <section>
            <h2>סוגי המקומות</h2>
            <div className="introtypes">
              {TYPES.map((t) => (
                <span key={t.cls} className={`ctype ${t.cls}`}>
                  {t.name}
                </span>
              ))}
            </div>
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
