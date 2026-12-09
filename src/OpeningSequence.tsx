import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { assetUrl } from './data/assets';
import './styles/intro.css';

const scenes = [
  { title: 'I am 2D.', line: 'Every world starts with a little imagination.', duration: 4200 },
  { title: 'Now I am 3D.', line: 'Give an idea another dimension.', duration: 3800 },
  {
    title: 'Let’s step into VR.',
    line: 'Pick up the controllers. Play inside the world.',
    duration: 4500,
  },
  { title: 'Back to reality.', line: 'The imagination comes with me.', duration: 2200 },
  { title: 'Hi, I’m Ash.', line: 'And there’s so much more to play with.', duration: 6500 },
  { title: 'Your turn to explore.', line: 'Welcome to my world.', duration: 0 },
];
const technologies = [
  ['2D Games', 'M4 5h24v22H4z M4 20h24 M9 15l4-5 4 5 4-8 5 8'],
  ['3D Games', 'M16 3 29 10v13L16 30 3 23V10z M3 10l13 7 13-7 M16 17v13'],
  ['Augmented Reality', 'M7 3h18v26H7z M12 8l8 3v9l-8-3z M12 8l5-3 7 4-4 2 M20 20l4-3V9'],
  ['VR', 'M4 9h24l2 14h-9l-5-5-5 5H2z M8 13v4 M24 13v4'],
  ['Kinect', 'M3 8h26v7H3z M9 11h1 M23 11h1 M16 15v10 M10 26h12'],
  ['Leap Motion', 'M7 27 3 16q0-3 3-1l4 5V7q2-4 4 0v8V4q2-4 4 0v11V6q2-3 4 0v10V9q2-3 4 0v13l-5 7H11z'],
  ['Joystick', 'M5 24h22v6H5z M16 24V12 M11 7a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M23 20h2'],
  ['Game Console', 'M8 9h16q4 0 5 5l2 10q0 5-4 2l-6-5H11l-6 5q-4 3-4-2l2-10q1-5 5-5 M9 12v6 M6 15h6 M22 13h1 M25 17h1'],
];
export function OpeningSequence({ onEnter, ready }: { onEnter: () => void; ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [loaded, setLoaded] = useState(false);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const siblings = Array.from(root.current?.parentElement?.children ?? []).filter(
      (el) => el !== root.current,
    ) as HTMLElement[];
    const previous = siblings.map((el) => el.inert);
    siblings.forEach((el) => {
      el.inert = true;
    });
    root.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return () =>
      siblings.forEach((el, i) => {
        el.inert = previous[i];
      });
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all(
      [
        'assets/character/ash-exact-approved.png',
        'assets/intro/ash-hop.png',
        'assets/intro/ash-presenting.png',
        'assets/intro/ash-vr.png',
        'assets/intro/ash-headset-off.png',
      ].map(
        (src) =>
          new Promise<void>((resolve) => {
            const image = new Image();
            image.onload = image.onerror = () => resolve();
            image.src = assetUrl(src);
          }),
      ),
    ).then(() => {
      if (active) setLoaded(true);
    });
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', change);
    };
  }, []);
  useEffect(() => {
    if (!loaded || paused || !visible || reduced || !scenes[scene].duration) return;
    const timer = window.setTimeout(() => setScene((value) => value + 1), scenes[scene].duration);
    return () => window.clearTimeout(timer);
  }, [loaded, paused, visible, reduced, scene]);

  return (
    <section
      ref={root}
      className={'opening scene-' + scene + (paused || !visible ? ' is-paused' : '')}
      aria-label="Welcome to Ash’s world"
    >
      <header className="opening-header">
        <span>A✦SHIFY</span>
        <div>
          <button
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Resume intro' : 'Pause intro'}
          >
            {paused ? '▶' : 'Ⅱ'}
          </button>
          <button disabled={!ready} onClick={onEnter}>
            Skip intro ↗
          </button>
        </div>
      </header>
      <div className="opening-stage" aria-hidden="true">
        <div className="opening-orbit" />
        <div className="opening-floor" />
        <div className="scene-transition" key={'transition-' + scene}>
          <i /><i /><i />
        </div>
        {scene === 0 ? (
          <div className="puzzle-ash" key="puzzle">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                className="puzzle-piece"
                key={i}
                style={
                  {
                    backgroundImage:
                      'url("' + assetUrl('assets/character/ash-exact-approved.png') + '")',
                    backgroundPosition: (i % 3) * 50 + '% ' + (Math.floor(i / 3) * 100) / 3 + '%',
                    '--x': ((i % 3) - 1) * 280 + 'px',
                    '--y': (Math.floor(i / 3) - 1.5) * 180 + 'px',
                    '--r': (i % 2 ? 45 : -45) + 'deg',
                    animationDelay: i * 75 + 'ms',
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : (
          <img
            key={scene}
            className={
              'opening-ash ' +
              (scene === 2 ? 'vr-playing' : scene === 1 ? 'dimension-jump' : 'ash-return')
            }
            src={assetUrl(
              scene === 2
                ? 'assets/intro/ash-vr.png'
                : scene === 3
                  ? 'assets/intro/ash-headset-off.png'
                  : scene === 1 ? 'assets/intro/ash-hop.png' : 'assets/intro/ash-presenting.png',
            )}
            alt=""
          />
        )}
        {scene === 2 && (
          <div className="vr-targets">
            <i />
            <i />
            <i />
          </div>
        )}
        {scene >= 4 && (
          <div className="tech-cloud">
            {technologies.map(([label, path], i) => (
              <span key={label} style={{ '--i': i, '--row': Math.floor(i / 2) } as CSSProperties}>
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
                <b>{label}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="opening-caption" key={scene} aria-live="polite">
        <h1>{scenes[scene].title}</h1>
        <p>{scenes[scene].line}</p>
        {scene === scenes.length - 1 ? (
          <button className="primary" disabled={!ready} onClick={onEnter}>
            Let’s dive into Ash’s world ↗
          </button>
        ) : (
          <button className="opening-next" onClick={() => setScene((value) => value + 1)}>
            Next →
          </button>
        )}
      </div>
      <div
        className="opening-progress"
        aria-label={'Scene ' + (scene + 1) + ' of ' + scenes.length}
      >
        {scenes.map((_, i) => (
          <span key={i} className={i <= scene ? 'filled' : ''} />
        ))}
      </div>
    </section>
  );
}
