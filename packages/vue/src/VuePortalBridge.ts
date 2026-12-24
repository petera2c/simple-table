import { Teleport, h, shallowRef, type VNode } from "vue";

interface PortalEntry {
  id: string;
  container: HTMLElement;
  node: VNode;
}

const PORTAL_ID_ATTR = "data-st-portal-id";

/**
 * Renders custom Vue cells into DOM nodes owned by simple-table-core, while
 * keeping those VNodes in the host `<SimpleTable>` tree so provide/inject works.
 *
 * Direct `buildVanillaConfig` callers that never mount `<SimpleTable>` leave
 * this unset and keep the isolated `render()` path.
 */
export class VuePortalBridge {
  private entries = new Map<string, PortalEntry>();
  private nextId = 0;
  readonly version = shallowRef(0);
  private emitScheduled = false;

  register(node: VNode, container: HTMLElement): void {
    const id = `st-portal-${this.nextId++}`;
    container.setAttribute(PORTAL_ID_ATTR, id);
    this.entries.set(id, { id, container, node });
    this.scheduleEmit();
  }

  update(container: HTMLElement, node: VNode): boolean {
    const id = container.getAttribute(PORTAL_ID_ATTR);
    if (id === null) return false;
    const entry = this.entries.get(id);
    if (!entry || entry.container !== container) return false;
    entry.node = node;
    this.scheduleEmit();
    return true;
  }

  unregisterContainer(container: HTMLElement): void {
    const id = container.getAttribute(PORTAL_ID_ATTR);
    if (id === null) return;
    if (this.entries.delete(id)) this.scheduleEmit();
  }

  clear(): void {
    if (this.entries.size === 0) return;
    this.entries.clear();
    this.emit();
  }

  getEntries(): PortalEntry[] {
    void this.version.value;
    return Array.from(this.entries.values());
  }

  private emit(): void {
    this.version.value += 1;
  }

  private scheduleEmit(): void {
    if (this.emitScheduled) return;
    this.emitScheduled = true;
    queueMicrotask(() => {
      this.emitScheduled = false;
      this.emit();
    });
  }
}

export function renderVuePortals(bridge: VuePortalBridge) {
  return bridge.getEntries().map((entry) =>
    h(Teleport, { to: entry.container, key: entry.id }, [entry.node]),
  );
}
