import fs from "fs";
import path from "path";
const sessionUserMap = new Map();
export function bindSessionUser(sessionId, userId) {
    sessionUserMap.set(sessionId, userId);
}
export function unbindSession(sessionId) {
    sessionUserMap.delete(sessionId);
}
export function getUserIdForSession(sessionId) {
    if (!sessionId)
        return undefined;
    return sessionUserMap.get(sessionId);
}
function packFilePath(userId) {
    const dir = path.join(process.cwd(), "config");
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return path.join(dir, `active-pack.${userId}.json`);
}
export function saveActivePackForUser(userId, pack) {
    fs.writeFileSync(packFilePath(userId), JSON.stringify(pack, null, 2), "utf-8");
}
export function getActivePackForUser(userId) {
    const fp = packFilePath(userId);
    if (!fs.existsSync(fp))
        return null;
    try {
        return JSON.parse(fs.readFileSync(fp, "utf-8"));
    }
    catch {
        return null;
    }
}
export function getActivePackForSession(sessionId) {
    const userId = getUserIdForSession(sessionId);
    if (!userId)
        return null;
    return getActivePackForUser(userId);
}
//# sourceMappingURL=activePackStore.js.map