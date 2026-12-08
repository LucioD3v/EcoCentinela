/**
 * All tunable constants for EcoCentinela.
 * Source of truth: .kiro/specs/ecocentinela/requirements.md, section 6.
 * Change a value here and in the spec together. Tests in tests/unit/config.test.ts
 * pin the documented defaults.
 */

const KB = 1024;
const MB = 1024 * KB;

export const CONFIG = {
  /** R5: cluster alerts (500 m / 72 h) */
  cluster: {
    radiusM: 500,
    windowH: 72,
    minReports: 3,
    minReporters: 2,
  },

  /** R3, R12: AI triage, synthesis, and comparison. Caps count all three call types together. */
  ai: {
    confidenceVerify: 0.6,
    maxOutputTokens: 600,
    synthesisMaxTokens: 400,
    callsPerUserPerDay: 10,
    callsGlobalPerDay: 300,
  },

  /** R2: client-side image compression (Before and After photos) */
  image: {
    maxSidePx: 1280,
    targetBytes: 300 * KB,
    hardMaxBytes: 1 * MB,
  },

  /** R1, R9 */
  report: {
    descriptionMaxChars: 500,
    perUserPerDay: 10,
  },

  /** R6: polling (visible tab only) */
  poll: {
    intervalS: 15,
    maxIdleMin: 10,
  },

  /** R7: weather context and Pre-Emergency Mode. Engineering defaults, not official warning levels. */
  weather: {
    cacheMin: 30,
    rain: {
      watch24hMm: 10,
      watchProbabilityPct: 60,
      watchProbability48hMm: 5,
      high24hMm: 25,
      high48hMm: 50,
    },
    heat: { watchApparentC: 32, highApparentC: 36 },
    wind: { watchGustKmh: 50, highGustKmh: 70 },
    boost: { watch: 1, high: 2 },
  },

  /** R12: keep-alive against the 7-day pause on the Basic plan */
  keepAliveIntervalH: 12,

  /** R17: Before/After mitigation verification */
  mitigation: {
    sameSceneMin: 0.7,
    confidenceMin: 0.8,
    residualSeverityMax: 2,
    maxDistanceM: 75,
    claimsPerUserPerDay: 5,
    noteMaxChars: 300,
    recentlyMitigatedHours: 24,
  },

  /** R18: offline outbox */
  outbox: {
    maxItems: 20,
    maxBytes: 25 * MB,
    maxAttempts: 8,
    backoffMinS: 5,
    backoffMaxS: 300,
    probeMinIntervalS: 15,
  },

  /** R8: demo scenarios */
  demo: {
    scenarioCallsPerHour: 6,
  },

  /** R10: impact metrics refresh */
  impact: {
    refreshDebounceS: 5,
    refreshFallbackS: 60,
  },
} as const;

export type Config = typeof CONFIG;
