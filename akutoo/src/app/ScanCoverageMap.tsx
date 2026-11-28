import {s} from '../i18n/strings.en';

export function ScanCoverageMap({bins,saved,primary}:{bins:readonly string[];saved:readonly string[];primary:boolean}) {
 const labels=primary?s.viewLabels:s.extraViewLabels;
 return <div className="saved-view-map" role="group" aria-label={s.coverageMap}>
  {bins.map((bin,index)=><span key={bin} className={saved.includes(bin)?'is-saved':''} aria-label={s.coverageCell(labels[index],saved.includes(bin))}>
   <svg viewBox="0 0 32 32" aria-hidden="true">{saved.includes(bin)?<path d="m8 16 6 6 11-12"/>:<><rect x="6" y="5" width="20" height="22" rx="5"/><path d="M12 14h1m6 0h1m-7 6h6"/></>}</svg>
   {labels[index]}
  </span>)}
 </div>;
}

