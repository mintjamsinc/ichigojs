// Copyright (c) 2025 MintJams Inc. Licensed under MIT License.

import { LogLevel } from "./util/LogLevel";
import type { VNode } from "./VNode";
import { WatcherDictionary } from "./VWatcherOptions";

/**
 * The context an application lifecycle hook receives: the same shape as the `$ctx` of an
 * element hook such as `@mounted`, for the element the application is mounted on.
 */
export interface VLifecycleContext {
    /**
     * The element the application is mounted on.
     */
    element: HTMLElement;

    /**
     * The root virtual node.
     */
    vnode: VNode;

    /**
     * Proxy-free storage of the root virtual node, shared with the hooks bound on the root
     * element. Values with a close() method are closed when the application unmounts.
     */
    userData: Map<string, any>;
}

/**
 * An application lifecycle hook. `this` is the same as in methods.
 */
export type VLifecycleHook = (this: any, $ctx: VLifecycleContext) => void;

/**
 * Definition of a computed property. Either a getter function, or an object exposing both
 * a getter and a setter (writable computed).
 */
export type VComputedDefinition =
    | (() => unknown)
    | {
        get: () => unknown;
        set: (value: any) => void;
    };

export interface VApplicationOptions {
    /**
     * A function that returns the initial data for the application.
     * Optional: an application (or component) whose state comes entirely from
     * props, computed properties, or methods may omit it — the runtime already
     * treats it as optional.
     * @returns The initial data for the application.
     */
    data?: () => unknown;

    /**
     * A dictionary of computed properties for the application.
     * Each key is the name of the computed property, and the value is either:
     *  - a getter function that computes its value (read-only computed), or
     *  - an object `{ get, set }` that exposes both a getter and a setter (writable computed).
     *
     * Writable computed properties allow expressions like `v-model="myComputed"` to assign through
     * the `set` function, while reads still go through `get`.
     */
    computed?: {
        [key: string]: VComputedDefinition;
    };

    /**
     * A dictionary of methods for the application.
     * Each key is the name of the method, and the value is a function that implements the method.
     */
    methods?: {
        [key: string]: (...args: unknown[]) => unknown;
    };

    /**
     * A dictionary of watchers for the application.
     * Each key is a property path to watch (e.g., "count", "user.name"),
     * and the value is either a callback function or an options object with handler, deep, and immediate properties.
     */
    watch?: WatcherDictionary;

    /**
     * Optional list of event names this application/component is expected to emit via `$emit`.
     * When declared, emitting an event whose name is not in this list logs a development warning.
     * When omitted, `$emit` accepts any event name without warning. This is documentation/validation
     * only and never blocks dispatch.
     */
    emits?: string[];

    /**
     * Called once the application has mounted: its template is rendered, `$refs` are
     * registered, and the components it contains are expanded (each component then mounts its
     * own template in a microtask). Runs whether or not the template binds `@mounted`; a
     * `@mounted` bound on the root element still runs as well, after this.
     */
    onMounted?: VLifecycleHook;

    /**
     * Called when the application starts to unmount, before anything is torn down: the DOM and
     * the data are still as they were. The place to close channels and remove listeners opened in
     * `onMounted`.
     */
    onUnmount?: VLifecycleHook;

    /**
     * Called when the application has unmounted: the template's nodes are torn down and no
     * longer render.
     */
    onUnmounted?: VLifecycleHook;

    /**
     * The log level for the application.
     * This property determines the verbosity of logging output.
     * If not specified, the default log level will be used.
     */
    logLevel?: LogLevel;

    /**
     * The values a component receives as props, set by defineComponent. Each is bound
     * under its name as it is given: a reactive proxy stays that proxy, and anything else
     * is not made reactive. A key that data() also returns is data and follows data's rule.
     */
    propValues?: Record<string, unknown>;
}
