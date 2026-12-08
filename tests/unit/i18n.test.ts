import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { es } from "@/lib/i18n/es";
import { DEFAULT_LOCALE, getMessages, LOCALES } from "@/lib/i18n";

describe("i18n catalogs", () => {
  it("English and Spanish define exactly the same keys", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("no message is empty", () => {
    for (const catalog of [en, es]) {
      for (const [key, value] of Object.entries(catalog)) {
        expect(value.trim().length, `empty message: ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("every supported locale resolves to a catalog", () => {
    for (const locale of LOCALES) {
      expect(getMessages(locale).appName).toBe("EcoCentinela");
    }
    expect(DEFAULT_LOCALE).toBe("en");
  });
});
