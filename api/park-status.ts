interface ServerlessResponse {
  status(code: number): ServerlessResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

interface RideKeywordEntry {
  readonly id: string;
  readonly keywords: readonly string[];
}

const TRACKED_RIDES: readonly RideKeywordEntry[] = [
  { id: 'el-desafio', keywords: ['el desafio'] },
  { id: 'boomerang', keywords: ['boomerang'] },
  { id: 'torbellino', keywords: ['torbellino'] },
  { id: 'saltos-del-delta', keywords: ['saltos del delta'] },
  { id: 'el-vigia', keywords: ['el vigia'] },
  { id: 'desorbitados', keywords: ['desorbitados'] },
  { id: 'capitan-pirana', keywords: ['capitan pirana', 'barco pirata'] },
  { id: 'pendulum', keywords: ['pendulum'] },
  { id: 'el-infierno', keywords: ['el infierno'] },
  { id: 'vuelta-al-mundo', keywords: ['vuelta al mundo'] },
  { id: 'samba', keywords: ['samba'] },
  { id: 'autos-chocadores', keywords: ['autos chocadores'] },
  { id: 'sillas-voladoras', keywords: ['sillas voladoras'] },
  { id: 'pulpo', keywords: ['el pulpo', 'pulpo'] },
  { id: 'baile-de-las-tazas', keywords: ['baile de las tazas'] },
  { id: 'orcas-voladoras', keywords: ['orcas voladoras'] },
  { id: 'carrousel', keywords: ['carrousel'] },
  { id: 'la-cueva-de-los-dinos', keywords: ['cueva de los dinos'] },
  { id: 'botes-del-pantano', keywords: ['botes del pantano'] },
  { id: 'botes-en-el-nilo', keywords: ['botes en el nilo'] },
  { id: 'la-maldicion-de-anubis', keywords: ['maldicion de anubis'] },
  { id: 'la-mansion-del-terror', keywords: ['mansion del terror'] },
  { id: 'vuelo-todo-terreno', keywords: ['vuelo todo terreno'] },
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

function extractMaintenanceSlugs(normalizedHtml: string): string[] {
  const found = new Set<string>();
  const maintenanceRegex = /mantenimiento[^.]{0,220}/g;
  const segments = normalizedHtml.match(maintenanceRegex) ?? [];

  for (const segment of segments) {
    for (const ride of TRACKED_RIDES) {
      if (ride.keywords.some((keyword) => segment.includes(keyword))) {
        found.add(ride.id);
      }
    }
  }

  return Array.from(found);
}

export default async function handler(
  _req: unknown,
  res: ServerlessResponse,
): Promise<void> {
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const response = await fetch('https://www.parquedelacosta.com.ar/', {
      signal: controller.signal,
      headers: {
        'User-Agent': 'ParqueDeLaCostaTracker/1.0',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const normalized = normalizeText(html);
    const maintenanceSlugs = extractMaintenanceSlugs(normalized);

    res.status(200).json({
      checkedAt: Date.now(),
      maintenanceSlugs,
      fridayRestrictedSlugs: ['el-infierno'],
      source: 'live',
    });
  } catch {
    res.status(200).json({
      checkedAt: Date.now(),
      maintenanceSlugs: ['boomerang', 'la-cueva-de-los-dinos'],
      fridayRestrictedSlugs: ['el-infierno'],
      source: 'fallback',
    });
  }
}
