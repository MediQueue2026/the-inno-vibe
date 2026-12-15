import { useEffect, useRef, useState } from 'react';
import { useMotionPaused } from '../motion.js';

// The About us artwork as a fixed 3D scene behind the page. Until it loads, or if WebGL is
// unavailable, the same artwork shows as a flat image (set in cosmic-home.css).
export default function SpaceBackground() {
  const paused = useMotionPaused();
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const pausedRef = useRef(paused);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    import('../scene/createSpaceScene.js')
      .then(({ createSpaceScene }) => !cancelled && createSpaceScene(host, {
        isPaused: () => pausedRef.current,
        onReadyChange: value => { if (!cancelled) setReady(value); }
      }))
      .then(scene => {
        if (!scene) return;
        if (cancelled) scene.dispose();
        else sceneRef.current = scene;
      })
      .catch(error => {
        console.info('The 3D background is unavailable.', error);
      });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    sceneRef.current?.sync();
  }, [paused]);

  return <div className={`space-background${ready ? ' is-ready' : ''}`} ref={hostRef} aria-hidden="true"></div>;
}
