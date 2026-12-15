import type { Analytics } from 'firebase/analytics';

// Firebase web config is public by design; access is limited by Firebase rules, not by hiding it.
const firebaseConfig = {
  apiKey: 'AIzaSyCmAv0Jva2FBEo4YMkoQVSSNi7mB8A8SrU',
  authDomain: 'otefazamapgame.firebaseapp.com',
  projectId: 'otefazamapgame',
  storageBucket: 'otefazamapgame.firebasestorage.app',
  messagingSenderId: '383824750666',
  appId: '1:383824750666:web:b45a58f6e2c97cf9301eb3',
  measurementId: 'G-JR99JN8CQ3',
};

type Params = Record<string, string | number>;

/** Loaded lazily so Firebase does not slow the first paint; null where analytics can't run (blockers, local dev). */
const analytics: Promise<Analytics | null> = import.meta.env.DEV
  ? Promise.resolve(null)
  : Promise.all([import('firebase/app'), import('firebase/analytics')])
      .then(async ([{ initializeApp }, { getAnalytics, isSupported }]) =>
        (await isSupported()) ? getAnalytics(initializeApp(firebaseConfig)) : null,
      )
      .catch(() => null);

export function track(event: string, params: Params = {}) {
  analytics.then(async (a) => {
    if (!a) return;
    const { logEvent } = await import('firebase/analytics');
    logEvent(a, event, params);
  });
}
