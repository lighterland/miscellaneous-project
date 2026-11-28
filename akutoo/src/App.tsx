import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { PhotoGuide } from './guide/PhotoGuide';
const PreviousApp = lazy(() => import('./LegacyApp').then(module => ({ default: module.App })));
class PreviousAppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main className="workspace"><h1>The previous app could not open</h1><p>Your saved photos have not been deleted. Reconnect and reload to try again.</p><a href="#guide">Back to photo guide</a></main> : this.props.children;
  }
}
export function App() {
  const [previous, setPrevious] = useState(location.hash === '#previous-app');
  useEffect(() => {
    const change = () => setPrevious(location.hash === '#previous-app');
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  if (!previous) return <PhotoGuide />;
  return <PreviousAppBoundary><Suspense fallback={<main className="workspace"><p role="status">Opening previous app…</p></main>}>
    <div className="guide-return"><a href="#guide">Back to photo guide</a></div><PreviousApp />
  </Suspense></PreviousAppBoundary>;
}
