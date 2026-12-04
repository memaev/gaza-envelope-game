/** Desktop side panel: how to play + legend. Hidden on phones. */
export function Panel({ mistakes }: { mistakes: number }) {
  return (
    <aside className="panel">
      <div>
        <h2>איך משחקים</h2>
        <ol>
          <li>בתחתית המסך מחכה מדף של כרטיסיות, ועל כל אחת שם של מקום.</li>
          <li>גררו כרטיסייה אל הנקודה שלדעתכם מסמנת אותו במפה. אפשר גם להקיש על כרטיסייה ואז על נקודה.</li>
          <li>אם בחרתם נכון, הכרטיסייה מסתובבת ומגלה את הסיפור שמאחורי המקום.</li>
        </ol>
      </div>
      <div className="rule" />
      <div className="legend">
        <div>
          <span className="sw a" />
          <span>מקום שעוד לא נחשף</span>
        </div>
        <div>
          <span className="sw b" />
          <span>מקום שנחשף, אפשר ללחוץ ולקרוא שוב</span>
        </div>
        <div>
          <span className="sw fence" />
          <span>קו הגדר בין ישראל לרצועת עזה</span>
        </div>
      </div>
      <p className="note">
        המפה סכמטית: המיקומים מקורבים והיא אינה בקנה מידה מדויק. אם נתקעתם, הרמז מופיע מעל המדף ברגע שבוחרים כרטיסייה.
      </p>
      <p className="note">
        ניסיונות שגויים: <b>{mistakes}</b>
      </p>
    </aside>
  );
}
