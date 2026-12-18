# ichigo.js 🍓

A simple and intuitive reactive framework. Lightweight, fast, and user-friendly virtual DOM library inspired by Vue.js.

[![npm version](https://img.shields.io/npm/v/@mintjamsinc/ichigojs.svg)](https://www.npmjs.com/package/@mintjamsinc/ichigojs)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Features

- ✨ **Vue-like API** - Familiar syntax for Vue developers
- ⚡ **Reactive Proxy System** - Automatic change detection without manual triggers
- 🎯 **Computed Properties** - Automatic dependency tracking and re-evaluation, including writable computed (`{ get, set }`)
- 👀 **Watchers** - React to data changes with the `watch` option (`deep`, `immediate`)
- 🔄 **Two-way Binding** - `v-model` with modifiers (`.lazy`, `.number`, `.trim`)
- 🔌 **Lifecycle Hooks** - `@mount`, `@mounted`, `@update`, `@updated`, `@unmount`, `@unmounted` with context (`$ctx`), and `onMounted` / `onUnmount` / `onUnmounted` options for a whole application or component
- 💾 **userData Storage** - Proxy-free storage for third-party library instances with auto-cleanup
- 🧩 **Components** - Reusable Web Components via `defineComponent` with `props`, `slot`, and `$emit`
- 🔗 **Template refs** - Direct access to DOM elements and component hosts via `ref` and `$refs`
- 📦 **Lightweight** - Minimal bundle size
- 🚀 **High Performance** - Efficient batched updates via microtask queue
- 💪 **TypeScript** - Written in TypeScript with full type support
- 🎨 **Directives** - `v-if`, `v-else-if`, `v-else`, `v-for`, `v-show`, `v-bind`, `v-on`, `v-model`, `v-text`, `v-html`, `v-focus`, `v-resize`, `v-intersection`, `v-performance`
- 🎯 **Focus Management** - Declarative focus control with the `v-focus` directive (`.select`, `.cursor-end`)
- 📐 **Resize Observer** - Monitor element size changes with `v-resize` directive
- 👁️ **Intersection Observer** - Detect element visibility with `v-intersection` directive
- ⚡ **Performance Observer** - Monitor performance metrics with `v-performance` directive

## Installation

```bash
npm install @mintjamsinc/ichigojs
```

### Bundle Formats

ichigo.js provides multiple bundle formats to suit different use cases:

#### ESM (ES Modules)
Use with modern bundlers or native ES modules:
```javascript
import { VDOM } from '@mintjamsinc/ichigojs';
```

**Files:**
- `dist/ichigo.esm.js` - Development build with source maps
- `dist/ichigo.esm.min.js` - Production build (minified)

#### CommonJS
Use with Node.js or older bundlers:
```javascript
const { VDOM } = require('@mintjamsinc/ichigojs');
```

**Files:**
- `dist/ichigo.cjs` - Development build with source maps
- `dist/ichigo.min.cjs` - Production build (minified)

#### UMD (Universal Module Definition)
Use via `<script>` tag in browser:
```html
<script src="node_modules/@mintjamsinc/ichigojs/dist/ichigo.umd.js"></script>
<script>
  const { VDOM } = window.ichigo;
  // Use VDOM here
</script>
```

**Files:**
- `dist/ichigo.umd.js` - Development build with source maps
- `dist/ichigo.umd.min.js` - Production build (minified)

**Note:** The UMD build exposes `window.ichigo` with all exports (`VDOM`, `ReactiveProxy`, `VComponent`, `VComponentRegistry`).

## Quick Start

```html
<!DOCTYPE html>
<html>
<body>
  <div id="app">
    <h1>{{ message }}</h1>
    <input v-model="message">
    <p>Count: {{ count }}</p>
    <button @click="increment">Increment</button>
  </div>

  <script type="module">
    import { VDOM } from '@mintjamsinc/ichigojs';

    VDOM.createApp({
      data() {
        return {
          message: 'Hello ichigo.js!',
          count: 0
        };
      },
      methods: {
        increment() {
          this.count++;
        }
      }
    }).mount('#app');
  </script>
</body>
</html>
```

## Core Concepts

### Reactive Data

All data properties are automatically reactive. Changes are detected and DOM updates are scheduled automatically.

```javascript
VDOM.createApp({
  data() {
    return {
      count: 0,
      user: {
        name: 'Alice',
        age: 25
      },
      items: [1, 2, 3]
    };
  },
  methods: {
    updateData() {
      // All of these trigger automatic DOM updates
      this.count++;
      this.user.name = 'Bob';
      this.items.push(4);
    }
  }
}).mount('#app');
```

#### Class instances

Instances of your own classes are reactive in the same way, and so are
subclasses of `Map`, `Set` and `Array`. Methods, getters and setters run on the
reactive proxy, so what they read and write is followed:

```javascript
class User {
  constructor(first, last) { this.first = first; this.last = last; }
  get fullName() { return `${this.first} ${this.last}`; }
  rename(first) { this.first = first; }
}

class Cart extends Map {
  get total() {
    let sum = 0;
    for (const item of this.values()) sum += item.price;
    return sum;
  }
}

// {{ user.fullName }} and {{ cart.total }} follow user.rename('Bob') and cart.set(id, item)
```

The data holds a proxy of the instance, not the instance itself, so only
changes made through the data are seen:

- A write to the instance you passed in (`const u = new User(); ... u.first = 'x'`)
  is not seen. Read it back from the data (`this.user`) and change it there.
- An arrow function created in the constructor (`this.onTick = () => this.count++`)
  holds the instance itself. Define it as a method and call it on the data
  (`setInterval(() => this.counter.tick(), 1000)`).
- `instanceof` works, but the proxy is not `===` the instance you passed in.

A class that uses private fields (`#field`) or sets `Symbol.toStringTag` is
better kept raw with `$markRaw()`: its methods cannot run on a proxy. Getters and
setters that reach a private field still work, run on the instance itself, but
a getter then does not follow what it reads.

### Marking Objects as Non-Reactive

Use `$markRaw()` to prevent objects from being wrapped in a reactive proxy. This is useful when storing third-party library instances or large data structures that don't need reactivity.

```javascript
VDOM.createApp({
  data() {
    return {
      // Regular reactive data
      count: 0,

      // Mark as non-reactive
      chart: null,
      bigData: null
    };
  },
  methods: {
    initChart($ctx) {
      // Create Chart.js instance and mark as non-reactive
      const chartInstance = new Chart(canvas, { /* ... */ });
      this.chart = this.$markRaw(chartInstance);

      // Large dataset that doesn't need reactivity
      const data = fetchLargeDataset();
      this.bigData = this.$markRaw(data);
    }
  }
}).mount('#app');
```

**When to use `$markRaw()`:**

- Third-party library instances (Chart.js, Three.js, etc.)
- Large arrays or objects that don't need change detection
- Objects with complex internal state that shouldn't be proxied
- DOM elements or other built-in objects with internal slots

**Note:** Objects marked with `$markRaw()` won't trigger updates when modified. Use reactive properties to trigger updates when needed:

```javascript
// Update reactive trigger after modifying non-reactive data
this.bigData.push(newItem);  // Won't trigger update
this.count++;                // Triggers update
```

**Loops and props pass values on as they are; data and computed make them
reactive.** The mark is on the object given to `$markRaw()` only, and reading
through raw data never makes a proxy: `this.layout[0].cards[0].link` is the
object itself. Where a value is put decides the rest:

| Where the value goes | A reactive proxy | Any other object |
| --- | --- | --- |
| A `v-for` loop variable | stays that proxy | used as it is |
| A component prop | stays that proxy | used as it is |
| `data`, an assignment to a binding | stays that proxy | made reactive, unless it is marked raw |
| A computed property's result | stays that proxy | made reactive, unless it is marked raw |

So an item of raw data reaches a method, or a component, as the object itself,
and it can be handed to `structuredClone` or `postMessage`:

```html
<!-- layout = this.$markRaw([{ cards: [{ link: { appId, options } }] }]) -->
<section v-for="section in layout">
  <button v-for="card in section.cards" @click="open(card.link)">…</button>
  <app-card v-for="card in section.cards" :link="card.link"></app-card>
</section>
```

```javascript
open(link) {
  structuredClone(link.options);  // the plain object, not a proxy
}
```

- Putting the same item into data (`this.picked = card`) makes it reactive
  there, as data always does; mark the item itself to keep it raw.
- A component that copies a prop into its own `data()` gets a reactive value,
  for the same reason.
- A reactive object put into raw data (for example `shared: this.shared`)
  stays reactive.
- A prop given reactive data is that data: a write to it in the component
  updates the parent too.

Items read from reactive data are reactive already, so a loop over reactive
data, or over an array built from it (`items.filter(...)`, a computed), stays
reactive. A `Map`, a `Set` and iterators such as `map.values()` are the
exception: their members give the collection's own values even when the
collection is reactive, so their items are made reactive unless the collection
is marked raw.

An array a method builds from a reactive `Map` or `Set` therefore holds the
values themselves, and a write to them inside the loop does not update the
view. Loop over the collection, or over `map.values()`, instead:

```html
<!-- v.n++ updates the view -->
<div v-for="v in map.values()" @click="v.n++">{{ v.n }}</div>

<!-- values() { return Array.from(this.map.values()); } — v.n++ does not -->
<div v-for="v in values()" @click="v.n++">{{ v.n }}</div>
```

### Computed Properties

Computed properties automatically track their dependencies and re-evaluate when dependencies change.

```javascript
VDOM.createApp({
  data() {
    return {
      firstName: 'John',
      lastName: 'Doe'
    };
  },
  computed: {
    fullName() {
      return `${this.firstName} ${this.lastName}`;
    }
  }
}).mount('#app');
```

**Lazy (pull-based) evaluation:**

Computed properties are evaluated lazily and cached. When a dependency changes,
the dependent computed is marked stale (rather than eagerly recomputed) and is
recomputed on the next read. Because of this, reading a computed property
**synchronously after mutating a dependency returns an up-to-date value** — you
do not have to wait for the next tick:

```javascript
this.cartItems.push(item);
console.log(this.subtotal); // already reflects the new item
```

DOM updates remain batched in a microtask, so multiple synchronous mutations
still result in a single render. Each computed is recomputed at most once per
update cycle (on first read, or during the pre-render flush, whichever comes
first), and a computed whose recomputed value is unchanged does not trigger DOM
updates or watchers that depend on it. Computed→computed chains resolve
automatically and independently of declaration order.

**Dependencies:**

A computed property depends on everything it actually read the last time it ran,
including what the methods it calls read. Reads that only happen at run time, such
as a property looked up by a key, are therefore followed too, and the record is
replaced on every run, so a computed that switches between branches follows the
branch it took:

```javascript
computed: {
  selected() {
    // `this[key]` names no property in the source; the reads are recorded when it runs
    return ['upper', 'lower', 'digit'].filter(key => this[key]);
  }
}
```

The same holds for template bindings that call a method, such as
`:disabled="isLast('upper')"` where `isLast` reads `this[key]`.

A computed property can also be defined as an object with both a `get` and a
`set` function. This makes it writable, so it can be used as a `v-model` target
or assigned to directly. Reads go through `get`, while assignments are routed
through `set`.

```javascript
VDOM.createApp({
  data() {
    return {
      firstName: 'John',
      lastName: 'Doe'
    };
  },
  computed: {
    fullName: {
      get() {
        return `${this.firstName} ${this.lastName}`;
      },
      set(value) {
        const [first, last] = value.split(' ');
        this.firstName = first;
        this.lastName = last;
      }
    }
  }
}).mount('#app');
```

```html
<!-- Assigning through v-model invokes the computed setter -->
<input v-model="fullName">
```

### Watchers

Use the `watch` option to run a callback whenever a watched property changes.
Keys are property paths (e.g. `"count"`, `"user.name"`), and the callback
receives the new and previous values.

```javascript
VDOM.createApp({
  data() {
    return {
      count: 0,
      user: { name: 'Alice' }
    };
  },
  watch: {
    // Shorthand: a callback function
    count(newValue, oldValue) {
      console.log(`count changed from ${oldValue} to ${newValue}`);
    },

    // Watch a nested property by path
    'user.name'(newValue, oldValue) {
      console.log(`name changed from ${oldValue} to ${newValue}`);
    },

    // Full form: an options object with deep / immediate
    user: {
      handler(newValue, oldValue) {
        console.log('user object changed', newValue);
      },
      deep: true,      // Observe nested changes inside the object
      immediate: true  // Invoke once immediately with the current value
    }
  }
}).mount('#app');
```

**Watcher options:**

- `handler` - The callback invoked when the watched value changes
- `deep` - When `true`, deeply observes nested object/array changes (default: `false`)
- `immediate` - When `true`, invokes the handler once immediately on registration with the current value (default: `false`)

### Directives

#### v-if / v-else-if / v-else

Conditional rendering:

```html
<div v-if="count > 10">Count is greater than 10</div>
<div v-else-if="count > 5">Count is greater than 5</div>
<div v-else>Count is 5 or less</div>
```

#### v-for

List rendering:

```html
<ul>
  <li v-for="(item, index) in items" :key="item.id">
    {{ index }}: {{ item.name }}
  </li>
</ul>
```

##### Using `<template>` as a fragment

`v-for` and `v-if` can be placed on a `<template>` element to render
multiple nodes per iteration without introducing a wrapper element:

```html
<dl>
  <template v-for="item in items" :key="item.id">
    <dt>{{ item.term }}</dt>
    <dd>{{ item.description }}</dd>
  </template>
</dl>
```

`<template>` supports **either** `v-for` **or** `v-if` per element, but
**not both on the same `<template>`**. If you need both, either:

1. Nest them on separate `<template>` / element levels:
    ```html
    <template v-for="item in items" :key="item.id">
      <div v-if="item.visible">{{ item.name }}</div>
    </template>
    ```
2. Use a regular element instead of `<template>`:
    ```html
    <div v-for="item in items" v-if="item.visible" :key="item.id">...</div>
    ```

Combining `v-for` and `v-if` on the same element works for all
non-`<template>` tags (v-for is evaluated first, v-if per iteration).

#### v-show

Toggle visibility:

```html
<div v-show="isVisible">This can be toggled</div>
```

#### v-bind (`:`)

Bind attributes:

```html
<img :src="imageUrl" :alt="imageAlt">
<div :class="{ active: isActive }"></div>
```

#### v-on (`@`)

Event handling with modifiers:

```html
<button @click="handleClick">Click me</button>
<form @submit.prevent="handleSubmit">Submit</form>
<div @click.stop="handleClick">Stop propagation</div>
```

Event modifiers: `.stop`, `.prevent`, `.capture`, `.self`, `.once`

Key modifiers (KeyboardEvent): `.enter`, `.tab`, `.delete` (matches Delete/Backspace), `.esc` / `.escape`, `.space`, `.up`, `.down`, `.left`, `.right`

Mouse button modifiers (MouseEvent): `.left`, `.middle`, `.right`

System modifier keys (KeyboardEvent and MouseEvent): `.shift`, `.ctrl`, `.alt`, `.meta`. Add `.exact` to require that no other system modifiers are held.

```html
<!-- Shift + Click -->
<button @click.shift="onShiftClick">Shift+Click</button>

<!-- Right-click without bringing up the browser menu -->
<div @contextmenu.prevent="onMenu">Right-click me</div>

<!-- Middle-click -->
<a @mousedown.middle="onMiddleClick">Middle-click</a>

<!-- Ctrl+Click only (no other modifiers held) -->
<button @click.ctrl.exact="onCtrlClickOnly">Ctrl+Click only</button>
```

**Event Handlers with Context:**

All event handlers receive the event as the first parameter and `$ctx` as the second parameter:

```javascript
methods: {
  handleClick(event, $ctx) {
    // event - the DOM event object
    // $ctx.element - the DOM element
    // $ctx.vnode - the VNode instance
    // $ctx.userData - Proxy-free storage
  }
}
```

#### v-text

Set the text content of an element. The expression result replaces the
element's `textContent`. Unlike `v-html`, the content is rendered as plain
text, so HTML is escaped and XSS is not a concern.

```html
<span v-text="message"></span>

<!-- Equivalent to -->
<span>{{ message }}</span>
```

Use `v-text` when you want to set the entire text content of an element from a
single expression (it overwrites any existing content), rather than
interpolating with `{{ }}`.

#### v-html

Set the raw HTML content of an element. The expression result is assigned to
the element's `innerHTML`.

```html
<div v-html="htmlContent"></div>
```

> ⚠️ **Security warning:** Dynamically rendering arbitrary HTML can easily lead
> to XSS attacks. Only use `v-html` on **trusted** content, and **never** on
> user-provided content. For plain text, use `v-text` or `{{ }}` interpolation
> instead.

#### v-focus

Declaratively manage focus on an element. Focus is deferred via
`requestAnimationFrame`, so elements that become visible just before the
directive runs (for example inside a `v-if` or a `display: none` container)
still receive focus reliably.

```html
<!-- Focus once after mount -->
<input v-focus>

<!-- Focus + select all text after mount -->
<input v-focus.select>

<!-- Focus + place the caret at the end of the value -->
<input v-focus.cursor-end value="prefilled">

<!-- Conditional focus: fires when the expression goes from falsy to truthy -->
<input v-focus="isEditing">

<!-- Conditional focus + select all -->
<input v-focus.select="isEditing">
```

**Behavior:**

- **Without an expression**, the element is focused exactly once after mount.
- **With an expression**, focus fires only on the falsy → truthy edge, so the
  user is not repeatedly re-focused on every reactive update. If the value is
  already truthy on mount, the element is focused immediately.

**Modifiers:**

- `.select` - After focusing, selects all text in the input/textarea
- `.cursor-end` - After focusing, places the caret at the end of the value

#### v-resize

Monitor element size changes using ResizeObserver:

```html
<div v-resize="onResize" class="resizable-box">
  {{ width }}px × {{ height }}px
</div>
```

```javascript
methods: {
  onResize(entries, $ctx) {
    const entry = entries[0];
    this.width = Math.round(entry.contentRect.width);
    this.height = Math.round(entry.contentRect.height);

    // Access element through $ctx
    console.log('Element:', $ctx.element);
  }
}
```

**With custom options:**

```html
<div v-resize="onResize"
     :options.resize="{box: 'border-box'}">
  Observe border-box dimensions
</div>
```

You can also use `:options` for generic options:

```html
<div v-resize="onResize"
     :options="{box: 'content-box'}">
  Resizable content
</div>
```

**Features:**
- Native ResizeObserver API for efficient resize detection
- Custom box model via `:options.resize` or `:options`
- Automatic cleanup in destroy phase
- Access to element, VNode, and userData via `$ctx`

#### v-intersection

Detect element visibility using IntersectionObserver:

```html
<div v-intersection="onIntersection" class="observable-box">
  I'm {{ isVisible ? 'VISIBLE' : 'NOT VISIBLE' }}
</div>
```

```javascript
methods: {
  onIntersection(entries, $ctx) {
    const entry = entries[0];
    this.isVisible = entry.isIntersecting;
    this.intersectionRatio = entry.intersectionRatio;

    // Access element through $ctx
    console.log('Element:', $ctx.element);
  }
}
```

**With custom options:**

```html
<div v-intersection="onIntersection"
     :options.intersection="{threshold: 0.5, rootMargin: '0px'}">
  Triggers at 50% visibility
</div>
```

You can also use `:options` for generic options:

```html
<div v-intersection="onIntersection"
     :options="{threshold: 0.5}">
  Observable content
</div>
```

**Features:**
- Native IntersectionObserver API for efficient visibility detection
- Custom threshold and rootMargin options via `:options.intersection` or `:options`
- Automatic cleanup in destroy phase
- Perfect for lazy loading, infinite scroll, and animation triggers
- Access to element, VNode, and userData via `$ctx`

#### v-performance

Monitor performance metrics using PerformanceObserver:

```html
<div v-performance="onPerformance">
  Performance monitoring
</div>
```

```javascript
methods: {
  onPerformance(entries, observer, options, $ctx) {
    entries.getEntries().forEach(entry => {
      console.log(`${entry.name}: ${entry.duration}ms`);
    });

    // Access dropped entries count if available
    if (options?.droppedEntriesCount) {
      console.log(`Dropped: ${options.droppedEntriesCount}`);
    }
  }
}
```

**With custom options:**

```html
<div v-performance="onPerformance"
     :options.performance="{entryTypes: ['measure', 'mark']}">
  Observe only measures and marks
</div>
```

You can also use `:options` for generic options:

```html
<div v-performance="onPerformance"
     :options="{type: 'navigation', buffered: true}">
  Performance monitoring
</div>
```

**Features:**
- Native PerformanceObserver API for monitoring performance metrics
- Custom entry types and options via `:options.performance` or `:options`
- Automatic cleanup in destroy phase
- Monitor marks, measures, navigation, resource timing, and more
- Access to element, VNode, and userData via `$ctx`

#### Lifecycle Hooks

Lifecycle hooks allow you to run code at specific stages of an element's lifecycle. Each hook receives a **lifecycle context** (`$ctx`) with access to the element, VNode, and userData storage.

```html
<div v-if="show"
     @mount="onMount"
     @mounted="onMounted"
     @update="onUpdate"
     @updated="onUpdated"
     @unmount="onUnmount"
     @unmounted="onUnmounted">
  Content
</div>
```

**Available hooks:**

- `@mount` - Called before the VNode is mounted to the DOM element
- `@mounted` - Called after the VNode is mounted to the DOM element
- `@update` - Called before the element is updated. On a `v-for` row, this includes what is rendered inside the row
- `@updated` - Called after the element is updated, when everything rendered in the same pass is in the DOM
- `@unmount` - Called before VNode cleanup begins
- `@unmounted` - Called after VNode cleanup is complete (element reference still available)

**Lifecycle Context (`$ctx`):**

Every lifecycle hook receives a context object with:

- `$ctx.element` - The DOM element
- `$ctx.vnode` - The VNode instance
- `$ctx.userData` - Proxy-free storage Map for user data

**userData Storage:**

`$ctx.userData` is a safe space to store data associated with the element's lifecycle. It's not affected by the reactive proxy system, making it perfect for storing third-party library instances.

```javascript
methods: {
  onMounted($ctx) {
    // Initialize third-party library
    const canvas = $ctx.element.querySelector('canvas');
    const chart = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: { /* ... */ }
    });

    // Store in userData (Proxy-free storage)
    $ctx.userData.set('chart', chart);
  },

  onUpdated($ctx) {
    // Retrieve from userData
    const chart = $ctx.userData.get('chart');
    if (chart) {
      chart.data.labels = [...this.labels];
      chart.update();
    }
  },

  onUnmount($ctx) {
    // Clean up before removal
    const chart = $ctx.userData.get('chart');
    if (chart) {
      chart.destroy();
      $ctx.userData.delete('chart');
    }
  }
}
```

**Automatic Cleanup:**

Objects with a `close()` method stored in `userData` are automatically cleaned up during the destroy phase:

```javascript
methods: {
  onMounted($ctx) {
    // Object with close() method
    const resource = {
      data: someData,
      close() {
        // Custom cleanup logic
        console.log('Resource cleaned up');
      }
    };

    $ctx.userData.set('myResource', resource);
    // resource.close() will be called automatically during destroy phase
  }
}
```

**Cleanup Order:**

1. `@unmount` hook fires (element still in DOM)
2. `userData` auto-cleanup (close() methods called)
3. Child nodes destroyed recursively
4. Dependencies unregistered
5. Directive manager cleanup
6. `@unmounted` hook fires (element removed from DOM, but reference still available in `$ctx.element`)

**Works with v-if and v-for:**

```html
<!-- With v-if: hooks called on show/hide -->
<div v-if="isVisible" @mounted="onShow" @unmounted="onHide">
  Conditional content
</div>

<!-- With v-for: hooks called for each item -->
<div v-for="item in items"
     :key="item.id"
     @mounted="onItemAdded"
     @unmounted="onItemRemoved">
  {{ item.name }}
</div>
```

**Application and component hooks:**

Setup and teardown that belong to the whole application or component go at the
top level of the options, beside `methods`. They run without any binding in the
template:

```javascript
defineComponent('chat-panel', {
  template: '#chat-panel',
  data() { return { messages: [] }; },
  onMounted($ctx) {
    // The template is rendered and $refs are registered
    this.channel = this.$markRaw(new BroadcastChannel('chat'));
    this.channel.onmessage = (event) => this.messages.push(event.data);
  },
  onUnmount($ctx) {
    // Nothing is torn down yet
    this.channel.close();
  }
});
```

- `onMounted` - Called once the application has mounted: its template is
  rendered, `$refs` are registered and the components it contains are expanded
  (each of them mounts its own template right after, in a microtask). For a
  component, this is when it has rendered inside its host element.
- `onUnmount` - Called when unmounting starts, before anything is torn down
  (`app.unmount()`, or the component's host element was removed from the DOM)
- `onUnmounted` - Called when unmounting is complete

`this` is the same as in methods, and `$ctx` is the context of the element the
application is mounted on (`element`, `vnode`, `userData`). Its `userData` is
shared with the hooks bound on that element, and is closed between `onUnmount`
and `onUnmounted`. A hook that throws is reported in the console and the mount
or unmount goes on. A `@mounted` bound on the root element still runs as well,
after `onMounted`. A function under a name the options do not know (such as
`mounted` or `beforeUnmount`) is never called and is reported in the console,
with the hook to use.

A component that is moved in the DOM (a `v-for` reorder) is unmounted and
mounted again, so its hooks run again.

#### v-model

Two-way data binding:

```html
<!-- Text input -->
<input v-model="message">

<!-- With modifiers -->
<input v-model.lazy="message">        <!-- Update on change instead of input -->
<input v-model.number="age">          <!-- Convert to number -->
<input v-model.trim="username">       <!-- Trim whitespace -->

<!-- Checkbox (boolean) -->
<input type="checkbox" v-model="isChecked">

<!-- Checkbox with custom true/false values -->
<input type="checkbox" v-model="status" :true-value="'yes'" :false-value="'no'">

<!-- Checkbox group bound to an array -->
<input type="checkbox" value="a" v-model="selectedItems">
<input type="checkbox" value="b" v-model="selectedItems">

<!-- Radio -->
<input type="radio" value="a" v-model="picked">
<input type="radio" value="b" v-model="picked">

<!-- Select -->
<select v-model="selected">
  <option value="a">Option A</option>
  <option value="b">Option B</option>
</select>
```

**Supported elements:**

- **Text inputs / `<textarea>`** - Binds to the element's value
- **Checkbox** - Binds to a boolean, to a custom value pair via `:true-value` / `:false-value`, or to an array (when the bound value is an array, the checkbox's `value` is added/removed)
- **Radio** - Binds to the `value` (or `:value`) of the selected radio button
- **Select** - Binds to the selected option's value (re-applied automatically when options are generated dynamically via `v-for`)

### Methods

Methods have access to data and computed properties via `this`:

```javascript
VDOM.createApp({
  data() {
    return {
      count: 0
    };
  },
  methods: {
    increment() {
      this.count++;
    },
    reset() {
      this.count = 0;
    }
  }
}).mount('#app');
```

### $nextTick

Execute code after DOM updates:

```javascript
methods: {
  updateData() {
    this.message = 'Updated';

    this.$nextTick(() => {
      console.log('DOM has been updated');
    });
  }
}
```

### Template refs (`$refs`)

Use the `ref` attribute to obtain a direct reference to a DOM element (or a
component's host element). Referenced elements are collected into the `$refs`
object, available on `this` in methods and as `$refs` in template expressions —
the same mechanism as Vue's `$refs`.

```html
<input ref="search">
<button @click="focusSearch">Focus</button>
```

```javascript
methods: {
  focusSearch() {
    // this.$refs.search is the <input> element
    this.$refs.search.focus();
  }
}
```

**When refs are available:**

A ref is registered during the element's mount phase and removed during its
unmount phase, so it is already populated by the time a `@mounted` hook runs.
After changing data, wait for `$nextTick` before reading refs for elements that
were just rendered (e.g. by `v-if` / `v-for`).

```javascript
methods: {
  async showAndFocus() {
    this.editing = true;            // reveals <input v-if="editing" ref="field">
    this.$nextTick(() => this.$refs.field.focus());
  }
}
```

**Refs on components:**

A `ref` on a component resolves to the component's **host custom element**, so
you can call DOM methods on it (focus, scroll, `getBoundingClientRect`,
`dispatchEvent`, etc.).

```html
<my-card ref="card"></my-card>
```

```javascript
this.$refs.card; // the <my-card> element
```

**Refs inside `v-for` (arrays):**

When `ref` is used on (or inside) a `v-for`, the matching elements are collected
into an **array** under that name.

```html
<ul>
  <li v-for="item in items" :key="item.id" ref="rows">{{ item.name }}</li>
</ul>
```

```javascript
this.$refs.rows; // [<li>, <li>, <li>, ...] — one entry per rendered row
```

Entries are stored in registration order. Because reused rows are not
re-registered, the array order is not guaranteed to match DOM order after a
reorder — the same caveat Vue documents.

**Dynamic and function refs (`:ref`):**

Bind `ref` with `:ref` to compute it from an expression. If the expression
evaluates to a **string**, it is used as the ref name; if it evaluates to a
**function**, the function is called with the element on mount and with `null`
on unmount (a function ref). Function refs are convenient for `v-for` or dynamic
scenarios where you want full control over storage.

```html
<!-- Dynamic name -->
<input :ref="fieldName">

<!-- Function ref -->
<li v-for="item in items" :key="item.id" :ref="el => registerRow(item.id, el)">
  {{ item.name }}
</li>
```

`:ref` is evaluated once at mount (it does not reactively re-run when the bound
value changes).

> **Note:** `$refs` is **not reactive**. Registering or clearing a ref never
> triggers a re-render, and `$refs` should not be used to drive reactive
> template output — read it from event handlers and lifecycle hooks instead.
> This matches Vue's behavior.

## Components

ichigo.js components are real [Custom Elements](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements)
backed by the same reactivity system. Define a component with `defineComponent`,
pointing it at a `<template>` for its markup.

```html
<!-- Component markup -->
<template id="my-list">
  <ul v-if="items.length > 0">
    <li v-for="item of items" :key="item.id">{{ item.name }}</li>
  </ul>
  <!-- Fallback content projected from the parent -->
  <slot></slot>
</template>
```

```javascript
import { defineComponent } from '@mintjamsinc/ichigojs';

defineComponent('my-list', {
  template: '#my-list',     // CSS selector for the <template>
  props: ['items'],         // Props received from the parent
  data() {
    // Props are accessible via `this` and can be defaulted/transformed here
    return { items: this.items ?? [] };
  }
});
```

```html
<!-- Usage -->
<my-list :items="searchResults">
  <span slot="empty">No results.</span>
</my-list>
```

> **Ordering:** a component's `<template>` must be in the document, and
> `defineComponent()` must have run, before the application that uses the
> component is mounted. The application expands a component while it compiles
> it — after installing the host context, delivering the prop values and
> compiling the projected slot content in the parent scope — so a component
> compiled without its template is reported as a console warning and left
> empty. It is never retried: an app that renders anyway is an app whose bug
> cannot be found. A hyphenated tag that nothing has registered (a forgotten
> import, a typo) is reported the same way. Components therefore have to live
> inside a mounted application; one placed outside any application is never
> expanded.

**Props:**

- Declared via the `props` array, or as a record with per-prop options:

```javascript
defineComponent('my-badge', {
  template: '#my-badge',
  props: {
    label:   { type: String, default: 'none' },
    count:   { type: Number, default: 0, validator: v => v >= 0 },
    items:   { type: Array,  default: () => [] },  // Object/Array: use a factory
    target:  { required: true },                   // any type, but must be provided
  },
});
```

- Each declared prop becomes a property on the custom element, so the parent
  can bind to it with `v-bind` / `:` (e.g. `:items="searchResults"`).
- `type`, `required` and `validator` are development aids: violations log a
  console warning, but the value is always delivered as-is (same philosophy as
  `emits`).
- `default` is applied when the prop is `undefined` at mount time, or when the
  parent later assigns `undefined`. `null` passes through as an explicit
  "no value". A function default is called as a factory unless `type` includes
  `Function`.
- A component with declared props always mounts: values bound by the parent are
  delivered first, and a component used without any binding mounts with its
  declared defaults.
- Plain HTML attributes work as a fallback for props that receive no property
  value (e.g. `<my-badge label="hi" count="3">`; kebab-case matches camelCase
  prop names). Attribute values are strings, except that a declared `Boolean`
  type turns attribute presence into `true` and a declared `Number` type parses
  numeric strings.
- Props are bound in the component like its data: the template, methods and
  watchers see them, and a new value from the parent updates the view. The value
  is the one the parent gave: a reactive proxy stays that proxy, and anything
  else is not made reactive (see
  [Marking Objects as Non-Reactive](#marking-objects-as-non-reactive)). Values
  returned from `data()` take precedence, allowing you to default or transform
  a prop (e.g. `this.items ?? []`); such a value is data, and reactive.

> ⚠️ **Object props are shared references** (same as Vue): when the parent
> passes an object or array of its reactive data, the component receives the
> parent's reactive proxy itself. Mutating a nested property from inside the component
> (e.g. `this.user.name = '...'`) also updates the parent's state. Reassigning
> the prop itself (`this.user = {...}`) stays local to the component and does
> not affect the parent. Treat props as read-only and notify the parent with
> `$emit` when a change is intended.

**Slots:**

Use the native `<slot>` element in the component template to project content
from the parent. ichigo.js components use Light DOM.

- Slot content is compiled in the **parent scope** and stays the parent's:
  its bindings, event handlers and the props of components inside it keep
  working wherever the component places it.
- The content is **moved** to the `<slot>`, never copied, so a `<slot>` may sit
  behind a `v-if` / `v-for` in the component template (e.g. a dialog body shown
  only while open). Hiding the outlet takes the content out of view; showing it
  again brings back the same nodes.
- Nodes can be in one place only: when the same slot is rendered more than
  once (a `<slot>` inside a `v-for`), the content goes to the outlet rendered
  last, and if that outlet goes away it moves to the last one remaining. For
  content per row, use a scoped slot (below), which renders once per outlet.
- A `<slot>` that receives no content renders its own children as fallback, in
  the component scope.

### Scoped slots

A scoped slot lets the parent supply a template for content that the component
renders with its own data — e.g. the rows of a list or tree. The component
passes slot props by binding values on the `<slot>` outlet; the parent declares
a `<template v-slot:name="scopeVar">` and receives those values under the
scope variable:

```html
<!-- Component template: bind slot props on the outlet -->
<template id="my-tree">
  <ul>
    <li v-for="(node, i) of items">
      <slot name="item" :node="node" :index="i">
        <span>{{ node.label }}</span>   <!-- fallback content -->
      </slot>
    </li>
  </ul>
</template>

<!-- Usage: slot content sees the PARENT scope plus the scope variable -->
<my-tree :items="nodes">
  <template v-slot:item="row">
    <b>{{ row.node.label }}</b> <i>#{{ row.index }}</i>
    <my-badge v-if="row.node.count > 0" :value="row.node.count" @picked="onPicked"></my-badge>
  </template>
</my-tree>
```

- Slot content is compiled in the **parent scope** (where it was authored),
  extended with the slot props under the scope variable — Vue semantics. A
  scope variable shadows a parent binding of the same name.
- `#item="row"` is a shorthand for `v-slot:item="row"`. `v-slot="row"`
  (no name) targets the default `<slot>`.
- The scope variable must be a **single identifier** — destructuring
  (`v-slot:item="{ node }"`) is not supported.
- The scoped template replaces the outlet's fallback content; without a
  matching `v-slot` template, the fallback renders in the component scope as
  before. Static slot content (`slot="name"` attribute) coexists with scoped
  templates.
- Slot content may freely use directives and other components. Parent-side
  data changes and component-side slot-prop changes both propagate.

### v-model on components

A component can support `v-model` by accepting a `modelValue` prop and
emitting an `update:modelValue` event with the new value as the payload
(Vue 3 convention):

```html
<template id="my-input">
  <label>
    {{ label }}
    <input :value="modelValue"
           @input="$emit('update:modelValue', $event.target.value)">
  </label>
</template>
```

```javascript
defineComponent('my-input', {
  template: '#my-input',
  props: {
    modelValue: { default: '' },
    label: { default: '' },
  },
});
```

```html
<my-input v-model="name" :label="'Name'"></my-input>
```

- `v-model:arg` targets a different prop/event pair — `v-model:size="w"` binds
  prop `size` and listens for `update:size`. Multiple `v-model:arg` bindings on
  one component are allowed. HTML attribute names are lowercased by the
  browser, so address a camelCase prop with kebab-case
  (`v-model:user-name` → prop `userName`, event `update:userName`).
- The `.trim` and `.number` modifiers apply to the emitted payload. `.lazy` has
  no effect on components (the component decides when to emit) and logs a
  development warning.
- `update:*` events are always allowed regardless of the `emits` declaration.
- Emit `update:*` events with the default `$emit` target (the component's root
  element). The listener attached by `v-model` only accepts events emitted by
  the component itself, so an `update:modelValue` from a nested component
  bubbling through does not corrupt the outer binding.
- The convention works for any custom element that follows it, not only
  ichigo.js components.

### Events (`$emit`)

Components (and applications) can dispatch custom events with `$emit`, which is
available in both templates and methods. By default the event bubbles from the
component's root element, so a parent can listen for it with `v-on` / `@` on the
component tag.

```javascript
defineComponent('my-button', {
  template: '#my-button',
  // Optional: declare the events this component emits.
  // Emitting an undeclared event logs a development warning (validation only;
  // it never blocks dispatch). Omit `emits` to allow any event name.
  emits: ['selected'],
  methods: {
    onClick() {
      // $emit(name, detail?, options?)
      this.$emit('selected', { id: 42 });
    }
  }
});
```

```html
<!-- Parent listens for the custom event; payload is in event.detail -->
<my-button @selected="onSelected"></my-button>
```

**`$emit(name, detail?, options?)`:**

- `name` - The event name (listened to as `@name` on the parent)
- `detail` - The payload exposed as `event.detail`
- `options` - Dispatch options (`VEmitOptions`):
  - `bubbles` - Whether the event bubbles (default: `true`)
  - `cancelable` - Whether `preventDefault()` has an effect (default: `true`); `$emit` returns `false` when a listener calls `preventDefault()`
  - `composed` - Whether the event crosses shadow DOM boundaries (default: `false`)
  - `target` - The dispatch target (default: the application root element). Set to `document` / `window` for a global event bus.

### Legacy component directive (`v-component`)

> ⚠️ **Deprecated.** The `v-component` directive and the `VComponentRegistry`
> are deprecated and will be removed in a future release. Use
> [`defineComponent`](#components) (Custom Elements) for new code.

For reference, the legacy mechanism renders a component registered in the
application's `VComponentRegistry` by id, passing props through `:options`:

```html
<div v-component="my-component" :options="{ message: 'Hello' }"></div>
```

## Performance

ichigo.js uses several optimization techniques:

- **Microtask batching**: Multiple synchronous changes result in a single DOM update
- **Efficient change tracking**: Only changed properties trigger re-evaluation
- **Lazy computed caching**: Computed properties are pull-based — they re-evaluate only when a dependency changes and the value is actually read, at most once per update cycle

Benchmark (1000 item list update): **~6.8ms** ⚡

## Browser Support

- Modern browsers with ES2020+ support
- Requires `Proxy`, `queueMicrotask`, and other modern JavaScript features

## TypeScript Support

ichigo.js is written in TypeScript and provides full type definitions:

```typescript
import { VDOM } from '@mintjamsinc/ichigojs';

interface AppData {
  count: number;
  message: string;
}

VDOM.createApp<AppData>({
  data() {
    return {
      count: 0,
      message: 'Hello'
    };
  }
}).mount('#app');
```

## Examples

See the [docs](https://www.mintjams.jp/ichigojs/) for live examples:

- **Basic Usage** - Getting started with ichigo.js
- **Todo List** - Complete task management application
- **Component System** - Reusable components with props and events
- **Advanced Features**:
  - **Lifecycle Hooks** - CSS animations and Chart.js integration
  - **Anime.js Integration** - Particle animations and morphing shapes
  - **Chart.js Integration** - Dynamic charts with automatic updates

## API Reference

### VDOM.createApp(options)

Creates a new application instance.

**Options:**

- `data()`: Function that returns the initial data object. Called with a `$ctx` (`{ $markRaw }`) as `this`.
- `computed`: Object containing computed property definitions. Each value is either a getter function (read-only) or a `{ get, set }` object (writable).
- `methods`: Object containing method definitions
- `watch`: Object mapping property paths to watcher definitions (a callback, or `{ handler, deep, immediate }`)
- `emits`: Optional array of event names the app/component is expected to emit via `$emit`. Emitting an undeclared event logs a development warning (validation only).
- `logLevel`: Logging level (`'debug'` | `'info'` | `'warn'` | `'error'`)
- `onMounted($ctx)` / `onUnmount($ctx)` / `onUnmounted($ctx)`: Lifecycle hooks of the whole application (see [Application and component hooks](#lifecycle-hooks))

**Returns:** Application instance with `mount(selector)` method.
`mount()` returns the application instance itself, so
`const app = VDOM.createApp({...}).mount('#app')` keeps a handle for later use
(e.g. `app.unmount()`).

**Instance helpers** (available in `data()`, methods, expressions, and lifecycle hooks as appropriate):

- `$markRaw(obj)`: Marks an object as non-reactive (see [Marking Objects as Non-Reactive](#marking-objects-as-non-reactive))
- `$nextTick(callback)`: Runs a callback after the next DOM update
- `$emit(name, detail?, options?)`: Dispatches a custom event (see [Events](#events-emit))
- `$refs`: Object of template references registered via the `ref` attribute (see [Template refs](#template-refs-refs)). Non-reactive.
- `$ctx`: Lifecycle/handler context with `element`, `vnode`, and `userData`

### defineComponent(tagName, options)

Defines and registers a custom element backed by ichigo.js reactivity. See [Components](#components).

**Options** (extends the `createApp` options above):

- `template`: CSS selector for the `<template>` element that defines the component's markup (required)
- `props`: Props received from the parent — either an array of names, or a record
  of per-prop options (`type` / `default` / `required` / `validator`).
  See [Components — Props](#components).

**Returns:** `void` (the custom element is registered via `customElements.define`)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - Copyright (c) 2025 MintJams Inc.

## Credits

Inspired by [Vue.js](https://vuejs.org/) - A progressive JavaScript framework.

## Trademarks

All trademarks are the property of their respective owners.

---

Built with ❤️ by [MintJams Inc.](https://www.mintjams.jp/)
