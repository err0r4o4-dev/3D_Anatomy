import type { AssetEntry } from '../data/asset-manifest';
import { TH } from '../i18n/th';

/** Always-visible source · scale · rights · review status. Has no props to hide it. */
export function SceneStatus({ entry }: { entry: AssetEntry }) {
  const scale = entry.scale === 'schematic-not-to-scale' ? TH.scale.schematic : TH.scale[entry.scale.unit];
  const reviewed = entry.reviewStatus === 'reviewed';
  return (
    <section className="scene-status" aria-label="สถานะของโมเดล">
      {entry.provenanceType === 'schematic' && (
        <div className="schematic-banner" role="note">
          <p>{TH.schematicDisclaimerTh}</p>
          <p lang="en">{TH.schematicDisclaimerEn}</p>
        </div>
      )}
      <div className="status-row">
        <span className={`chip ${reviewed ? 'chip-ok' : 'chip-pending'}`}>
          {reviewed ? TH.review.reviewed : TH.review.unreviewed}
        </span>
        <span className={`chip ${entry.rightsStatus === 'verified' ? 'chip-ok' : 'chip-pending'}`}>
          {TH.rights[entry.rightsStatus]}
        </span>
        <span className="status-text">{scale}</span>
        <span className="status-text">
          {TH.sourceLabel}: {entry.source.creator}
        </span>
      </div>
    </section>
  );
}
