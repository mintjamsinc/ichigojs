// Copyright (c) 2025 MintJams Inc. Licensed under MIT License.

import { ReactiveProxy } from '../util/ReactiveProxy';
import { VApplicationOptions } from '../VApplicationOptions';
import { IchigoComponentOptions, PropOptions } from './IchigoComponentOptions';
import { IchigoElement } from './IchigoElement';
import { IchigoElementRegistry } from './IchigoElementRegistry';

/**
 * Defines and registers a custom element backed by ichigo.js reactivity.
 *
 * Usage:
 * ```html
 * <template id="my-list">
 *   <div>
 *     <ul v-if="items.length > 0">
 *       <li v-for="item of items">{{item.name}}</li>
 *     </ul>
 *     <slot></slot>
 *   </div>
 * </template>
 * ```
 * ```typescript
 * defineComponent('my-list', {
 *   template: '#my-list',
 *   props: {
 *     items: { type: Array, default: () => [] },
 *   },
 * });
 * ```
 * ```html
 * <my-list :items="searchResults">
 *   <span slot="empty">No results.</span>
 * </my-list>
 * ```
 *
 * Lifecycle hooks go at the top level, beside `methods`: `onMounted` runs when
 * the component has rendered its template, `onUnmount` when it is about to be
 * torn down (the host element was removed), and `onUnmounted` after.
 *
 * Props may be declared as a simple name list (`props: ['items']`) or as a
 * record with per-prop options (type / default / required / validator).
 * See {@link PropOptions} for the declaration semantics.
 *
 * @param tagName  Custom element tag name (must contain a hyphen, e.g. 'my-card').
 * @param options  Component options including template selector and optional props.
 */
export function defineComponent(tagName: string, options: IchigoComponentOptions): void {
    const {
        props = [], template, data, computed, methods, watch, emits, logLevel,
        onMounted, onUnmount, onUnmounted, ...rest
    } = options;

    // Anything else reaches the application as given, so that it can report a function under
    // an unknown name (a lifecycle hook spelled another way) instead of losing it here.
    const unknownOptions = rest as Record<string, unknown>;

    // Normalize the props declaration: a plain name list becomes a record of
    // empty option objects so the rest of the code handles a single shape.
    const propOptions: Record<string, PropOptions> = {};
    if (Array.isArray(props)) {
        for (const name of props) {
            propOptions[name] = {};
        }
    } else {
        for (const [name, opts] of Object.entries(props)) {
            propOptions[name] = opts ?? {};
        }
    }
    const propNames = Object.keys(propOptions);

    // Build a subclass of IchigoElement specific to this component
    class ComponentElement extends IchigoElement {
        static override _template = template;
        static override _props = propNames;
        static override _propOptions = propOptions;

        static override _buildOptions(propValues: Record<string, any>): VApplicationOptions {
            return {
                data() {
                    // 'this' is the $ctx object provided by VApplication ({ $markRaw }).
                    // We extend it with prop values so the user's data() can reference them
                    // via 'this.propName' and supply defaults (e.g. `this.items ?? []`).
                    const ctx = { $markRaw: ReactiveProxy.markRaw.bind(ReactiveProxy), ...propValues };

                    const userData = data
                        ? (data.call(ctx) as Record<string, any>)
                        : {};

                    // Props are always included in data so they are reactive from the start.
                    // User-returned values take precedence (allow transforming/defaulting props).
                    return { ...propValues, ...userData };
                },
                computed,
                methods,
                watch,
                emits,
                logLevel,
                onMounted,
                onUnmount,
                onUnmounted,
                ...unknownOptions,
            };
        }
    }

    // Generate a property getter/setter for each declared prop.
    // This enables the parent VApplication to push updates via `element.propName = value`.
    for (const prop of propNames) {
        Object.defineProperty(ComponentElement.prototype, prop, {
            get(this: IchigoElement): any {
                return this._getProp(prop);
            },
            set(this: IchigoElement, value: any): void {
                this._setProp(prop, value);
            },
            configurable: true,
            enumerable: true,
        });
    }

    customElements.define(tagName, ComponentElement);

    // Record the tag so VNode can recognize component boundaries during compilation.
    IchigoElementRegistry.add(tagName);
}
