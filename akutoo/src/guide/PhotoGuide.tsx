import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../session/store';
import { shots, reviewChecks, soulGuideUrl } from './plan';
import { freshProgress, parseProgress, progressKey, toggleItem, type GuideProgress } from './progress';
import { PoseDiagram } from './PoseDiagram';
import './guide.css';

const stages = [{ id: 'prepare', label: 'Prepare' }, { id: 'photos', label: 'Photo list' }, { id: 'review', label: 'Select & upload' }] as const;
function load() {
  try { return { progress: parseProgress(localStorage.getItem(progressKey)), unavailable: false }; }
  catch { return { progress: freshProgress(), unavailable: true }; }
}
export function PhotoGuide() {
  const [initial] = useState(load);
  const [progress, setProgress] = useState(initial.progress);
  const [storageIssue, setStorageIssue] = useState(initial.unavailable);
  const [resetting, setResetting] = useState(false);
  const { offlineReady, offlineError, updateReady } = useAppState();
  const title = useRef<HTMLHeadingElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const index = shots.findIndex(shot => shot.id === progress.shotId);
  const shot = shots[index], marked = progress.completed.includes(shot.id);
  useEffect(() => {
    try { localStorage.setItem(progressKey, JSON.stringify(progress)); setStorageIssue(false); }
    catch { setStorageIssue(true); }
  }, [progress]);
  useEffect(() => { title.current?.focus(); }, [progress.stage, progress.shotId]);
  function stage(stage: GuideProgress['stage']) { setProgress(current => ({ ...current, stage })); }
  function move(offset: number) {
    if (index + offset < 0) stage('prepare');
    else if (index + offset >= shots.length) stage('review');
    else setProgress(current => ({ ...current, shotId: shots[index + offset].id }));
  }
  return <main className="photo-guide">
    <header className="guide-header"><a className="brand" href="#guide" onClick={() => stage('prepare')}>Akutoo<span className="guide-brand-dot" aria-hidden="true" /></a><span className="guide-local">A guide, on your device</span></header>
    <nav className="guide-stages" aria-label="Photo guide stages">{stages.map((item, i) => <button key={item.id} type="button" aria-current={progress.stage === item.id ? 'step' : undefined} onClick={() => stage(item.id)}><span aria-hidden="true">{i + 1}</span>{item.label}</button>)}</nav>
    {storageIssue && <p className="guide-notice" role="alert">This browser cannot save your checklist. You can keep going, but progress may be lost when you leave. Allow site storage to save it.</p>}
    {progress.stage === 'prepare' && <>
      <section className="guide-intro"><h1 ref={title} tabIndex={-1}>Your photos.<br />One simple session.</h1><p>Take clear, varied photos for Higgsfield Soul ID. Use your phone’s Camera, then come back here to tick off each shot.</p><button className="primary" onClick={() => stage('photos')}>{progress.completed.length ? 'Continue photo list' : 'Start photo list'}</button><p className="guide-caption">24 suggested shots · go at your own pace</p></section>
      <section className="guide-setup" aria-labelledby="setup-title"><h2 id="setup-title">Before the first photo</h2><ul>
        <li><strong>Find soft, even light.</strong> Face a window or use outdoor shade. Avoid direct sun and deep shadows.</li>
        <li><strong>Keep the camera simple.</strong> Clean the lens. Use normal Photo mode with beauty filters off, without ultra-wide or Portrait effects.</li>
        <li><strong>Make it comfortable.</strong> Ask a friend to help, or use a stable phone support and a 3–10 second camera timer. For face photos, keep the lens near eye level.</li>
        <li><strong>Keep the originals.</strong> Show your face clearly, without sunglasses or other people. Check the first few photos before taking the rest.</li>
      </ul></section>
      <aside className="guide-explainer"><h2>Camera first. Checklist second.</h2><p>Open your phone’s Camera yourself. This guide does not take, inspect, store or upload photos. There is no pose test to pass.</p><p>The 24-shot list is a practical suggestion, not a Higgsfield requirement. Skip or repeat any shot. No eye scans or extreme expressions needed.</p></aside>
    </>}
    {progress.stage === 'photos' && <>
      <div className="guide-progress"><p role="status">{progress.completed.length} of {shots.length} marked by you</p><span>Photo {index + 1} of {shots.length}</span></div>
      <div className="guide-photo-layout"><PoseDiagram shot={shot} /><section className="guide-shot">
        <h1 ref={title} tabIndex={-1}>{shot.title}</h1><p className="guide-instruction">{shot.instruction}</p>
        {shot.variation && <p className="guide-variation">{shot.variation}</p>}
        <p className="guide-camera-note">Take this in your phone’s Camera, check the result in your gallery, then return here.</p>
        <button className={marked ? 'secondary' : 'primary'} aria-pressed={marked} onClick={() => setProgress(current => ({ ...current, completed: toggleItem(current.completed, shot.id) }))}>{marked ? 'Marked as taken — undo' : 'Mark as taken'}</button>
        <div className="guide-shot-nav"><button className="secondary" onClick={() => move(-1)}>Previous</button><button className={marked ? 'primary' : 'secondary'} onClick={() => move(1)}>{index === shots.length - 1 ? 'Select & upload' : 'Next'}</button></div>
        <p className="guide-caption">You can move on without marking this photo.</p>
      </section></div>
      <label className="guide-jump">Jump to a photo<select value={shot.id} onChange={event => setProgress(current => ({ ...current, shotId: event.target.value }))}>{[...new Set(shots.map(item => item.group))].map(group => <optgroup key={group} label={group}>{shots.filter(item => item.group === group).map(item => <option key={item.id} value={item.id}>{shots.indexOf(item) + 1}. {item.title}{progress.completed.includes(item.id) ? ' — marked' : ''}</option>)}</optgroup>)}</select></label>
      <p className="guide-caption">Marks are your checklist only. They do not confirm that a photo was saved or is suitable for training.</p>
    </>}
    {progress.stage === 'review' && <>
      <section className="guide-review"><h1 ref={title} tabIndex={-1}>Choose your best.<br />Then upload.</h1><p>You marked {progress.completed.length} of {shots.length} suggested shots. Open your gallery and check the actual photos before uploading.</p><h2>Keep the clear, varied ones</h2><p>Select 20–30 strong originals as a practical starting point. Replace blurry photos and near-duplicates instead of filling a quota.</p><div className="guide-checks">{reviewChecks.map(check => <label key={check.id}><input type="checkbox" checked={progress.checks.includes(check.id)} onChange={() => setProgress(current => ({ ...current, checks: toggleItem(current.checks, check.id) }))} /><span>{check.text}</span></label>)}</div>
      <h2>Continue in Higgsfield</h2><ol className="guide-upload"><li>Open <a href="https://higgsfield.ai/" target="_blank" rel="noreferrer">Higgsfield</a> and find <strong>Soul → Train new character</strong>.</li><li>Upload your selected originals from your gallery. The current web guide lists 20–80 photos, including at least one full-height photo. Training requires a paid plan; check the current upload screen.</li><li>Name and train the character. Make a few test images and compare them with your originals before producing a larger set.</li></ol>
      <p><a href={soulGuideUrl} target="_blank" rel="noreferrer">Read Higgsfield’s official Soul ID guide</a></p><p className="guide-caption">This checklist does not assess image quality or guarantee likeness. Keep original digitals separate from AI portfolio concepts, and label AI-generated work clearly.</p><button className="secondary" onClick={() => stage('photos')}>Back to photo list</button></section>
    </>}
    <footer className="guide-footer"><p role="status">{offlineError ? 'Offline setup failed. Reconnect and reload to try again.' : offlineReady ? 'Ready offline' : 'Preparing offline access…'}{updateReady && ' Update available. Reload when ready.'}</p><div><a href="#previous-app">Previous app / saved sessions</a><button ref={resetButton} className="guide-text-button" onClick={() => setResetting(true)}>Reset checklist</button></div>
      {resetting && <section className="guide-reset" aria-labelledby="reset-title"><h2 id="reset-title">Reset this checklist?</h2><p>This clears guide marks and returns to preparation. Photos in your gallery and previous app stay untouched.</p><div><button className="secondary" autoFocus onClick={() => { setResetting(false); resetButton.current?.focus(); }}>Cancel</button><button className="secondary" onClick={() => { setProgress(freshProgress()); setResetting(false); requestAnimationFrame(() => title.current?.focus()); }}>Confirm reset</button></div></section>}
      <p>No photos leave this guide. Uploading happens separately in Higgsfield.</p>
    </footer>
  </main>;
}
