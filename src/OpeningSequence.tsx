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
  { title: 'Your turn to explore.', line: 'Welcome to my world.', duration: 0 },
];
const technologies = [
  ['2D Games', '👾'], ['3D Games', '🧊'], ['Augmented Reality', '📱'],
  ['VR', '🥽'], ['Kinect', '🕺'], ['Leap Motion', '✋'],
  ['Joystick', '🕹️'], ['Game Console', '🎮'],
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
        'assets/intro/ash-cream-headsets.png',
        'assets/intro/ash-brown-hijab.png',
        'assets/intro/ash-red-vr.png',
        'assets/intro/ash-red-headset-off.png',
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
        <span className="wordmark">A<span>✦</span>SHIFY</span>
        <div>
          <button
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Resume intro' : 'Pause intro'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m9 5 10 7-10 7Z" /> : <path d="M9 5v14M15 5v14" />}</svg>
          </button>
          <button disabled={!ready} onClick={onEnter}>
            Skip intro
          </button>
        </div>
      </header>
      <div className="opening-stage" aria-hidden="true">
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
                ? 'assets/intro/ash-red-vr.png'
                : scene === 3
                  ? 'assets/intro/ash-red-headset-off.png'
                  : scene === 1 ? 'assets/intro/ash-cream-headsets.png' : 'assets/intro/ash-brown-hijab.png',
            )}
            alt=""
          />
        )}
        {scene >= 4 && (
          <div className="tech-cloud">
            {technologies.map(([label, icon], i) => (
              <span key={label} style={{ '--i': i, '--row': Math.floor(i / 2) } as CSSProperties}>
                <i className="tech-symbol">{icon}</i>
                <b>{label}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="opening-caption" key={scene} aria-live="polite">
        {scene < scenes.length - 1 && <>
          <h1>{scenes[scene].title}</h1>
          <p>{scenes[scene].line}</p>
        </>}
        {scene === scenes.length - 1 ? (
          <button className="primary" disabled={!ready} onClick={onEnter}>
            Let’s dive into Ash’s world
          </button>
        ) : null}
      </div>
      <nav className="opening-navigation" aria-label="Intro slides">
        <button aria-label="Previous slide" disabled={scene === 0} onClick={() => setScene(value => Math.max(0, value - 1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
        </button>
        <span className="opening-count">{scene + 1} / {scenes.length}</span>
        <button aria-label="Next slide" disabled={scene === scenes.length - 1} onClick={() => setScene(value => Math.min(scenes.length - 1, value + 1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
        </button>
      </nav>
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
