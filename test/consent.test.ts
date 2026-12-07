import { describe, expect, it, mock } from "bun:test";
import {
  getConsent,
  parseConsentCookie,
  setConsent,
} from "../source/services/consent";
import {
  createTelemetryController,
  type TelemetryAdapter,
} from "../source/services/telemetry";

describe("optional telemetry consent", () => {
  it("does not treat an old notice choice or invalid value as consent", () => {
    expect(parseConsentCookie("cookies=allow")).toBeNull();
    expect(parseConsentCookie("other=1; shioru_analytics_consent=allow")).toBe(
      "allow",
    );
    expect(parseConsentCookie("shioru_analytics_consent=deny")).toBe("deny");
    expect(
      parseConsentCookie("shioru_analytics_consent=unexpected"),
    ).toBeNull();
  });
  it("stops collection for this page if rejecting cannot be saved", () => {
    const names = ["document", "window", "BroadcastChannel"] as const;
    const original = names.map((name) =>
      Object.getOwnPropertyDescriptor(globalThis, name),
    );
    let stored = "shioru_analytics_consent=allow";
    let blocked = true;
    const fakeDocument = {
      get cookie() {
        return stored;
      },
      set cookie(value: string) {
        if (!blocked) stored = value.split(";")[0];
      },
    };
    const fakeWindow = Object.assign(new EventTarget(), {
      location: { protocol: "https:" },
    });
    try {
      Object.defineProperty(globalThis, "document", {
        value: fakeDocument,
        configurable: true,
      });
      Object.defineProperty(globalThis, "window", {
        value: fakeWindow,
        configurable: true,
      });
      Object.defineProperty(globalThis, "BroadcastChannel", {
        value: undefined,
        configurable: true,
      });
      expect(getConsent()).toBe("allow");
      expect(setConsent("deny")).toBe(false);
      expect(getConsent()).toBe("deny");
      blocked = false;
      expect(setConsent("deny")).toBe(true);
      expect(getConsent()).toBe("deny");
    } finally {
      names.forEach((name, index) => {
        if (original[index])
          Object.defineProperty(globalThis, name, original[index]!);
        else Reflect.deleteProperty(globalThis, name);
      });
    }
  });
  it("starts only after acceptance and stops both services on rejection", async () => {
    const analytics = { start: mock(() => {}), stop: mock(() => {}) };
    const performance = { start: mock(() => {}), stop: mock(() => {}) };
    const loadAnalytics = mock(async () => analytics);
    const loadPerformance = mock(async () => performance);
    const controller = createTelemetryController([
      loadAnalytics,
      loadPerformance,
    ]);
    await controller.update(false);
    expect(loadAnalytics).not.toHaveBeenCalled();
    expect(loadPerformance).not.toHaveBeenCalled();
    await controller.update(true);
    expect(analytics.start).toHaveBeenCalledTimes(1);
    expect(performance.start).toHaveBeenCalledTimes(1);
    await controller.update(false);
    expect(analytics.stop).toHaveBeenCalledTimes(1);
    expect(performance.stop).toHaveBeenCalledTimes(1);
    await controller.update(true);
    expect(analytics.start).toHaveBeenCalledTimes(2);
    expect(performance.start).toHaveBeenCalledTimes(2);
  });
  it("does not start an SDK if consent is withdrawn while loading", async () => {
    let complete!: (adapter: TelemetryAdapter) => void;
    const adapter = { start: mock(() => {}), stop: mock(() => {}) };
    const controller = createTelemetryController([
      () =>
        new Promise((resolve) => {
          complete = resolve;
        }),
    ]);
    const pending = controller.update(true);
    await controller.update(false);
    complete(adapter);
    await pending;
    expect(adapter.start).not.toHaveBeenCalled();
  });
});
