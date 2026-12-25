/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GALLERY_ARTWORKS } from './data/galleryArtworks';
import { GalleryScreen } from './screens/GalleryScreen';
import { GuideScreen } from './screens/GuideScreen';
import { IntroScreen } from './screens/IntroScreen';
import { MirrorJourneyScreen } from './screens/MirrorJourneyScreen';
import { WorldScreen } from './screens/WorldScreen';
import type { AlteredView } from './types/app';

export default function App() {
  const [view, setView] = useState<AlteredView>('intro');
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);

  if (view === 'guide') {
    const selectedArtwork =
      GALLERY_ARTWORKS.find((a) => a.id === selectedArtworkId) ?? GALLERY_ARTWORKS[0];
    return (
      <GuideScreen
        artwork={selectedArtwork}
        onBackToGallery={() => setView('gallery')}
        onBackToWorld={() => setView('world')}
      />
    );
  }

  if (view === 'gallery') {
    return (
      <GalleryScreen
        selectedArtworkId={selectedArtworkId}
        onSelectArtwork={setSelectedArtworkId}
        onStartGuide={(artworkId) => {
          setSelectedArtworkId(artworkId);
          setView('guide');
        }}
        onBack={() => setView('world')}
      />
    );
  }

  if (view === 'mirror') {
    return <MirrorJourneyScreen onBack={() => setView('world')} />;
  }

  if (view === 'world') {
    return (
      <WorldScreen
        onBack={() => setView('intro')}
        onTryFree={() => setView('gallery')}
        onOpenMirror={() => setView('mirror')}
      />
    );
  }

  return <IntroScreen onEnter={() => setView('world')} />;
}
