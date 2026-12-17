import { useEffect } from 'react';
import './utils/affiliateLinks.js'; // sets window.HJ_AMAZON_TAG for the app engine

// React shell for Helping Jane.
// The app engine (src/legacy/helpingJane.js) draws every screen into these
// four containers and handles all clicks and forms itself. It is loaded once,
// after the containers exist.
let started = false;

export default function App() {
  useEffect(() => {
    if (started) return;
    started = true;
    import('./legacy/helpingJane.js');
  }, []);

  return (
    <>
      <header className="top" id="top" />
      <main id="app" />
      <div id="modal" />
      <div id="toast" className="toast" hidden />
    </>
  );
}
