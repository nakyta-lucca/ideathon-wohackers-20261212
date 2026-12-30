// Envios e edições de propostas foram liberados até 15h25 de 12/12/2026 (Brasília, UTC-3).
export const DEADLINE = new Date("2026-12-12T15:25:00-03:00");
export const TEAM_DEADLINE = new Date("2026-12-12T13:00:00-03:00");
export const MAX_MEMBERS = 4;
export const isLocked = (now: Date = new Date()) => now.getTime() >= DEADLINE.getTime();
export const isTeamLocked = (now: Date = new Date()) => now.getTime() >= TEAM_DEADLINE.getTime();
export const isValidPassword = (p: string) => /^[A-Za-z0-9]{6,15}$/.test(p);
export const isLovableLink = (l: string) => /^https:\/\/[a-z0-9.-]*lovable\.(app|dev)(\/.*)?$/i.test(l.trim());
