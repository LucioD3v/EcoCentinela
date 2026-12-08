/** English messages. Spanish must define exactly the same keys (see tests/unit/i18n.test.ts). */
export const en = {
  appName: "EcoCentinela",
  tagline: "Find and fix the hazard before the storm finds it.",
  status: "Under construction. Built for the Amplify Your Ideas hackathon (#social-good).",
  demoCitizen: "Try as Citizen",
  demoCitizenHint: "Report hazards and claim mitigations",
  demoBrigadista: "Try as Brigadista",
  demoBrigadistaHint: "Review the queue and confirm fixes",
  exploreVisitor: "Explore as visitor",
  notEmergency:
    "Not an emergency service. In an emergency, contact your local emergency number.",
} as const;

export type Messages = { [K in keyof typeof en]: string };
