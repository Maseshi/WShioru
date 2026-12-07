import { flushSync } from "react-dom";

export const DASHBOARD_TRANSITION_FINISHED = "dashboard-transition-finished";
type Direction = "enter" | "exit";
let transitionNumber = 0;
let transitionActive = false;
export const isDashboardTransitioning = () => transitionActive;

export function transitionDashboardPage(
  direction: Direction,
  navigate: () => void,
) {
  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    navigate();
    return;
  }
  const root = document.documentElement;
  const transitionId = ++transitionNumber;
  root.classList.remove(
    "dashboard-transition-enter",
    "dashboard-transition-exit",
  );
  root.classList.add(`dashboard-transition-${direction}`);
  transitionActive = true;
  let transition: ViewTransition;
  try {
    transition = document.startViewTransition(() => flushSync(navigate));
  } catch {
    transitionActive = false;
    root.classList.remove(
      "dashboard-transition-enter",
      "dashboard-transition-exit",
    );
    navigate();
    return;
  }
  void transition.finished
    .catch(() => {})
    .finally(() => {
      if (transitionId === transitionNumber) {
        transitionActive = false;
        root.classList.remove(
          "dashboard-transition-enter",
          "dashboard-transition-exit",
        );
        window.dispatchEvent(new Event(DASHBOARD_TRANSITION_FINISHED));
      }
    });
}
