import { describe, expect, it } from "vitest";
import { CONFIG } from "@/lib/config";

/**
 * Pins the documented defaults from requirements.md section 6.
 * If you change a value on purpose, change the spec and this test together.
 */
describe("CONFIG defaults (requirements.md section 6)", () => {
  it("cluster alerts: 500 m, 72 h, 3 reports, 2 reporters", () => {
    expect(CONFIG.cluster).toEqual({ radiusM: 500, windowH: 72, minReports: 3, minReporters: 2 });
  });

  it("AI: confidence 0.6, 600 output tokens, 10 calls per user and 300 global per day", () => {
    expect(CONFIG.ai.confidenceVerify).toBe(0.6);
    expect(CONFIG.ai.maxOutputTokens).toBe(600);
    expect(CONFIG.ai.synthesisMaxTokens).toBe(400);
    expect(CONFIG.ai.callsPerUserPerDay).toBe(10);
    expect(CONFIG.ai.callsGlobalPerDay).toBe(300);
  });

  it("image: 1280 px, 300 KB target, 1 MB hard cap", () => {
    expect(CONFIG.image.maxSidePx).toBe(1280);
    expect(CONFIG.image.targetBytes).toBe(300 * 1024);
    expect(CONFIG.image.hardMaxBytes).toBe(1024 * 1024);
    expect(CONFIG.image.targetBytes).toBeLessThan(CONFIG.image.hardMaxBytes);
  });

  it("reports: 500 characters, 10 per user per day", () => {
    expect(CONFIG.report.descriptionMaxChars).toBe(500);
    expect(CONFIG.report.perUserPerDay).toBe(10);
  });

  it("polling: 15 s interval, 10 minute idle cut-off", () => {
    expect(CONFIG.poll).toEqual({ intervalS: 15, maxIdleMin: 10 });
  });

  it("weather: 30 minute cache and the documented thresholds", () => {
    expect(CONFIG.weather.cacheMin).toBe(30);
    expect(CONFIG.weather.rain).toEqual({
      watch24hMm: 10,
      watchProbabilityPct: 60,
      watchProbability48hMm: 5,
      high24hMm: 25,
      high48hMm: 50,
    });
    expect(CONFIG.weather.heat).toEqual({ watchApparentC: 32, highApparentC: 36 });
    expect(CONFIG.weather.wind).toEqual({ watchGustKmh: 50, highGustKmh: 70 });
    expect(CONFIG.weather.boost).toEqual({ watch: 1, high: 2 });
  });

  it("watch thresholds are below high thresholds", () => {
    expect(CONFIG.weather.rain.watch24hMm).toBeLessThan(CONFIG.weather.rain.high24hMm);
    expect(CONFIG.weather.heat.watchApparentC).toBeLessThan(CONFIG.weather.heat.highApparentC);
    expect(CONFIG.weather.wind.watchGustKmh).toBeLessThan(CONFIG.weather.wind.highGustKmh);
  });

  it("keep-alive runs well inside the 7 day pause", () => {
    expect(CONFIG.keepAliveIntervalH).toBe(12);
    expect(CONFIG.keepAliveIntervalH).toBeLessThan(7 * 24);
  });

  it("mitigation: 0.7 / 0.8 / residual 2 / 75 m / 5 claims / 300 chars / 24 h", () => {
    expect(CONFIG.mitigation).toEqual({
      sameSceneMin: 0.7,
      confidenceMin: 0.8,
      residualSeverityMax: 2,
      maxDistanceM: 75,
      claimsPerUserPerDay: 5,
      noteMaxChars: 300,
      recentlyMitigatedHours: 24,
    });
  });

  it("outbox: 20 items, 25 MB, 8 attempts, backoff 5 to 300 s, probe at most every 15 s", () => {
    expect(CONFIG.outbox).toEqual({
      maxItems: 20,
      maxBytes: 25 * 1024 * 1024,
      maxAttempts: 8,
      backoffMinS: 5,
      backoffMaxS: 300,
      probeMinIntervalS: 15,
    });
  });

  it("demo scenarios: 6 calls per hour; impact refresh 5 s debounce and 60 s fallback", () => {
    expect(CONFIG.demo.scenarioCallsPerHour).toBe(6);
    expect(CONFIG.impact).toEqual({ refreshDebounceS: 5, refreshFallbackS: 60 });
  });
});
