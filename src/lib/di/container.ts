import type { ServiceToken } from "./tokens";

export class Container {
  private services = new Map<symbol, unknown>();

  register<T>(token: ServiceToken<T>, instance: T): void {
    this.services.set(token, instance);
  }

  resolve<T>(token: ServiceToken<T>): T {
    if (!this.services.has(token)) {
      throw new Error(`No service registered for token ${String(token)}`);
    }
    // Safe: register() only accepts an instance whose type matches its token.
    return this.services.get(token) as T;
  }
}

export const container = new Container();
