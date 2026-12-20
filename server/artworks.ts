import fs from 'fs';
import path from 'path';

export interface ServerArtworkEntry {
  id: string;
  order: number;
  label: string;
  description: string;
  filename: string;
}

const IMAGES_DIR = path.resolve(process.cwd(), 'src', 'assets', 'images');

/**
 * Server-side allowlist mirroring the 20 ALTERED gallery artworks.
 * Client requests may only select from these verified IDs; arbitrary paths
 * or image URLs from the browser are never accepted.
 */
const ARTWORK_ENTRIES: ServerArtworkEntry[] = [
  { id: 'altered-01', order: 1, label: 'Obraz 01', description: 'Prázdný pokoj se dvěma židlemi. Na jedné sedí člověk.', filename: 'gallery_01_chairs_1797626633641.jpg' },
  { id: 'altered-02', order: 2, label: 'Obraz 02', description: 'Osamělá postava stojící uprostřed rušného města.', filename: 'gallery_02_city_1797626634966.jpg' },
  { id: 'altered-03', order: 3, label: 'Obraz 03', description: 'Dva lidé sedící naproti sobě, mezi nimi prázdný prostor.', filename: 'gallery_03_facing_1797626634133.jpg' },
  { id: 'altered-04', order: 4, label: 'Obraz 04', description: 'Člověk hledící z okna do deště.', filename: 'gallery_04_window_rain_1797626637877.jpg' },
  { id: 'altered-05', order: 5, label: 'Obraz 05', description: 'Postava stojící před velkým zrcadlem.', filename: 'gallery_05_mirror_1797626635748.jpg' },
  { id: 'altered-06', order: 6, label: 'Obraz 06', description: 'Člověk držící masku před obličejem.', filename: 'gallery_06_mask_1797626637145.jpg' },
  { id: 'altered-07', order: 7, label: 'Obraz 07', description: 'Dvě postavy stojící zády k sobě.', filename: 'gallery_07_backs_1797628520313.jpg' },
  { id: 'altered-08', order: 8, label: 'Obraz 08', description: 'Člověk stojící na okraji vysokého útesu.', filename: 'gallery_08_cliff_1797628520045.jpg' },
  { id: 'altered-09', order: 9, label: 'Obraz 09', description: 'Postava sedící sama u dlouhého stolu.', filename: 'gallery_09_table_1797628521370.jpg' },
  { id: 'altered-10', order: 10, label: 'Obraz 10', description: 'Dvě postavy oddělené skleněnou stěnou.', filename: 'gallery_10_glass_1797628521540.jpg' },
  { id: 'altered-11', order: 11, label: 'Obraz 11', description: 'Člověk stojící před zavřenými dveřmi.', filename: 'gallery_11_door_1797628521445.jpg' },
  { id: 'altered-12', order: 12, label: 'Obraz 12', description: 'Postava uprostřed temného lesa.', filename: 'gallery_12_forest_1797628522508.jpg' },
  { id: 'altered-13', order: 13, label: 'Obraz 13', description: 'Člověk sedící na schodech prázdného domu.', filename: 'gallery_13_stairs_1797640865026.jpg' },
  { id: 'altered-14', order: 14, label: 'Obraz 14', description: 'Postava kráčející proti davu.', filename: 'gallery_14_crowd_1797640866111.jpg' },
  { id: 'altered-15', order: 15, label: 'Obraz 15', description: 'Dva lidé, jejichž ruce se téměř dotýkají.', filename: 'gallery_15_hands_1797640865304.jpg' },
  { id: 'altered-16', order: 16, label: 'Obraz 16', description: 'Člověk stojící uprostřed rozcestí.', filename: 'gallery_16_crossroads_1797642561148.jpg' },
  { id: 'altered-17', order: 17, label: 'Obraz 17', description: 'Postava pozorující svůj odraz ve vodě.', filename: 'gallery_17_water_reflection_1797642560412.jpg' },
  { id: 'altered-18', order: 18, label: 'Obraz 18', description: 'Člověk stojící pod silným světelným paprskem.', filename: 'gallery_18_beam_1797640865494.jpg' },
  { id: 'altered-19', order: 19, label: 'Obraz 19', description: 'Postava odcházející dlouhou chodbou.', filename: 'gallery_19_corridor_1797640867273.jpg' },
  { id: 'altered-20', order: 20, label: 'Obraz 20', description: 'Člověk stojící před otevřenou branou.', filename: 'gallery_20_gate_1797640866685.jpg' },
];

const ARTWORK_MAP = new Map<string, ServerArtworkEntry>(
  ARTWORK_ENTRIES.map((entry) => [entry.id, entry])
);

const imageBase64Cache = new Map<string, string>();

export function getServerArtwork(artworkId: string): ServerArtworkEntry | null {
  return ARTWORK_MAP.get(artworkId) ?? null;
}

/**
 * Loads the verified artwork image from src/assets/images as base64 for
 * multimodal Gemini grounding, enforcing strict directory confinement.
 */
export function loadArtworkImageBase64(entry: ServerArtworkEntry): string | null {
  const cached = imageBase64Cache.get(entry.id);
  if (cached) return cached;

  const resolvedPath = path.resolve(IMAGES_DIR, entry.filename);
  if (!resolvedPath.startsWith(IMAGES_DIR + path.sep)) {
    return null;
  }

  try {
    const buffer = fs.readFileSync(resolvedPath);
    const encoded = buffer.toString('base64');
    imageBase64Cache.set(entry.id, encoded);
    return encoded;
  } catch {
    return null;
  }
}
