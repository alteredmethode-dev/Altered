import { useState } from 'react';
import doorMirrorImg from '../../assets/images/door_mirror_panel_1797734909646.jpg';
import worldMirrorImg from '../../assets/images/world_mirror_beyond_v3_1797736283687.jpg';
import doorShadowImg from '../../assets/images/door_shadow_panel_1797734911528.jpg';
import worldShadowImg from '../../assets/images/world_shadow_beyond_v4_1797736285169.jpg';
import doorImprintImg from '../../assets/images/door_imprint_panel_1797734912490.jpg';
import worldImprintImg from '../../assets/images/world_imprint_beyond_v6_1797736284787.jpg';
import { hasSavedMirrorProgress } from '../../utils/mirrorStorage';
import { PortalDoor3D, type PortalDoorConfig } from './PortalDoor3D';

const PORTAL_DOORS: PortalDoorConfig[] = [
  {
    id: 'mirror',
    title: 'SKRZE ZRCADLO',
    doorImage: doorMirrorImg,
    worldImage: worldMirrorImg,
    accentHex: '#84A1A8',
    glowRgba: 'rgba(132, 161, 168, 0.40)',
    mistRgba: 'rgba(132, 161, 168, 0.30)',
    borderIdle: 'border-[#84A1A8]/32',
    borderActive: 'border-[#84A1A8]/76',
    innerEdgeColor: 'rgba(132, 161, 168, 0.46)',
    isArched: false,
    tagline: 'Mezi tím, kdo jsi, a tím, koho hraješ, je tenké sklo.',
  },
  {
    id: 'shadow',
    title: 'ODMÍTANÝ STÍN',
    doorImage: doorShadowImg,
    worldImage: worldShadowImg,
    accentHex: '#9A8F9E',
    glowRgba: 'rgba(154, 143, 158, 0.42)',
    mistRgba: 'rgba(154, 143, 158, 0.30)',
    borderIdle: 'border-[#9A8F9E]/30',
    borderActive: 'border-[#9A8F9E]/75',
    innerEdgeColor: 'rgba(154, 143, 158, 0.46)',
    isArched: false,
    tagline: 'Všechno, co jsi zamkl mimo světlo, tam pořád dýchá.',
  },
  {
    id: 'imprint',
    title: 'HLUBOKÝ OTISK',
    doorImage: doorImprintImg,
    worldImage: worldImprintImg,
    accentHex: '#B08968',
    glowRgba: 'rgba(176, 137, 104, 0.42)',
    mistRgba: 'rgba(176, 137, 104, 0.30)',
    borderIdle: 'border-[#B08968]/32',
    borderActive: 'border-[#B08968]/78',
    innerEdgeColor: 'rgba(176, 137, 104, 0.48)',
    isArched: false,
    tagline: 'Některé žízně nevznikly dnes. Tady začíná jejich stopa.',
  },
];

interface DeeperPathsSectionProps {
  onOpenMirror?: () => void;
}

/**
 * Interactive 3D showcase of the three ALTERED doors.
 * Carries zero method references — each door opens on click/tap to reveal
 * its distinct generated world, paired with a quiet single-line poetic phrase.
 */
export function DeeperPathsSection({ onOpenMirror }: DeeperPathsSectionProps) {
  const [openDoors, setOpenDoors] = useState<Record<PortalDoorConfig['id'], boolean>>({
    mirror: false,
    shadow: false,
    imprint: false,
  });

  const mirrorHasProgress = hasSavedMirrorProgress();

  const handleToggle = (id: PortalDoorConfig['id']) => {
    setOpenDoors((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-start justify-items-center gap-12 md:grid-cols-3 md:gap-7 lg:gap-10">
      {PORTAL_DOORS.map((door, index) => (
        <div key={door.id} className="w-full max-w-[340px]">
          <PortalDoor3D
            door={door}
            isOpen={openDoors[door.id]}
            onToggle={handleToggle}
            staggerIndex={index}
            enterLabel={door.id === 'mirror' && mirrorHasProgress ? 'POKRAČOVAT' : 'VSTOUPIT'}
            onEnter={door.id === 'mirror' ? onOpenMirror : undefined}
          />
        </div>
      ))}
    </div>
  );
}
