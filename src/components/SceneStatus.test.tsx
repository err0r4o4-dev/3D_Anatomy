import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SceneStatus } from './SceneStatus';
import { MANIFEST, type AssetEntry } from '../data/asset-manifest';
import { TH } from '../i18n/th';

const entry = MANIFEST[0]!;

describe('SceneStatus', () => {
  it('shows source, scale, rights and review status', () => {
    render(<SceneStatus entry={entry} />);
    expect(screen.getByText(TH.review.unreviewed)).toBeInTheDocument();
    expect(screen.getByText(TH.scale.mm)).toBeInTheDocument();
    expect(screen.getByText(TH.rights.pending)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(entry.source.creator.replace(/[()]/g, '\\$&')))).toBeInTheDocument();
  });

  it('shows the schematic disclaimer for schematic assets', () => {
    const schematic: AssetEntry = { ...entry, provenanceType: 'schematic', scale: 'schematic-not-to-scale' };
    render(<SceneStatus entry={schematic} />);
    expect(screen.getByText(TH.schematicDisclaimerTh)).toBeInTheDocument();
    expect(screen.getByText(TH.schematicDisclaimerEn)).toBeInTheDocument();
    expect(screen.getByText(TH.scale.schematic)).toBeInTheDocument();
  });

  it('does not show the schematic banner for reconstructions', () => {
    render(<SceneStatus entry={entry} />);
    expect(screen.queryByText(TH.schematicDisclaimerEn)).not.toBeInTheDocument();
  });
});
