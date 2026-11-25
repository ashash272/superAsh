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
  { title: 'Come inside.', line: 'A whole new point of view.', duration: 3500 },
  { title: 'Now, mixed reality.', line: 'Where the game meets your world.', duration: 4200 },
  { title: 'Back to reality.', line: 'The imagination comes with me.', duration: 2200 },
  { title: 'Hi, I’m Ash.', line: 'And there’s so much more to play with.', duration: 4500 },
  { title: 'Your turn to explore.', line: 'Welcome to my world.', duration: 0 },
];
const labels = ['Kinect', 'Leap Motion', 'VR', 'Joystick', 'Game Console'];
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
        'assets/intro/ash-3d.png',
        'assets/intro/ash-vr.png',
        'assets/intro/ash-headset-off.png',
        'assets/intro/studio.png',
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
  const inside = scene === 3 || scene === 4;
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
        <div className={'reality-room' + (inside ? ' visible' : '')}>
          <img className="studio-backdrop" src={assetUrl('assets/intro/studio.png')} alt="" />
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className="world-orb" style={{ '--i': i } as CSSProperties} />
          ))}
          <div className="reality-grid" />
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
        ) : !inside ? (
          <img
            key={scene}
            className={
              'opening-ash ' +
              (scene === 2 ? 'vr-playing' : scene === 1 ? 'dimension-jump' : 'ash-return')
            }
            src={assetUrl(
              scene === 2
                ? 'assets/intro/ash-vr.png'
                : scene === 5
                  ? 'assets/intro/ash-headset-off.png'
                  : 'assets/intro/ash-3d.png',
            )}
            alt=""
          />
        ) : null}
        {scene === 2 && (
          <div className="vr-targets">
            <i />
            <i />
            <i />
          </div>
        )}
        {scene >= 6 && (
          <div className="tech-cloud">
            {labels.map((label, i) => (
              <span key={label} style={{ '--i': i } as CSSProperties}>
                {label}
              </span>
            ))}
          </div>
        )}
        {inside && <div className="visor-edge" />}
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
