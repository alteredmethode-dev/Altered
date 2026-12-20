import { useState } from 'react';
import doorMirrorImg from '../../assets/images/door_mirror_panel_1797734909646.jpg';
import worldMirrorImg from '../../assets/images/world_mirror_beyond_v3_1797736283687.jpg';
import doorShadowImg from '../../assets/images/door_shadow_panel_1797734911528.jpg';
import worldShadowImg from '../../assets/images/world_shadow_beyond_v4_1797736285169.jpg';
import doorImprintImg from '../../assets/images/door_imprint_panel_1797734912490.jpg';
import worldImprintImg from '../../assets/images/world_imprint_beyond_v6_1797736284787.jpg';
import { PortalDoor3D, type PortalDoorConfig } from './PortalDoor3D';

const PORTAL_DOORS: PortalDoorConfig[] = [
  {
    id: 'mirror',
    title: 'SKRZE ZRCADLO',
    doorImage: doorMirrorImg,
    worldImage: worldMirrorImg,
    accentHex: '#8ae8e2',
    glowRgba: 'rgba(64, 212, 206, 0.42)',
    mistRgba: 'rgba(116, 232, 228, 0.34)',
    borderIdle: 'border-[#64ccc7]/30',
    borderActive: 'border-[#96ebe6]/72',
    innerEdgeColor: 'rgba(138, 232, 226, 0.48)',
    isArched: false,
  },
  {
    id: 'shadow',
    title: 'ODMÍTANÝ STÍN',
    doorImage: doorShadowImg,
    worldImage: worldShadowImg,
    accentHex: '#dfa2f0',
    glowRgba: 'rgba(176, 98, 212, 0.44)',
    mistRgba: 'rgba(196, 134, 228, 0.34)',
    borderIdle: 'border-[#b974cf]/32',
    borderActive: 'border-[#dfa2f0]/74',
    innerEdgeColor: 'rgba(223, 162, 240, 0.48)',
    isArched: false,
  },
  {
    id: 'imprint',
    title: 'HLUBOKÝ OTISK',
    doorImage: doorImprintImg,
    worldImage: worldImprintImg,
    accentHex: '#f0cc82',
    glowRgba: 'rgba(226, 184, 98, 0.42)',
    mistRgba: 'rgba(238, 200, 122, 0.32)',
    borderIdle: 'border-[#dfc184]/32',
    borderActive: 'border-[#f4d493]/74',
    innerEdgeColor: 'rgba(240, 204, 130, 0.48)',
    isArched: false,
  },
];

/**
 * Pure visual showcase of the three interactive 3D ALTERED doors.
 * Intentionally carries zero descriptions and zero method references —
 * each door opens on click/tap to reveal its distinct generated world.
 */
export function DeeperPathsSection() {
  const [openDoors, setOpenDoors] = useState<Record<PortalDoorConfig['id'], boolean>>({
    mirror: false,
    shadow: false,
    imprint: false,
  });

  const handleToggle = (id: PortalDoorConfig['id']) => {
    setOpenDoors((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-start justify-items-center gap-12 md:grid-cols-3 md:gap-7 lg:gap-10">
      {PORTAL_DOORS.map((door) => (
        <div key={door.id} className="w-full max-w-[340px]">
          <PortalDoor3D
            door={door}
            isOpen={openDoors[door.id]}
            onToggle={handleToggle}
          />
        </div>
      ))}
    </div>
  );
}
