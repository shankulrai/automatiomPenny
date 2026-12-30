import type { Locator } from '@playwright/test';

/** Base class for reusable UI fragments (header, menus, tables) scoped to a root locator. */
export abstract class BaseComponent {
  protected constructor(protected readonly root: Locator) {}

  public async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }
}
