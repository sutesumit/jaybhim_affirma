import { container, type Container } from "./container";
import { registerServices } from "./register-services";

export * from "./tokens";

let servicesRegistered = false;

/**
 * Returns the app's service container, registering every service on first
 * use. API routes call this instead of keeping their own init flag.
 */
export function getContainer(): Container {
  if (!servicesRegistered) {
    registerServices(container);
    servicesRegistered = true;
  }
  return container;
}
