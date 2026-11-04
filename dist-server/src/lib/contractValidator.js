/**
 * P2.1 — Cross-file entity contract validation.
 * Ensures schema, API conventions, and design tokens reference the same domain entities.
 */
function normalizeEntity(name) {
    return String(name || '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toLowerCase();
}
function entitiesFromMeta(meta = {}) {
    const raw = meta.entities || [];
    return raw
        .map((e) => (typeof e === 'object' ? e.name : e))
        .filter(Boolean)
        .map(normalizeEntity);
}
function extractSchemaEntities(content = '') {
    const found = new Set();
    const text = String(content);
    for (const match of text.matchAll(/\bmodel\s+(\w+)/g)) {
        found.add(normalizeEntity(match[1]));
    }
    for (const match of text.matchAll(/##\s+(\w+)/g)) {
        const name = match[1];
        if (/^(table|entity|model|fields|indexes)$/i.test(name))
            continue;
        found.add(normalizeEntity(name));
    }
    for (const match of text.matchAll(/\|\s*(\w+)\s*\|/g)) {
        const name = match[1];
        if (name.length > 2 && /^[A-Z]/.test(name)) {
            found.add(normalizeEntity(name));
        }
    }
    return [...found].filter((n) => n.length > 2);
}
function extractApiEntities(content = '') {
    const found = new Set();
    const text = String(content);
    for (const match of text.matchAll(/\/api\/([a-z][\w-]*)/gi)) {
        const segment = match[1].split('/')[0];
        if (!['health', 'auth', 'v1', 'v2'].includes(segment.toLowerCase())) {
            found.add(normalizeEntity(segment));
        }
    }
    for (const match of text.matchAll(/\b(\w+)(?:Controller|Service|Repository|Router)\b/g)) {
        found.add(normalizeEntity(match[1]));
    }
    return [...found].filter((n) => n.length > 2);
}
function extractDesignEntities(content = '') {
    const found = new Set();
    const text = String(content);
    for (const match of text.matchAll(/(?:component|screen|page|module)[:\s]+`?(\w+)`?/gi)) {
        found.add(normalizeEntity(match[1]));
    }
    for (const match of text.matchAll(/##\s+(\w+)\s+(?:Screen|Page|Component|View)/gi)) {
        found.add(normalizeEntity(match[1]));
    }
    return [...found].filter((n) => n.length > 2);
}
function overlap(a, b) {
    if (!a.length || !b.length)
        return [];
    const setB = new Set(b);
    return a.filter((x) => setB.has(x));
}
/**
 * @param {Record<string, string>} files
 * @param {object} meta
 * @returns {{ valid: boolean, detail: string, mismatches: string[], skipped?: boolean }}
 */
export function validateEntityContract(files = {}, meta = {}) {
    const blueprintEntities = entitiesFromMeta(meta);
    if (blueprintEntities.length === 0) {
        return { valid: true, detail: 'No blueprint entities to cross-check', skipped: true, mismatches: [] };
    }
    const schemaContent = files.schema_md || files.prisma_schema || '';
    const apiContent = files.api_conventions || '';
    const designContent = files.design_tokens || '';
    if (!schemaContent && !apiContent) {
        return { valid: true, detail: 'Insufficient files for contract check', skipped: true, mismatches: [] };
    }
    const schemaEntities = extractSchemaEntities(schemaContent);
    const apiEntities = extractApiEntities(apiContent);
    const designEntities = extractDesignEntities(designContent);
    const mismatches = [];
    const schemaVsBlueprint = blueprintEntities.filter((e) => !schemaEntities.includes(e));
    if (schemaVsBlueprint.length && schemaEntities.length) {
        mismatches.push(`Schema missing blueprint entities: ${schemaVsBlueprint.join(', ')}`);
    }
    const apiVsSchema = overlap(apiEntities, schemaEntities);
    if (apiEntities.length && schemaEntities.length && apiVsSchema.length === 0) {
        mismatches.push('API routes do not reference any schema entity names');
    }
    const designVsBlueprint = blueprintEntities.filter((e) => designEntities.length && !designEntities.includes(e));
    if (designVsBlueprint.length && designEntities.length > 2) {
        mismatches.push(`Design tokens may omit entities: ${designVsBlueprint.slice(0, 3).join(', ')}`);
    }
    if (mismatches.length === 0) {
        return {
            valid: true,
            detail: `Contract aligned across ${blueprintEntities.length} blueprint entities`,
            mismatches: [],
        };
    }
    return {
        valid: mismatches.length <= 1,
        detail: mismatches.join('; '),
        mismatches,
    };
}
//# sourceMappingURL=contractValidator.js.map