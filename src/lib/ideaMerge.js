export const AYU_SECTION_MARKER = '\n\n---\n## Architecture Blueprint (Ayu Architect)\n';

export function cleanAyuBlueprint(raw = '') {
  let text = String(raw);
  text = text.replace(/\[STATE_TRACKER:[\s\S]*?\]/gi, '');
  text = text.replace(/```json[\s\S]*?```/gi, '');
  text = text.replace(/🧠 \*\*Analisis Arsitektur[\s\S]*?\n\n/gi, '');
  return text.trim();
}

export function extractBlueprintAddendum(raw = '') {
  const cleaned = cleanAyuBlueprint(raw);
  if (!cleaned) return '';

  const markers = [
    /master blueprint/i,
    /blueprint teknis/i,
    /🔒 blueprint/i,
    /arsitektur data/i,
    /skema database/i,
  ];

  for (const marker of markers) {
    const match = cleaned.match(marker);
    if (match?.index != null) {
      return cleaned.slice(match.index).trim();
    }
  }

  const lines = cleaned.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length > 12) {
    return lines.slice(-Math.min(40, lines.length)).join('\n').trim();
  }

  return cleaned;
}

export function hasAyuSection(idea = '') {
  return String(idea).includes(AYU_SECTION_MARKER.trim());
}

export function parseAyuBlueprintJson(raw = '') {
  const text = String(raw);
  const match = text.match(/```json\s*([\s\S]*?)```/i);
  if (!match) return null;

  try {
    const parsed = JSON.parse(match[1].trim());
    if (parsed?.blueprint || parsed?.recommendedTags || parsed?.recommended_tags) {
      return {
        blueprintText: typeof parsed.blueprint === 'string'
          ? parsed.blueprint
          : JSON.stringify(parsed.blueprint, null, 2),
        recommendedTags: parsed.recommendedTags || parsed.recommended_tags || {},
        entities: parsed.entities || parsed.blueprint?.entities || [],
      };
    }
    if (parsed?.question) return null;
  } catch {
    return null;
  }
  return null;
}

export function tagsFromBlueprintJson(structured, tagGroups = []) {
  if (!structured?.recommendedTags) return {};
  const detected = {};
  const source = structured.recommendedTags;

  Object.entries(source).forEach(([groupId, vals]) => {
    const values = Array.isArray(vals) ? vals : [vals];
    const grp = tagGroups.find((g) => g.id === groupId);
    if (!grp) return;
    const matched = values.filter((v) => grp.opts.some((o) => o.toLowerCase() === String(v).toLowerCase()));
    if (matched.length) {
      detected[groupId] = grp.multi ? matched : [matched[0]];
    }
  });

  return detected;
}

export function mergeIdeaWithBlueprint(originalIdea = '', blueprintRaw = '') {
  const addendum = extractBlueprintAddendum(blueprintRaw);
  if (!addendum) return originalIdea || '';

  const base = String(originalIdea || '').split(AYU_SECTION_MARKER)[0].trim();
  if (!base) return `${AYU_SECTION_MARKER.trim()}\n${addendum}`;

  return `${base}${AYU_SECTION_MARKER}${addendum}`;
}
