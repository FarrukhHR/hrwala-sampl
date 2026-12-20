import { lazy, type ComponentType } from "react";
import { loadRouteModule } from "./route-recovery";
export function lazyRoute<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  return lazy(() => loadRouteModule(loader));
}
