import { describe, expect, it } from "vitest";
import { isLocked, isTeamLocked, isValidPassword, isLovableLink, MAX_MEMBERS } from "@/lib/deadline";

describe("regras do Ideathon", () => {
  it("permite cadastro e alterações de times antes das 13h", () => {
    expect(isTeamLocked(new Date("2026-12-12T12:59:59-03:00"))).toBe(false);
  });
  it("bloqueia times às 13h, mas mantém propostas abertas até 15h", () => {
    const onePm = new Date("2026-12-12T13:00:00-03:00");
    expect(isTeamLocked(onePm)).toBe(true);
    expect(isLocked(onePm)).toBe(false);
  });
  it("permite envios e edições de propostas durante a liberação até 15h25", () => {
    expect(isLocked(new Date("2026-12-12T15:24:59-03:00"))).toBe(false);
  });
  it("bloqueia envios e edições de propostas a partir das 15h25", () => {
    expect(isLocked(new Date("2026-12-12T15:25:00-03:00"))).toBe(true);
  });
  it("limita o time a 4 integrantes", () => {
    expect(MAX_MEMBERS).toBe(4);
  });
  it("exige senha de 6 a 15 letras e/ou números", () => {
    expect(isValidPassword("123456")).toBe(true);
    expect(isValidPassword("abc123")).toBe(true);
    expect(isValidPassword("SenhaForte2026")).toBe(true);
    expect(isValidPassword("12345")).toBe(false);
    expect(isValidPassword("a".repeat(16))).toBe(false);
    expect(isValidPassword("senha com espaco")).toBe(false);
  });
  it("aceita apenas links da Lovable", () => {
    expect(isLovableLink("https://meu-projeto.lovable.app")).toBe(true);
    expect(isLovableLink("https://google.com")).toBe(false);
  });
});
