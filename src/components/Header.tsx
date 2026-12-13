import mashanLogo from '../assets/mashan-logo.png';
import logo from '../assets/southern-command-logo.webp';
import { MapIcon } from './icons';

interface Props {
  found: number;
  total: number;
  onRestart: () => void;
}

export function Header({ found, total, onRestart }: Props) {
  return (
    <header className="top">
      <div className="brand">
        <img className="logo" src={logo} alt="סמל פיקוד הדרום" width="250" height="250" />
        <img className="logo2" src={mashanLogo} alt="סמל משא״ן פד״ם" width="192" height="192" />
        <div className="titles">
          <span className="kicker">משחק התאמה: מקום וסיפור</span>
          <h1>מפת הנגב המערבי</h1>
        </div>
      </div>
      <div className="topright">
        <div className="progress">
          <b aria-live="polite">
            <span className="found-word">נחשפו </span>
            {found} מתוך {total}
          </b>
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={found} aria-label="התקדמות במשחק">
            <i style={{ width: `${Math.round((found / total) * 100)}%` }} />
          </div>
        </div>
        <button type="button" className="btn" onClick={onRestart}>
          <MapIcon />
          <span className="btn-label">משחק חדש</span>
        </button>
      </div>
    </header>
  );
}
