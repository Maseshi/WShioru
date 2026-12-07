import type { FirebaseApp } from "firebase/app";
import { getConsent, subscribeConsent } from "./consent";

export type TelemetryAdapter = { start: () => void; stop: () => void };
export function createTelemetryController(
  loaders: (() => Promise<TelemetryAdapter | null>)[],
) {
  let generation = 0;
  const adapters: (TelemetryAdapter | null)[] = loaders.map(() => null);
  return {
    async update(allowed: boolean) {
      const current = ++generation;
      if (!allowed) {
        for (const adapter of adapters) {
          try {
            adapter?.stop();
          } catch (error) {
            console.error("Failed to stop optional telemetry:", error);
          }
        }
        return;
      }
      await Promise.all(
        loaders.map(async (load, index) => {
          try {
            const adapter = adapters[index] ?? (await load());
            if (!adapter || current !== generation) return;
            adapters[index] = adapter;
            adapter.start();
          } catch (error) {
            console.error("Failed to initialize optional telemetry:", error);
          }
        }),
      );
    },
  };
}

export function startOptionalTelemetry(app: FirebaseApp) {
  const controller = createTelemetryController([
    async () => {
      const analytics = await import("firebase/analytics");
      if (!(await analytics.isSupported())) return null;
      let instance: ReturnType<typeof analytics.getAnalytics> | undefined;
      return {
        start() {
          instance ??= analytics.getAnalytics(app);
          analytics.setAnalyticsCollectionEnabled(instance, true);
        },
        stop() {
          if (instance)
            analytics.setAnalyticsCollectionEnabled(instance, false);
        },
      };
    },
    async () => {
      const performance = await import("firebase/performance");
      let instance: ReturnType<typeof performance.getPerformance> | undefined;
      return {
        start() {
          instance ??= performance.getPerformance(app);
          instance.instrumentationEnabled = true;
          instance.dataCollectionEnabled = true;
        },
        stop() {
          if (instance) {
            instance.instrumentationEnabled = false;
            instance.dataCollectionEnabled = false;
          }
        },
      };
    },
  ]);
  const update = () => {
    void controller.update(getConsent() === "allow");
  };
  subscribeConsent(update);
  update();
}
