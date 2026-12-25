import {
  render,
  h,
  type Component,
  type ComponentInternalInstance,
  type Slot,
  type VNode,
} from "vue";
import type { ColumnEditorRowRendererProps as VanillaColumnEditorRowRendererProps } from "simple-table-core";
import type { MountRegistry } from "../MountRegistry";

const ST_RENDERER_GENERATION = Symbol.for("simple-table.rendererGeneration");

function withAppContext(vnode: VNode, parent: ComponentInternalInstance | null): VNode {
  if (parent) vnode.appContext = parent.appContext;
  return vnode;
}

function mountVueNode(
  registry: MountRegistry,
  vnode: VNode,
  existing?: HTMLElement | null,
): HTMLElement {
  const bridge = registry.portalBridge;
  if (existing && registry.isRegistered(existing)) {
    if (bridge) {
      bridge.update(existing, vnode);
      return existing;
    }
    render(withAppContext(vnode, registry.parent), existing);
    return existing;
  }

  const host = existing ?? document.createElement("div");
  if (bridge) {
    bridge.register(vnode, host);
    registry.register(host, () => bridge.unregisterContainer(host));
    return host;
  }
  render(withAppContext(vnode, registry.parent), host);
  registry.register(host, () => render(null, host));
  return host;
}

function componentVNode(component: Component, props: object): VNode {
  return h(component, props);
}

/**
 * Wraps a Vue 3 component into a function that returns an HTMLElement, matching
 * the vanilla renderer contract expected by simple-table-core.
 */
export function wrapVueRenderer<P extends object>(
  registry: MountRegistry,
  component: Component,
): (props: P) => HTMLElement {
  return (props: P): HTMLElement => mountVueNode(registry, componentVNode(component, props));
}

/**
 * Like {@link wrapVueRenderer}, but reuses one wrapper per accessor so
 * unstable column rebuilds keep a stable function identity on ColumnDef.
 *
 * For `kind: "header"`, also reuses a single mount host (React
 * {@link wrapCachedHeaderRenderer}) so sort/filter refreshes preserve state.
 */
export function wrapCachedVueRenderer<P extends object>(
  registry: MountRegistry,
  accessor: string,
  kind: "cell" | "header",
  component: Component,
): (props: P) => HTMLElement {
  const cache = kind === "cell" ? registry.cellRendererCache : registry.headerRendererCache;
  const existing = cache.get(accessor);
  if (existing) {
    if (kind === "cell" && existing.component !== component) {
      existing.component = component;
      const current = (existing.wrapped as { [ST_RENDERER_GENERATION]?: number })[
        ST_RENDERER_GENERATION
      ];
      (existing.wrapped as { [ST_RENDERER_GENERATION]?: number })[ST_RENDERER_GENERATION] =
        (typeof current === "number" ? current : 0) + 1;
    } else {
      existing.component = component;
    }
    return existing.wrapped as (props: P) => HTMLElement;
  }

  const slot: { component: Component; wrapped: (props: P) => HTMLElement } = {
    component,
    wrapped: null as unknown as (props: P) => HTMLElement,
  };

  if (kind === "header") {
    let host: HTMLElement | null = null;
    const wrapped = (props: P): HTMLElement => {
      host = mountVueNode(registry, componentVNode(slot.component, props), host);
      return host;
    };
    slot.wrapped = wrapped;
    cache.set(accessor, slot);
    return wrapped;
  }

  const hosts = new WeakMap<object, HTMLElement>();
  const wrapped = (props: P): HTMLElement => {
    const row = (props as { row?: unknown }).row;
    const existing = row && typeof row === "object" ? hosts.get(row) : undefined;
    const host = mountVueNode(
      registry,
      componentVNode(slot.component, props),
      existing?.isConnected ? existing : undefined,
    );
    if (row && typeof row === "object") hosts.set(row, host);
    return host;
  };
  slot.wrapped = wrapped;
  (wrapped as { [ST_RENDERER_GENERATION]?: number })[ST_RENDERER_GENERATION] = 0;
  cache.set(accessor, slot);
  return wrapped;
}

export function wrapCachedVueSlot<P extends object>(
  registry: MountRegistry,
  accessor: string,
  kind: "cell" | "header",
  slotFn: Slot,
): (props: P) => HTMLElement {
  const component: Component = {
    name: "StVueSlot",
    inheritAttrs: false,
    setup(_props, { attrs }) {
      return () => slotFn(attrs);
    },
  };
  return wrapCachedVueRenderer(registry, accessor, kind, component);
}

export function wrapVueSlot(
  registry: MountRegistry,
  slotFn: Slot,
): (props: object) => HTMLElement {
  const component: Component = {
    name: "StVueSlot",
    inheritAttrs: false,
    setup(_props, { attrs }) {
      return () => slotFn(attrs);
    },
  };
  return wrapVueRenderer(registry, component);
}

/**
 * Column-editor row renderer: one host per `accessor` so popout list rebuilds
 * update in place instead of remounting Vue state (mirrors React).
 */
export function wrapVueColumnEditorRowRenderer(
  registry: MountRegistry,
  component: Component,
): (props: VanillaColumnEditorRowRendererProps) => HTMLElement {
  const hosts = new Map<string, HTMLElement>();
  return (props: VanillaColumnEditorRowRendererProps): HTMLElement => {
    const key = String(props.accessor);
    const existing = hosts.get(key) ?? null;
    const host = mountVueNode(registry, componentVNode(component, props), existing);
    hosts.set(key, host);
    return host;
  };
}

/**
 * Renders a static VNode into an HTMLElement.
 * Used for props like tableEmptyStateRenderer that are not called with arguments.
 */
export function wrapVueNode(registry: MountRegistry, node: VNode): HTMLElement {
  return mountVueNode(registry, node);
}

/**
 * Converts a VNode to an HTML string.
 * Used for icon props where vanilla expects string | HTMLElement | SVGSVGElement.
 */
export function vueNodeToHtmlString(node: VNode): string {
  const el = document.createElement("div");
  render(node, el);
  const html = el.innerHTML;
  render(null, el);
  return html;
}

/** Returns true if the value is a Vue component (object or function). */
export function isVueComponent(value: unknown): value is Component {
  return typeof value === "object" || typeof value === "function";
}
