(function() {
  "use strict";
  const DEV = false;
  var is_array = Array.isArray;
  var index_of = Array.prototype.indexOf;
  var includes = Array.prototype.includes;
  var array_from = Array.from;
  var define_property = Object.defineProperty;
  var get_descriptor = Object.getOwnPropertyDescriptor;
  var get_descriptors = Object.getOwnPropertyDescriptors;
  var object_prototype = Object.prototype;
  var array_prototype = Array.prototype;
  var get_prototype_of = Object.getPrototypeOf;
  var is_extensible = Object.isExtensible;
  function is_function(thing) {
    return typeof thing === "function";
  }
  const noop = () => {
  };
  function run(fn) {
    return fn();
  }
  function run_all(arr) {
    for (var i = 0; i < arr.length; i++) {
      arr[i]();
    }
  }
  function deferred() {
    var resolve2;
    var reject;
    var promise = new Promise((res, rej) => {
      resolve2 = res;
      reject = rej;
    });
    return { promise, resolve: resolve2, reject };
  }
  function to_array(value, n) {
    if (Array.isArray(value)) {
      return value;
    }
    if (!(Symbol.iterator in value)) {
      return Array.from(value);
    }
    const array = [];
    for (const element of value) {
      array.push(element);
      if (array.length === n) break;
    }
    return array;
  }
  const DERIVED = 1 << 1;
  const EFFECT = 1 << 2;
  const RENDER_EFFECT = 1 << 3;
  const MANAGED_EFFECT = 1 << 24;
  const BLOCK_EFFECT = 1 << 4;
  const BRANCH_EFFECT = 1 << 5;
  const ROOT_EFFECT = 1 << 6;
  const BOUNDARY_EFFECT = 1 << 7;
  const CONNECTED = 1 << 9;
  const CLEAN = 1 << 10;
  const DIRTY = 1 << 11;
  const MAYBE_DIRTY = 1 << 12;
  const INERT = 1 << 13;
  const DESTROYED = 1 << 14;
  const REACTION_RAN = 1 << 15;
  const DESTROYING = 1 << 25;
  const EFFECT_TRANSPARENT = 1 << 16;
  const EAGER_EFFECT = 1 << 17;
  const HEAD_EFFECT = 1 << 18;
  const EFFECT_PRESERVED = 1 << 19;
  const USER_EFFECT = 1 << 20;
  const EFFECT_OFFSCREEN = 1 << 25;
  const WAS_MARKED = 1 << 16;
  const REACTION_IS_UPDATING = 1 << 21;
  const ASYNC = 1 << 22;
  const ERROR_VALUE = 1 << 23;
  const STATE_SYMBOL = Symbol("$state");
  const LOADING_ATTR_SYMBOL = Symbol("");
  const ATTRIBUTES_CACHE = Symbol("attributes");
  const CLASS_CACHE = Symbol("class");
  const STYLE_CACHE = Symbol("style");
  const TEXT_CACHE = Symbol("text");
  const FORM_RESET_HANDLER = Symbol("form reset");
  const STALE_REACTION = new class StaleReactionError extends Error {
    name = "StaleReactionError";
    message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
  }();
  const IS_XHTML = (
    // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
    !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
  );
  function lifecycle_outside_component(name) {
    {
      throw new Error(`https://svelte.dev/e/lifecycle_outside_component`);
    }
  }
  function async_derived_orphan() {
    {
      throw new Error(`https://svelte.dev/e/async_derived_orphan`);
    }
  }
  function each_key_duplicate(a, b, value) {
    {
      throw new Error(`https://svelte.dev/e/each_key_duplicate`);
    }
  }
  function effect_in_teardown(rune) {
    {
      throw new Error(`https://svelte.dev/e/effect_in_teardown`);
    }
  }
  function effect_in_unowned_derived() {
    {
      throw new Error(`https://svelte.dev/e/effect_in_unowned_derived`);
    }
  }
  function effect_orphan(rune) {
    {
      throw new Error(`https://svelte.dev/e/effect_orphan`);
    }
  }
  function effect_update_depth_exceeded() {
    {
      throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
    }
  }
  function state_descriptors_fixed() {
    {
      throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
    }
  }
  function state_prototype_fixed() {
    {
      throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
    }
  }
  function state_unsafe_mutation() {
    {
      throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
    }
  }
  function svelte_boundary_reset_onerror() {
    {
      throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
    }
  }
  const EACH_ITEM_REACTIVE = 1;
  const EACH_INDEX_REACTIVE = 1 << 1;
  const EACH_IS_CONTROLLED = 1 << 2;
  const EACH_IS_ANIMATED = 1 << 3;
  const EACH_ITEM_IMMUTABLE = 1 << 4;
  const TRANSITION_GLOBAL = 1 << 2;
  const TEMPLATE_FRAGMENT = 1;
  const TEMPLATE_USE_IMPORT_NODE = 1 << 1;
  const UNINITIALIZED = Symbol("uninitialized");
  const NAMESPACE_HTML = "http://www.w3.org/1999/xhtml";
  const NAMESPACE_SVG = "http://www.w3.org/2000/svg";
  const NAMESPACE_MATHML = "http://www.w3.org/1998/Math/MathML";
  function derived_inert() {
    {
      console.warn(`https://svelte.dev/e/derived_inert`);
    }
  }
  function select_multiple_invalid_value() {
    {
      console.warn(`https://svelte.dev/e/select_multiple_invalid_value`);
    }
  }
  function svelte_boundary_reset_noop() {
    {
      console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
    }
  }
  function equals(value) {
    return value === this.v;
  }
  function safe_not_equal(a, b) {
    return a != a ? b == b : a !== b || a !== null && typeof a === "object" || typeof a === "function";
  }
  function safe_equals(value) {
    return !safe_not_equal(value, this.v);
  }
  let legacy_mode_flag = false;
  let tracing_mode_flag = false;
  function enable_legacy_mode_flag() {
    legacy_mode_flag = true;
  }
  let component_context = null;
  function set_component_context(context) {
    component_context = context;
  }
  function getContext(key) {
    const context_map = get_or_init_context_map();
    const result = (
      /** @type {T} */
      context_map.get(key)
    );
    return result;
  }
  function setContext(key, context) {
    const context_map = get_or_init_context_map();
    context_map.set(key, context);
    return context;
  }
  function push(props, runes = false, fn) {
    component_context = {
      p: component_context,
      i: false,
      c: null,
      e: null,
      s: props,
      x: null,
      r: (
        /** @type {Effect} */
        active_effect
      ),
      l: legacy_mode_flag && !runes ? { s: null, u: null, $: [] } : null
    };
  }
  function pop(component) {
    var context = (
      /** @type {ComponentContext} */
      component_context
    );
    var effects = context.e;
    if (effects !== null) {
      context.e = null;
      for (var fn of effects) {
        create_user_effect(fn);
      }
    }
    context.i = true;
    component_context = context.p;
    return (
      /** @type {T} */
      {}
    );
  }
  function is_runes() {
    return !legacy_mode_flag || component_context !== null && component_context.l === null;
  }
  function get_or_init_context_map(name) {
    if (component_context === null) {
      lifecycle_outside_component();
    }
    return component_context.c ??= new Map(get_parent_context(component_context) || void 0);
  }
  function get_parent_context(component_context2) {
    let parent = component_context2.p;
    while (parent !== null) {
      const context_map = parent.c;
      if (context_map !== null) {
        return context_map;
      }
      parent = parent.p;
    }
    return null;
  }
  let micro_tasks = [];
  function run_micro_tasks() {
    var tasks = micro_tasks;
    micro_tasks = [];
    run_all(tasks);
  }
  function queue_micro_task(fn) {
    if (micro_tasks.length === 0 && !is_flushing_sync) {
      var tasks = micro_tasks;
      queueMicrotask(() => {
        if (tasks === micro_tasks) run_micro_tasks();
      });
    }
    micro_tasks.push(fn);
  }
  function flush_tasks() {
    while (micro_tasks.length > 0) {
      run_micro_tasks();
    }
  }
  function handle_error(error) {
    var effect2 = active_effect;
    if (effect2 === null) {
      active_reaction.f |= ERROR_VALUE;
      return error;
    }
    if ((effect2.f & REACTION_RAN) === 0 && (effect2.f & EFFECT) === 0) {
      throw error;
    }
    invoke_error_boundary(error, effect2);
  }
  function invoke_error_boundary(error, effect2) {
    while (effect2 !== null) {
      if ((effect2.f & BOUNDARY_EFFECT) !== 0) {
        if ((effect2.f & REACTION_RAN) === 0) {
          throw error;
        }
        try {
          effect2.b.error(error);
          return;
        } catch (e) {
          error = e;
        }
      }
      effect2 = effect2.parent;
    }
    throw error;
  }
  const STATUS_MASK = -7169;
  function set_signal_status(signal, status) {
    signal.f = signal.f & STATUS_MASK | status;
  }
  function update_derived_status(derived2) {
    if ((derived2.f & CONNECTED) !== 0 || derived2.deps === null) {
      set_signal_status(derived2, CLEAN);
    } else {
      set_signal_status(derived2, MAYBE_DIRTY);
    }
  }
  function clear_marked(deps) {
    if (deps === null) return;
    for (const dep of deps) {
      if ((dep.f & DERIVED) === 0 || (dep.f & WAS_MARKED) === 0) {
        continue;
      }
      dep.f ^= WAS_MARKED;
      clear_marked(
        /** @type {Derived} */
        dep.deps
      );
    }
  }
  function defer_effect(effect2, dirty_effects, maybe_dirty_effects) {
    if ((effect2.f & DIRTY) !== 0) {
      dirty_effects.add(effect2);
    } else if ((effect2.f & MAYBE_DIRTY) !== 0) {
      maybe_dirty_effects.add(effect2);
    }
    clear_marked(effect2.deps);
    set_signal_status(effect2, CLEAN);
  }
  function createSubscriber(start) {
    let subscribers = 0;
    let version = source(0);
    let stop;
    return () => {
      if (effect_tracking()) {
        get(version);
        render_effect(() => {
          if (subscribers === 0) {
            stop = untrack(() => start(() => increment(version)));
          }
          subscribers += 1;
          return () => {
            queue_micro_task(() => {
              subscribers -= 1;
              if (subscribers === 0) {
                stop?.();
                stop = void 0;
                increment(version);
              }
            });
          };
        });
      }
    };
  }
  var flags = EFFECT_TRANSPARENT | EFFECT_PRESERVED;
  function boundary(node, props, children, transform_error) {
    new Boundary(node, props, children, transform_error);
  }
  class Boundary {
    /** @type {Boundary | null} */
    parent;
    is_pending = false;
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    transform_error;
    /** @type {TemplateNode} */
    #anchor;
    /** @type {TemplateNode | null} */
    #hydrate_open = null;
    /** @type {BoundaryProps} */
    #props;
    /** @type {((anchor: Node) => void)} */
    #children;
    /** @type {Effect} */
    #effect;
    /** @type {Effect | null} */
    #main_effect = null;
    /** @type {Effect | null} */
    #pending_effect = null;
    /** @type {Effect | null} */
    #failed_effect = null;
    /** @type {DocumentFragment | null} */
    #offscreen_fragment = null;
    #local_pending_count = 0;
    #pending_count = 0;
    #pending_count_update_queued = false;
    /** @type {Set<Effect>} */
    #dirty_effects = /* @__PURE__ */ new Set();
    /** @type {Set<Effect>} */
    #maybe_dirty_effects = /* @__PURE__ */ new Set();
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    #effect_pending = null;
    #effect_pending_subscriber = createSubscriber(() => {
      this.#effect_pending = source(this.#local_pending_count);
      return () => {
        this.#effect_pending = null;
      };
    });
    /**
     * @param {TemplateNode} node
     * @param {BoundaryProps} props
     * @param {((anchor: Node) => void)} children
     * @param {((error: unknown) => unknown) | undefined} [transform_error]
     */
    constructor(node, props, children, transform_error) {
      this.#anchor = node;
      this.#props = props;
      this.#children = (anchor) => {
        var effect2 = (
          /** @type {Effect} */
          active_effect
        );
        effect2.b = this;
        effect2.f |= BOUNDARY_EFFECT;
        children(anchor);
      };
      this.parent = /** @type {Effect} */
      active_effect.b;
      this.transform_error = transform_error ?? this.parent?.transform_error ?? ((e) => e);
      this.#effect = block(() => {
        {
          this.#render();
        }
      }, flags);
    }
    #hydrate_resolved_content() {
      try {
        this.#main_effect = branch(() => this.#children(this.#anchor));
      } catch (error) {
        this.error(error);
      }
    }
    /**
     * @param {unknown} error The deserialized error from the server's hydration comment
     */
    #hydrate_failed_content(error) {
      const failed = this.#props.failed;
      if (!failed) return;
      this.#failed_effect = branch(() => {
        failed(
          this.#anchor,
          () => error,
          () => () => {
          }
        );
      });
    }
    #hydrate_pending_content() {
      const pending = this.#props.pending;
      if (!pending) return;
      this.is_pending = true;
      this.#pending_effect = branch(() => pending(this.#anchor));
      queue_micro_task(() => {
        var fragment = this.#offscreen_fragment = document.createDocumentFragment();
        var anchor = create_text();
        fragment.append(anchor);
        this.#main_effect = this.#run(() => {
          return branch(() => this.#children(anchor));
        });
        if (this.#pending_count === 0) {
          this.#anchor.before(fragment);
          this.#offscreen_fragment = null;
          pause_effect(
            /** @type {Effect} */
            this.#pending_effect,
            () => {
              this.#pending_effect = null;
            }
          );
          this.#resolve(
            /** @type {Batch} */
            current_batch
          );
        }
      });
    }
    #render() {
      try {
        this.is_pending = this.has_pending_snippet();
        this.#pending_count = 0;
        this.#local_pending_count = 0;
        this.#main_effect = branch(() => {
          this.#children(this.#anchor);
        });
        if (this.#pending_count > 0) {
          var fragment = this.#offscreen_fragment = document.createDocumentFragment();
          move_effect(this.#main_effect, fragment);
          const pending = (
            /** @type {(anchor: Node) => void} */
            this.#props.pending
          );
          this.#pending_effect = branch(() => pending(this.#anchor));
        } else {
          this.#resolve(
            /** @type {Batch} */
            current_batch
          );
        }
      } catch (error) {
        this.error(error);
      }
    }
    /**
     * @param {Batch} batch
     */
    #resolve(batch) {
      this.is_pending = false;
      batch.transfer_effects(this.#dirty_effects, this.#maybe_dirty_effects);
    }
    /**
     * Defer an effect inside a pending boundary until the boundary resolves
     * @param {Effect} effect
     */
    defer_effect(effect2) {
      defer_effect(effect2, this.#dirty_effects, this.#maybe_dirty_effects);
    }
    /**
     * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
     * @returns {boolean}
     */
    is_rendered() {
      return !this.is_pending && (!this.parent || this.parent.is_rendered());
    }
    has_pending_snippet() {
      return !!this.#props.pending;
    }
    /**
     * @template T
     * @param {() => T} fn
     */
    #run(fn) {
      var previous_effect = active_effect;
      var previous_reaction = active_reaction;
      var previous_ctx = component_context;
      set_active_effect(this.#effect);
      set_active_reaction(this.#effect);
      set_component_context(this.#effect.ctx);
      try {
        Batch.ensure();
        return fn();
      } catch (e) {
        handle_error(e);
        return null;
      } finally {
        set_active_effect(previous_effect);
        set_active_reaction(previous_reaction);
        set_component_context(previous_ctx);
      }
    }
    /**
     * Updates the pending count associated with the currently visible pending snippet,
     * if any, such that we can replace the snippet with content once work is done
     * @param {1 | -1} d
     * @param {Batch} batch
     */
    #update_pending_count(d, batch) {
      if (!this.has_pending_snippet()) {
        if (this.parent) {
          this.parent.#update_pending_count(d, batch);
        }
        return;
      }
      this.#pending_count += d;
      if (this.#pending_count === 0) {
        this.#resolve(batch);
        if (this.#pending_effect) {
          pause_effect(this.#pending_effect, () => {
            this.#pending_effect = null;
          });
        }
        if (this.#offscreen_fragment) {
          this.#anchor.before(this.#offscreen_fragment);
          this.#offscreen_fragment = null;
        }
      }
    }
    /**
     * Update the source that powers `$effect.pending()` inside this boundary,
     * and controls when the current `pending` snippet (if any) is removed.
     * Do not call from inside the class
     * @param {1 | -1} d
     * @param {Batch} batch
     */
    update_pending_count(d, batch) {
      this.#update_pending_count(d, batch);
      this.#local_pending_count += d;
      if (!this.#effect_pending || this.#pending_count_update_queued) return;
      this.#pending_count_update_queued = true;
      queue_micro_task(() => {
        this.#pending_count_update_queued = false;
        if (this.#effect_pending) {
          internal_set(this.#effect_pending, this.#local_pending_count);
        }
      });
    }
    get_effect_pending() {
      this.#effect_pending_subscriber();
      return get(
        /** @type {Source<number>} */
        this.#effect_pending
      );
    }
    /** @param {unknown} error */
    error(error) {
      if (!this.#props.onerror && !this.#props.failed) {
        throw error;
      }
      if (current_batch?.is_fork) {
        if (this.#main_effect) current_batch.skip_effect(this.#main_effect);
        if (this.#pending_effect) current_batch.skip_effect(this.#pending_effect);
        if (this.#failed_effect) current_batch.skip_effect(this.#failed_effect);
        current_batch.oncommit(() => {
          this.#handle_error(error);
        });
      } else {
        this.#handle_error(error);
      }
    }
    /**
     * @param {unknown} error
     */
    #handle_error(error) {
      if (this.#main_effect) {
        destroy_effect(this.#main_effect);
        this.#main_effect = null;
      }
      if (this.#pending_effect) {
        destroy_effect(this.#pending_effect);
        this.#pending_effect = null;
      }
      if (this.#failed_effect) {
        destroy_effect(this.#failed_effect);
        this.#failed_effect = null;
      }
      var onerror = this.#props.onerror;
      let failed = this.#props.failed;
      var did_reset = false;
      var calling_on_error = false;
      const reset = () => {
        if (did_reset) {
          svelte_boundary_reset_noop();
          return;
        }
        did_reset = true;
        if (calling_on_error) {
          svelte_boundary_reset_onerror();
        }
        if (this.#failed_effect !== null) {
          pause_effect(this.#failed_effect, () => {
            this.#failed_effect = null;
          });
        }
        this.#run(() => {
          this.#render();
        });
      };
      const handle_error_result = (transformed_error) => {
        try {
          calling_on_error = true;
          onerror?.(transformed_error, reset);
          calling_on_error = false;
        } catch (error2) {
          invoke_error_boundary(error2, this.#effect && this.#effect.parent);
        }
        if (failed) {
          this.#failed_effect = this.#run(() => {
            try {
              return branch(() => {
                var effect2 = (
                  /** @type {Effect} */
                  active_effect
                );
                effect2.b = this;
                effect2.f |= BOUNDARY_EFFECT;
                failed(
                  this.#anchor,
                  () => transformed_error,
                  () => reset
                );
              });
            } catch (error2) {
              invoke_error_boundary(
                error2,
                /** @type {Effect} */
                this.#effect.parent
              );
              return null;
            }
          });
        }
      };
      queue_micro_task(() => {
        var result;
        try {
          result = this.transform_error(error);
        } catch (e) {
          invoke_error_boundary(e, this.#effect && this.#effect.parent);
          return;
        }
        if (result !== null && typeof result === "object" && typeof /** @type {any} */
        result.then === "function") {
          result.then(
            handle_error_result,
            /** @param {unknown} e */
            (e) => invoke_error_boundary(e, this.#effect && this.#effect.parent)
          );
        } else {
          handle_error_result(result);
        }
      });
    }
  }
  function flatten(blockers, sync, async, fn) {
    const d = is_runes() ? derived : derived_safe_equal;
    var pending = blockers.filter((b) => !b.settled);
    var deriveds = sync.map(d);
    if (async.length === 0 && pending.length === 0) {
      fn(deriveds);
      return;
    }
    var parent = (
      /** @type {Effect} */
      active_effect
    );
    var restore = capture();
    var blocker_promise = pending.length === 1 ? pending[0].promise : pending.length > 1 ? Promise.all(pending.map((b) => b.promise)) : null;
    function finish(async2) {
      if ((parent.f & DESTROYED) !== 0) {
        return;
      }
      restore();
      try {
        fn([...deriveds, ...async2]);
      } catch (error) {
        invoke_error_boundary(error, parent);
      }
      unset_context();
    }
    var decrement_pending = increment_pending();
    if (async.length === 0) {
      blocker_promise.then(() => finish([])).finally(decrement_pending);
      return;
    }
    function run2() {
      Promise.all(async.map((expression) => /* @__PURE__ */ async_derived(expression))).then(finish).catch((error) => invoke_error_boundary(error, parent)).finally(decrement_pending);
    }
    if (blocker_promise) {
      blocker_promise.then(() => {
        restore();
        run2();
        unset_context();
      });
    } else {
      run2();
    }
  }
  function capture() {
    var previous_effect = (
      /** @type {Effect} */
      active_effect
    );
    var previous_reaction = active_reaction;
    var previous_component_context = component_context;
    var previous_batch2 = (
      /** @type {Batch} */
      current_batch
    );
    return function restore(activate_batch = true) {
      set_active_effect(previous_effect);
      set_active_reaction(previous_reaction);
      set_component_context(previous_component_context);
      if (activate_batch && (previous_effect.f & DESTROYED) === 0) {
        previous_batch2?.activate();
        previous_batch2?.apply();
      }
    };
  }
  function unset_context(deactivate_batch = true) {
    set_active_effect(null);
    set_active_reaction(null);
    set_component_context(null);
    if (deactivate_batch) current_batch?.deactivate();
  }
  function increment_pending() {
    var effect2 = (
      /** @type {Effect} */
      active_effect
    );
    var boundary2 = effect2.b;
    var batch = (
      /** @type {Batch} */
      current_batch
    );
    var blocking = !!boundary2?.is_rendered();
    boundary2?.update_pending_count(1, batch);
    batch.increment(blocking, effect2);
    return () => {
      boundary2?.update_pending_count(-1, batch);
      batch.decrement(blocking, effect2);
    };
  }
  // @__NO_SIDE_EFFECTS__
  function derived(fn) {
    var flags2 = DERIVED | DIRTY;
    if (active_effect !== null) {
      active_effect.f |= EFFECT_PRESERVED;
    }
    const signal = {
      ctx: component_context,
      deps: null,
      effects: null,
      equals,
      f: flags2,
      fn,
      reactions: null,
      rv: 0,
      v: (
        /** @type {V} */
        UNINITIALIZED
      ),
      wv: 0,
      parent: active_effect,
      ac: null
    };
    return signal;
  }
  const OBSOLETE = Symbol("obsolete");
  // @__NO_SIDE_EFFECTS__
  function async_derived(fn, label, location) {
    let parent = (
      /** @type {Effect | null} */
      active_effect
    );
    if (parent === null) {
      async_derived_orphan();
    }
    var promise = (
      /** @type {Promise<V>} */
      /** @type {unknown} */
      void 0
    );
    var signal = source(
      /** @type {V} */
      UNINITIALIZED
    );
    var should_suspend = !active_reaction;
    var deferreds = /* @__PURE__ */ new Set();
    async_effect(() => {
      var effect2 = (
        /** @type {Effect} */
        active_effect
      );
      var d = deferred();
      promise = d.promise;
      try {
        Promise.resolve(fn()).then(d.resolve, (e) => {
          if (e !== STALE_REACTION) d.reject(e);
        }).finally(unset_context);
      } catch (error) {
        d.reject(error);
        unset_context();
      }
      var batch = (
        /** @type {Batch} */
        current_batch
      );
      if (should_suspend) {
        if ((effect2.f & REACTION_RAN) !== 0) {
          var decrement_pending = increment_pending();
        }
        if (
          // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
          parent.b?.is_rendered()
        ) {
          batch.async_deriveds.get(effect2)?.reject(OBSOLETE);
        } else {
          for (const d2 of deferreds.values()) {
            d2.reject(OBSOLETE);
          }
        }
        deferreds.add(d);
        batch.async_deriveds.set(effect2, d);
      }
      const handler = (value, error = void 0) => {
        decrement_pending?.();
        deferreds.delete(d);
        if (error === OBSOLETE) return;
        batch.activate();
        if (error) {
          signal.f |= ERROR_VALUE;
          internal_set(signal, error);
        } else {
          if ((signal.f & ERROR_VALUE) !== 0) {
            signal.f ^= ERROR_VALUE;
          }
          internal_set(signal, value);
        }
        batch.deactivate();
      };
      d.promise.then(handler, (e) => handler(null, e || "unknown"));
    });
    teardown(() => {
      for (const d of deferreds) {
        d.reject(OBSOLETE);
      }
    });
    return new Promise((fulfil) => {
      function next(p) {
        function go() {
          if (p === promise) {
            fulfil(signal);
          } else {
            next(promise);
          }
        }
        p.then(go, go);
      }
      next(promise);
    });
  }
  // @__NO_SIDE_EFFECTS__
  function user_derived(fn) {
    const d = /* @__PURE__ */ derived(fn);
    push_reaction_value(d);
    return d;
  }
  // @__NO_SIDE_EFFECTS__
  function derived_safe_equal(fn) {
    const signal = /* @__PURE__ */ derived(fn);
    signal.equals = safe_equals;
    return signal;
  }
  function destroy_derived_effects(derived2) {
    var effects = derived2.effects;
    if (effects !== null) {
      derived2.effects = null;
      for (var i = 0; i < effects.length; i += 1) {
        destroy_effect(
          /** @type {Effect} */
          effects[i]
        );
      }
    }
  }
  function execute_derived(derived2) {
    var value;
    var prev_active_effect = active_effect;
    var parent = derived2.parent;
    if (!is_destroying_effect && parent !== null && derived2.v !== UNINITIALIZED && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
    (parent.f & (DESTROYED | INERT)) !== 0) {
      derived_inert();
      return derived2.v;
    }
    set_active_effect(parent);
    {
      try {
        derived2.f &= ~WAS_MARKED;
        destroy_derived_effects(derived2);
        value = update_reaction(derived2);
      } finally {
        set_active_effect(prev_active_effect);
      }
    }
    return value;
  }
  function update_derived(derived2) {
    var value = execute_derived(derived2);
    if (!derived2.equals(value)) {
      derived2.wv = increment_write_version();
      if (!current_batch?.is_fork || derived2.deps === null) {
        if (current_batch !== null) {
          current_batch.capture(derived2, value, true);
          previous_batch?.capture(derived2, value, true);
        } else {
          derived2.v = value;
        }
        if (derived2.deps === null) {
          set_signal_status(derived2, CLEAN);
          return;
        }
      }
    }
    if (is_destroying_effect) {
      return;
    }
    if (batch_values !== null) {
      if (effect_tracking() || current_batch?.is_fork) {
        batch_values.set(derived2, value);
      }
    } else {
      update_derived_status(derived2);
    }
  }
  function freeze_derived_effects(derived2) {
    if (derived2.effects === null) return;
    for (const e of derived2.effects) {
      if (e.teardown || e.ac) {
        e.teardown?.();
        e.ac?.abort(STALE_REACTION);
        if (e.fn !== null) e.teardown = noop;
        e.ac = null;
        remove_reactions(e, 0);
        destroy_effect_children(e);
      }
    }
  }
  function unfreeze_derived_effects(derived2) {
    if (derived2.effects === null) return;
    for (const e of derived2.effects) {
      if (e.teardown && e.fn !== null) {
        update_effect(e);
      }
    }
  }
  let first_batch = null;
  let last_batch = null;
  let current_batch = null;
  let previous_batch = null;
  let batch_values = null;
  let last_scheduled_effect = null;
  let is_flushing_sync = false;
  let is_processing = false;
  let collected_effects = null;
  let legacy_updates = null;
  var flush_count = 0;
  var source_stacks = /* @__PURE__ */ new Set();
  let uid = 1;
  class Batch {
    id = uid++;
    /** True as soon as `#process` was called */
    #started = false;
    linked = true;
    /** @type {Batch | null} */
    #prev = null;
    /** @type {Batch | null} */
    #next = null;
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    async_deriveds = /* @__PURE__ */ new Map();
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    current = /* @__PURE__ */ new Map();
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    previous = /* @__PURE__ */ new Map();
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    #commit_callbacks = /* @__PURE__ */ new Set();
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    #discard_callbacks = /* @__PURE__ */ new Set();
    /**
     * The number of async effects that are currently in flight
     */
    #pending = 0;
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    #blocking_pending = /* @__PURE__ */ new Map();
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    #deferred = null;
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    #roots = [];
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    #new_effects = [];
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    #dirty_effects = /* @__PURE__ */ new Set();
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    #maybe_dirty_effects = /* @__PURE__ */ new Set();
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    #skipped_branches = /* @__PURE__ */ new Map();
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    #unskipped_branches = /* @__PURE__ */ new Set();
    is_fork = false;
    #decrement_queued = false;
    constructor() {
      if (last_batch === null) {
        first_batch = last_batch = this;
      } else {
        last_batch.#next = this;
        this.#prev = last_batch;
      }
      last_batch = this;
    }
    #is_deferred() {
      if (this.is_fork) return true;
      for (const effect2 of this.#blocking_pending.keys()) {
        var e = effect2;
        var skipped = false;
        while (e.parent !== null) {
          if (this.#skipped_branches.has(e)) {
            skipped = true;
            break;
          }
          e = e.parent;
        }
        if (!skipped) {
          return true;
        }
      }
      return false;
    }
    /**
     * Add an effect to the #skipped_branches map and reset its children
     * @param {Effect} effect
     */
    skip_effect(effect2) {
      if (!this.#skipped_branches.has(effect2)) {
        this.#skipped_branches.set(effect2, { d: [], m: [] });
      }
      this.#unskipped_branches.delete(effect2);
    }
    /**
     * Remove an effect from the #skipped_branches map and reschedule
     * any tracked dirty/maybe_dirty child effects
     * @param {Effect} effect
     * @param {(e: Effect) => void} callback
     */
    unskip_effect(effect2, callback = (e) => this.schedule(e)) {
      var tracked = this.#skipped_branches.get(effect2);
      if (tracked) {
        this.#skipped_branches.delete(effect2);
        for (var e of tracked.d) {
          set_signal_status(e, DIRTY);
          callback(e);
        }
        for (e of tracked.m) {
          set_signal_status(e, MAYBE_DIRTY);
          callback(e);
        }
      }
      this.#unskipped_branches.add(effect2);
    }
    #process() {
      this.#started = true;
      if (flush_count++ > 1e3) {
        this.#unlink();
        infinite_loop_guard();
      }
      for (const e of this.#dirty_effects) {
        this.#maybe_dirty_effects.delete(e);
        set_signal_status(e, DIRTY);
        this.schedule(e);
      }
      for (const e of this.#maybe_dirty_effects) {
        set_signal_status(e, MAYBE_DIRTY);
        this.schedule(e);
      }
      const roots = this.#roots;
      this.#roots = [];
      this.apply();
      var effects = collected_effects = [];
      var render_effects = [];
      var updates = legacy_updates = [];
      for (const root2 of roots) {
        try {
          this.#traverse(root2, effects, render_effects);
        } catch (e) {
          reset_all(root2);
          if (!this.#is_deferred()) this.discard();
          throw e;
        }
      }
      current_batch = null;
      if (updates.length > 0) {
        var batch = Batch.ensure();
        for (const e of updates) {
          batch.schedule(e);
        }
      }
      collected_effects = null;
      legacy_updates = null;
      if (this.#is_deferred()) {
        this.#defer_effects(render_effects);
        this.#defer_effects(effects);
        for (const [e, t] of this.#skipped_branches) {
          reset_branch(e, t);
        }
        if (updates.length > 0) {
          /** @type {unknown} */
          current_batch.#process();
        }
        return;
      }
      const earlier_batch = this.#find_earlier_batch();
      if (earlier_batch) {
        this.#defer_effects(render_effects);
        this.#defer_effects(effects);
        earlier_batch.#merge(this);
        return;
      }
      this.#dirty_effects.clear();
      this.#maybe_dirty_effects.clear();
      for (const fn of this.#commit_callbacks) fn(this);
      this.#commit_callbacks.clear();
      previous_batch = this;
      flush_queued_effects(render_effects);
      flush_queued_effects(effects);
      previous_batch = null;
      this.#deferred?.resolve();
      var next_batch = (
        /** @type {Batch | null} */
        /** @type {unknown} */
        current_batch
      );
      if (this.#pending === 0 && (this.#roots.length === 0 || next_batch !== null)) {
        this.#unlink();
      }
      if (this.#roots.length > 0) {
        if (next_batch !== null) {
          const batch2 = next_batch;
          batch2.#roots.push(...this.#roots.filter((r) => !batch2.#roots.includes(r)));
        } else {
          next_batch = this;
        }
      }
      if (next_batch !== null) {
        next_batch.#process();
      }
    }
    /**
     * Traverse the effect tree, executing effects or stashing
     * them for later execution as appropriate
     * @param {Effect} root
     * @param {Effect[]} effects
     * @param {Effect[]} render_effects
     */
    #traverse(root2, effects, render_effects) {
      root2.f ^= CLEAN;
      var effect2 = root2.first;
      while (effect2 !== null) {
        var flags2 = effect2.f;
        var is_branch = (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) !== 0;
        var is_skippable_branch = is_branch && (flags2 & CLEAN) !== 0;
        var skip = is_skippable_branch || (flags2 & INERT) !== 0 || this.#skipped_branches.has(effect2);
        if (!skip && effect2.fn !== null) {
          if (is_branch) {
            effect2.f ^= CLEAN;
          } else if ((flags2 & EFFECT) !== 0) {
            effects.push(effect2);
          } else if (is_dirty(effect2)) {
            if ((flags2 & BLOCK_EFFECT) !== 0) this.#maybe_dirty_effects.add(effect2);
            update_effect(effect2);
          }
          var child2 = effect2.first;
          if (child2 !== null) {
            effect2 = child2;
            continue;
          }
        }
        while (effect2 !== null) {
          var next = effect2.next;
          if (next !== null) {
            effect2 = next;
            break;
          }
          effect2 = effect2.parent;
        }
      }
    }
    #find_earlier_batch() {
      var batch = this.#prev;
      while (batch !== null) {
        if (!batch.is_fork) {
          for (const [value, [, is_derived]] of this.current) {
            if (batch.current.has(value) && !is_derived) {
              return batch;
            }
          }
        }
        batch = batch.#prev;
      }
      return null;
    }
    /**
     * @param {Batch} batch
     */
    #merge(batch) {
      for (const [source2, value] of batch.current) {
        if (!this.previous.has(source2) && batch.previous.has(source2)) {
          this.previous.set(source2, batch.previous.get(source2));
        }
        this.current.set(source2, value);
      }
      for (const [effect2, deferred2] of batch.async_deriveds) {
        const d = this.async_deriveds.get(effect2);
        if (d) deferred2.promise.then(d.resolve).catch(d.reject);
      }
      batch.async_deriveds.clear();
      this.transfer_effects(batch.#dirty_effects, batch.#maybe_dirty_effects);
      const mark = (value) => {
        var reactions = value.reactions;
        if (reactions === null) return;
        for (const reaction of reactions) {
          var flags2 = reaction.f;
          if ((flags2 & DERIVED) !== 0) {
            mark(
              /** @type {Derived} */
              reaction
            );
          } else {
            var effect2 = (
              /** @type {Effect} */
              reaction
            );
            if (flags2 & (ASYNC | BLOCK_EFFECT) && !this.async_deriveds.has(effect2)) {
              this.#maybe_dirty_effects.delete(effect2);
              set_signal_status(effect2, DIRTY);
              this.schedule(effect2);
            }
          }
        }
      };
      for (const source2 of this.current.keys()) {
        mark(source2);
      }
      this.oncommit(() => batch.discard());
      batch.#unlink();
      current_batch = this;
      this.#process();
    }
    /**
     * @param {Effect[]} effects
     */
    #defer_effects(effects) {
      for (var i = 0; i < effects.length; i += 1) {
        defer_effect(effects[i], this.#dirty_effects, this.#maybe_dirty_effects);
      }
    }
    /**
     * Associate a change to a given source with the current
     * batch, noting its previous and current values
     * @param {Value} source
     * @param {any} value
     * @param {boolean} [is_derived]
     */
    capture(source2, value, is_derived = false) {
      if (source2.v !== UNINITIALIZED && !this.previous.has(source2)) {
        this.previous.set(source2, source2.v);
      }
      if ((source2.f & ERROR_VALUE) === 0) {
        this.current.set(source2, [value, is_derived]);
        batch_values?.set(source2, value);
      }
      if (!this.is_fork) {
        source2.v = value;
      }
    }
    activate() {
      current_batch = this;
    }
    deactivate() {
      current_batch = null;
      batch_values = null;
    }
    flush() {
      try {
        if (DEV) ;
        is_processing = true;
        current_batch = this;
        this.#process();
      } finally {
        flush_count = 0;
        last_scheduled_effect = null;
        collected_effects = null;
        legacy_updates = null;
        is_processing = false;
        current_batch = null;
        batch_values = null;
        old_values.clear();
      }
    }
    discard() {
      for (const fn of this.#discard_callbacks) fn(this);
      this.#discard_callbacks.clear();
      for (const deferred2 of this.async_deriveds.values()) {
        deferred2.reject(OBSOLETE);
      }
      this.#unlink();
      this.#deferred?.resolve();
    }
    /**
     * @param {Effect} effect
     */
    register_created_effect(effect2) {
      this.#new_effects.push(effect2);
    }
    #commit() {
      for (let batch = first_batch; batch !== null; batch = batch.#next) {
        var is_earlier = batch.id < this.id;
        var sources = [];
        for (const [source3, [value, is_derived]] of this.current) {
          if (batch.current.has(source3)) {
            var batch_value = (
              /** @type {[any, boolean]} */
              batch.current.get(source3)[0]
            );
            if (is_earlier && value !== batch_value) {
              batch.current.set(source3, [value, is_derived]);
            } else {
              continue;
            }
          }
          sources.push(source3);
        }
        if (is_earlier) {
          for (const [effect2, deferred2] of this.async_deriveds) {
            const d = batch.async_deriveds.get(effect2);
            if (d) deferred2.promise.then(d.resolve).catch(d.reject);
          }
        }
        var current = [...batch.current.keys()].filter(
          (source3) => !/** @type {[any, boolean]} */
          batch.current.get(source3)[1]
        );
        if (!batch.#started || current.length === 0) continue;
        var others = current.filter((source3) => !this.current.has(source3));
        if (others.length === 0) {
          if (is_earlier) {
            batch.discard();
          }
        } else if (sources.length > 0) {
          if (is_earlier) {
            for (const unskipped of this.#unskipped_branches) {
              batch.unskip_effect(unskipped, (e) => {
                if ((e.f & (BLOCK_EFFECT | ASYNC)) !== 0) {
                  batch.schedule(e);
                } else {
                  batch.#defer_effects([e]);
                }
              });
            }
          }
          batch.activate();
          var marked = /* @__PURE__ */ new Set();
          var checked = /* @__PURE__ */ new Map();
          for (var source2 of sources) {
            mark_effects(source2, others, marked, checked);
          }
          checked = /* @__PURE__ */ new Map();
          var current_unequal = [...batch.current].filter(([c, v1]) => {
            const v2 = this.current.get(c);
            if (!v2) return true;
            return v2[0] !== v1[0] || v2[1] !== v1[1];
          }).map(([c]) => c);
          if (current_unequal.length > 0) {
            for (const effect2 of this.#new_effects) {
              if ((effect2.f & (DESTROYED | INERT | EAGER_EFFECT)) === 0 && depends_on(effect2, current_unequal, checked)) {
                if ((effect2.f & (ASYNC | BLOCK_EFFECT)) !== 0) {
                  set_signal_status(effect2, DIRTY);
                  batch.schedule(effect2);
                } else {
                  batch.#dirty_effects.add(effect2);
                }
              }
            }
          }
          if (batch.#roots.length > 0 && !batch.#decrement_queued) {
            batch.apply();
            for (var root2 of batch.#roots) {
              batch.#traverse(root2, [], []);
            }
            batch.#roots = [];
          }
          batch.deactivate();
        }
      }
    }
    /**
     * @param {boolean} blocking
     * @param {Effect} effect
     */
    increment(blocking, effect2) {
      this.#pending += 1;
      if (blocking) {
        let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
        this.#blocking_pending.set(effect2, blocking_pending_count + 1);
      }
    }
    /**
     * @param {boolean} blocking
     * @param {Effect} effect
     */
    decrement(blocking, effect2) {
      this.#pending -= 1;
      if (blocking) {
        let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
        if (blocking_pending_count === 1) {
          this.#blocking_pending.delete(effect2);
        } else {
          this.#blocking_pending.set(effect2, blocking_pending_count - 1);
        }
      }
      if (this.#decrement_queued) return;
      this.#decrement_queued = true;
      queue_micro_task(() => {
        this.#decrement_queued = false;
        if (this.linked) {
          this.flush();
        }
      });
    }
    /**
     * @param {Set<Effect>} dirty_effects
     * @param {Set<Effect>} maybe_dirty_effects
     */
    transfer_effects(dirty_effects, maybe_dirty_effects) {
      for (const e of dirty_effects) {
        this.#dirty_effects.add(e);
      }
      for (const e of maybe_dirty_effects) {
        this.#maybe_dirty_effects.add(e);
      }
      dirty_effects.clear();
      maybe_dirty_effects.clear();
    }
    /** @param {(batch: Batch) => void} fn */
    oncommit(fn) {
      this.#commit_callbacks.add(fn);
    }
    /** @param {(batch: Batch) => void} fn */
    ondiscard(fn) {
      this.#discard_callbacks.add(fn);
    }
    settled() {
      return (this.#deferred ??= deferred()).promise;
    }
    static ensure() {
      if (current_batch === null) {
        const batch = current_batch = new Batch();
        if (!is_processing && !is_flushing_sync) {
          queue_micro_task(() => {
            if (!batch.#started) {
              batch.flush();
            }
          });
        }
      }
      return current_batch;
    }
    apply() {
      {
        batch_values = null;
        return;
      }
    }
    /**
     *
     * @param {Effect} effect
     */
    schedule(effect2) {
      last_scheduled_effect = effect2;
      if (effect2.b?.is_pending && (effect2.f & (EFFECT | RENDER_EFFECT | MANAGED_EFFECT)) !== 0 && (effect2.f & REACTION_RAN) === 0) {
        effect2.b.defer_effect(effect2);
        return;
      }
      var e = effect2;
      while (e.parent !== null) {
        e = e.parent;
        var flags2 = e.f;
        if (collected_effects !== null && e === active_effect) {
          if ((active_reaction === null || (active_reaction.f & DERIVED) === 0) && true) {
            return;
          }
        }
        if ((flags2 & (ROOT_EFFECT | BRANCH_EFFECT)) !== 0) {
          if ((flags2 & CLEAN) === 0) {
            return;
          }
          e.f ^= CLEAN;
        }
      }
      this.#roots.push(e);
    }
    #unlink() {
      if (!this.linked) return;
      var prev = this.#prev;
      var next = this.#next;
      if (prev === null) {
        first_batch = next;
      } else {
        prev.#next = next;
      }
      if (next === null) {
        last_batch = prev;
      } else {
        next.#prev = prev;
      }
      this.linked = false;
    }
  }
  function flushSync(fn) {
    var was_flushing_sync = is_flushing_sync;
    is_flushing_sync = true;
    try {
      var result;
      if (fn) ;
      while (true) {
        flush_tasks();
        if (current_batch === null) {
          return (
            /** @type {T} */
            result
          );
        }
        current_batch.flush();
      }
    } finally {
      is_flushing_sync = was_flushing_sync;
    }
  }
  function infinite_loop_guard() {
    try {
      effect_update_depth_exceeded();
    } catch (error) {
      invoke_error_boundary(error, last_scheduled_effect);
    }
  }
  let eager_block_effects = null;
  function flush_queued_effects(effects) {
    var length = effects.length;
    if (length === 0) return;
    var i = 0;
    while (i < length) {
      var effect2 = effects[i++];
      if ((effect2.f & (DESTROYED | INERT)) === 0 && is_dirty(effect2)) {
        eager_block_effects = /* @__PURE__ */ new Set();
        update_effect(effect2);
        if (effect2.deps === null && effect2.first === null && effect2.nodes === null && effect2.teardown === null && effect2.ac === null) {
          unlink_effect(effect2);
        }
        if (eager_block_effects?.size > 0) {
          old_values.clear();
          for (const e of eager_block_effects) {
            if ((e.f & (DESTROYED | INERT)) !== 0) continue;
            const ordered_effects = [e];
            let ancestor = e.parent;
            while (ancestor !== null) {
              if (eager_block_effects.has(ancestor)) {
                eager_block_effects.delete(ancestor);
                ordered_effects.push(ancestor);
              }
              ancestor = ancestor.parent;
            }
            for (let j = ordered_effects.length - 1; j >= 0; j--) {
              const e2 = ordered_effects[j];
              if ((e2.f & (DESTROYED | INERT)) !== 0) continue;
              update_effect(e2);
            }
          }
          eager_block_effects.clear();
        }
      }
    }
    eager_block_effects = null;
  }
  function mark_effects(value, sources, marked, checked) {
    if (marked.has(value)) return;
    marked.add(value);
    if (value.reactions !== null) {
      for (const reaction of value.reactions) {
        const flags2 = reaction.f;
        if ((flags2 & DERIVED) !== 0) {
          mark_effects(
            /** @type {Derived} */
            reaction,
            sources,
            marked,
            checked
          );
        } else if ((flags2 & (ASYNC | BLOCK_EFFECT)) !== 0 && (flags2 & DIRTY) === 0 && depends_on(reaction, sources, checked)) {
          set_signal_status(reaction, DIRTY);
          schedule_effect(
            /** @type {Effect} */
            reaction
          );
        }
      }
    }
  }
  function depends_on(reaction, sources, checked) {
    const depends = checked.get(reaction);
    if (depends !== void 0) return depends;
    if (reaction.deps !== null) {
      for (const dep of reaction.deps) {
        if (includes.call(sources, dep)) {
          return true;
        }
        if ((dep.f & DERIVED) !== 0 && depends_on(
          /** @type {Derived} */
          dep,
          sources,
          checked
        )) {
          checked.set(
            /** @type {Derived} */
            dep,
            true
          );
          return true;
        }
      }
    }
    checked.set(reaction, false);
    return false;
  }
  function schedule_effect(effect2) {
    current_batch.schedule(effect2);
  }
  function reset_branch(effect2, tracked) {
    if ((effect2.f & BRANCH_EFFECT) !== 0 && (effect2.f & CLEAN) !== 0) {
      return;
    }
    if ((effect2.f & DIRTY) !== 0) {
      tracked.d.push(effect2);
    } else if ((effect2.f & MAYBE_DIRTY) !== 0) {
      tracked.m.push(effect2);
    }
    set_signal_status(effect2, CLEAN);
    var e = effect2.first;
    while (e !== null) {
      reset_branch(e, tracked);
      e = e.next;
    }
  }
  function reset_all(effect2) {
    set_signal_status(effect2, CLEAN);
    var e = effect2.first;
    while (e !== null) {
      reset_all(e);
      e = e.next;
    }
  }
  let eager_effects = /* @__PURE__ */ new Set();
  const old_values = /* @__PURE__ */ new Map();
  let eager_effects_deferred = false;
  function source(v, stack) {
    var signal = {
      f: 0,
      // TODO ideally we could skip this altogether, but it causes type errors
      v,
      reactions: null,
      equals,
      rv: 0,
      wv: 0
    };
    return signal;
  }
  // @__NO_SIDE_EFFECTS__
  function state(v, stack) {
    const s = source(v);
    push_reaction_value(s);
    return s;
  }
  // @__NO_SIDE_EFFECTS__
  function mutable_source(initial_value, immutable = false, trackable = true) {
    const s = source(initial_value);
    if (!immutable) {
      s.equals = safe_equals;
    }
    if (legacy_mode_flag && trackable && component_context !== null && component_context.l !== null) {
      (component_context.l.s ??= []).push(s);
    }
    return s;
  }
  function set(source2, value, should_proxy = false) {
    if (active_reaction !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
    // to ensure we error if state is set inside an inspect effect
    (!untracking || (active_reaction.f & EAGER_EFFECT) !== 0) && is_runes() && (active_reaction.f & (DERIVED | BLOCK_EFFECT | ASYNC | EAGER_EFFECT)) !== 0 && (current_sources === null || !current_sources.has(source2))) {
      state_unsafe_mutation();
    }
    let new_value = should_proxy ? proxy(value) : value;
    return internal_set(source2, new_value, legacy_updates);
  }
  function internal_set(source2, value, updated_during_traversal = null) {
    if (!source2.equals(value)) {
      old_values.set(source2, is_destroying_effect ? value : source2.v);
      var batch = Batch.ensure();
      batch.capture(source2, value);
      if ((source2.f & DERIVED) !== 0) {
        const derived2 = (
          /** @type {Derived} */
          source2
        );
        if ((source2.f & DIRTY) !== 0) {
          execute_derived(derived2);
        }
        if (batch_values === null) {
          update_derived_status(derived2);
        }
      }
      source2.wv = increment_write_version();
      mark_reactions(source2, DIRTY, updated_during_traversal);
      if (is_runes() && active_effect !== null && (active_effect.f & CLEAN) !== 0 && (active_effect.f & (BRANCH_EFFECT | ROOT_EFFECT)) === 0) {
        if (untracked_writes === null) {
          set_untracked_writes([source2]);
        } else {
          untracked_writes.push(source2);
        }
      }
      if (!batch.is_fork && eager_effects.size > 0 && !eager_effects_deferred) {
        flush_eager_effects();
      }
    }
    return value;
  }
  function flush_eager_effects() {
    eager_effects_deferred = false;
    for (const effect2 of eager_effects) {
      if ((effect2.f & CLEAN) !== 0) {
        set_signal_status(effect2, MAYBE_DIRTY);
      }
      let dirty;
      try {
        dirty = is_dirty(effect2);
      } catch {
        dirty = true;
      }
      if (dirty) {
        update_effect(effect2);
      }
    }
    eager_effects.clear();
  }
  function increment(source2) {
    set(source2, source2.v + 1);
  }
  function mark_reactions(signal, status, updated_during_traversal) {
    var reactions = signal.reactions;
    if (reactions === null) return;
    var runes = is_runes();
    var length = reactions.length;
    for (var i = 0; i < length; i++) {
      var reaction = reactions[i];
      var flags2 = reaction.f;
      if (!runes && reaction === active_effect) continue;
      var not_dirty = (flags2 & DIRTY) === 0;
      if (not_dirty) {
        set_signal_status(reaction, status);
      }
      if ((flags2 & EAGER_EFFECT) !== 0) {
        eager_effects.add(
          /** @type {Effect} */
          reaction
        );
      } else if ((flags2 & DERIVED) !== 0) {
        var derived2 = (
          /** @type {Derived} */
          reaction
        );
        batch_values?.delete(derived2);
        if ((flags2 & WAS_MARKED) === 0) {
          if (flags2 & CONNECTED && (active_effect === null || (active_effect.f & REACTION_IS_UPDATING) === 0)) {
            reaction.f |= WAS_MARKED;
          }
          mark_reactions(derived2, MAYBE_DIRTY, updated_during_traversal);
        }
      } else if (not_dirty) {
        var effect2 = (
          /** @type {Effect} */
          reaction
        );
        if ((flags2 & BLOCK_EFFECT) !== 0 && eager_block_effects !== null) {
          eager_block_effects.add(effect2);
        }
        if (updated_during_traversal !== null) {
          updated_during_traversal.push(effect2);
        } else {
          schedule_effect(effect2);
        }
      }
    }
  }
  function proxy(value) {
    if (typeof value !== "object" || value === null || STATE_SYMBOL in value) {
      return value;
    }
    const prototype = get_prototype_of(value);
    if (prototype !== object_prototype && prototype !== array_prototype) {
      return value;
    }
    var sources = /* @__PURE__ */ new Map();
    var is_proxied_array = is_array(value);
    var version = /* @__PURE__ */ state(0);
    var parent_version = update_version;
    var with_parent = (fn) => {
      if (update_version === parent_version) {
        return fn();
      }
      var reaction = active_reaction;
      var version2 = update_version;
      set_active_reaction(null);
      set_update_version(parent_version);
      var result = fn();
      set_active_reaction(reaction);
      set_update_version(version2);
      return result;
    };
    if (is_proxied_array) {
      sources.set("length", /* @__PURE__ */ state(
        /** @type {any[]} */
        value.length
      ));
    }
    return new Proxy(
      /** @type {any} */
      value,
      {
        defineProperty(_, prop2, descriptor) {
          if (!("value" in descriptor) || descriptor.configurable === false || descriptor.enumerable === false || descriptor.writable === false) {
            state_descriptors_fixed();
          }
          var s = sources.get(prop2);
          if (s === void 0) {
            with_parent(() => {
              var s2 = /* @__PURE__ */ state(descriptor.value);
              sources.set(prop2, s2);
              return s2;
            });
          } else {
            set(s, descriptor.value, true);
          }
          return true;
        },
        deleteProperty(target, prop2) {
          var s = sources.get(prop2);
          if (s === void 0) {
            if (prop2 in target) {
              const s2 = with_parent(() => /* @__PURE__ */ state(UNINITIALIZED));
              sources.set(prop2, s2);
              increment(version);
            }
          } else {
            set(s, UNINITIALIZED);
            increment(version);
          }
          return true;
        },
        get(target, prop2, receiver) {
          if (prop2 === STATE_SYMBOL) {
            return value;
          }
          var s = sources.get(prop2);
          var exists = prop2 in target;
          if (s === void 0 && (!exists || get_descriptor(target, prop2)?.writable)) {
            s = with_parent(() => {
              var p = proxy(exists ? target[prop2] : UNINITIALIZED);
              var s2 = /* @__PURE__ */ state(p);
              return s2;
            });
            sources.set(prop2, s);
          }
          if (s !== void 0) {
            var v = get(s);
            return v === UNINITIALIZED ? void 0 : v;
          }
          return Reflect.get(target, prop2, receiver);
        },
        getOwnPropertyDescriptor(target, prop2) {
          var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
          if (descriptor && "value" in descriptor) {
            var s = sources.get(prop2);
            if (s) descriptor.value = get(s);
          } else if (descriptor === void 0) {
            var source2 = sources.get(prop2);
            var value2 = source2?.v;
            if (source2 !== void 0 && value2 !== UNINITIALIZED) {
              return {
                enumerable: true,
                configurable: true,
                value: value2,
                writable: true
              };
            }
          }
          return descriptor;
        },
        has(target, prop2) {
          if (prop2 === STATE_SYMBOL) {
            return true;
          }
          var s = sources.get(prop2);
          var has = s !== void 0 && s.v !== UNINITIALIZED || Reflect.has(target, prop2);
          if (s !== void 0 || active_effect !== null && (!has || get_descriptor(target, prop2)?.writable)) {
            if (s === void 0) {
              s = with_parent(() => {
                var p = has ? proxy(target[prop2]) : UNINITIALIZED;
                var s2 = /* @__PURE__ */ state(p);
                return s2;
              });
              sources.set(prop2, s);
            }
            var value2 = get(s);
            if (value2 === UNINITIALIZED) {
              return false;
            }
          }
          return has;
        },
        set(target, prop2, value2, receiver) {
          var s = sources.get(prop2);
          var has = prop2 in target;
          if (is_proxied_array && prop2 === "length") {
            for (var i = value2; i < /** @type {Source<number>} */
            s.v; i += 1) {
              var other_s = sources.get(i + "");
              if (other_s !== void 0) {
                set(other_s, UNINITIALIZED);
              } else if (i in target) {
                other_s = with_parent(() => /* @__PURE__ */ state(UNINITIALIZED));
                sources.set(i + "", other_s);
              }
            }
          }
          if (s === void 0) {
            if (!has || get_descriptor(target, prop2)?.writable) {
              s = with_parent(() => /* @__PURE__ */ state(void 0));
              set(s, proxy(value2));
              sources.set(prop2, s);
            }
          } else {
            has = s.v !== UNINITIALIZED;
            var p = with_parent(() => proxy(value2));
            set(s, p);
          }
          var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
          if (descriptor?.set) {
            descriptor.set.call(receiver, value2);
          }
          if (!has) {
            if (is_proxied_array && typeof prop2 === "string") {
              var ls = (
                /** @type {Source<number>} */
                sources.get("length")
              );
              var n = Number(prop2);
              if (Number.isInteger(n) && n >= ls.v) {
                set(ls, n + 1);
              }
            }
            increment(version);
          }
          return true;
        },
        ownKeys(target) {
          get(version);
          var own_keys = Reflect.ownKeys(target).filter((key2) => {
            var source3 = sources.get(key2);
            return source3 === void 0 || source3.v !== UNINITIALIZED;
          });
          for (var [key, source2] of sources) {
            if (source2.v !== UNINITIALIZED && !(key in target)) {
              own_keys.push(key);
            }
          }
          return own_keys;
        },
        setPrototypeOf() {
          state_prototype_fixed();
        }
      }
    );
  }
  function get_proxied_value(value) {
    try {
      if (value !== null && typeof value === "object" && STATE_SYMBOL in value) {
        return value[STATE_SYMBOL];
      }
    } catch {
    }
    return value;
  }
  function is(a, b) {
    return Object.is(get_proxied_value(a), get_proxied_value(b));
  }
  var $window;
  var is_firefox;
  var first_child_getter;
  var next_sibling_getter;
  function init_operations() {
    if ($window !== void 0) {
      return;
    }
    $window = window;
    is_firefox = /Firefox/.test(navigator.userAgent);
    var element_prototype = Element.prototype;
    var node_prototype = Node.prototype;
    var text_prototype = Text.prototype;
    first_child_getter = get_descriptor(node_prototype, "firstChild").get;
    next_sibling_getter = get_descriptor(node_prototype, "nextSibling").get;
    if (is_extensible(element_prototype)) {
      element_prototype[CLASS_CACHE] = void 0;
      element_prototype[ATTRIBUTES_CACHE] = null;
      element_prototype[STYLE_CACHE] = void 0;
      element_prototype.__e = void 0;
    }
    if (is_extensible(text_prototype)) {
      text_prototype[TEXT_CACHE] = void 0;
    }
  }
  function create_text(value = "") {
    return document.createTextNode(value);
  }
  // @__NO_SIDE_EFFECTS__
  function get_first_child(node) {
    return (
      /** @type {TemplateNode | null} */
      first_child_getter.call(node)
    );
  }
  // @__NO_SIDE_EFFECTS__
  function get_next_sibling(node) {
    return (
      /** @type {TemplateNode | null} */
      next_sibling_getter.call(node)
    );
  }
  function child(node, is_text) {
    {
      return /* @__PURE__ */ get_first_child(node);
    }
  }
  function first_child(node, is_text = false) {
    {
      var first = /* @__PURE__ */ get_first_child(node);
      if (first instanceof Comment && first.data === "") return /* @__PURE__ */ get_next_sibling(first);
      return first;
    }
  }
  function sibling(node, count = 1, is_text = false) {
    let next_sibling = node;
    while (count--) {
      next_sibling = /** @type {TemplateNode} */
      /* @__PURE__ */ get_next_sibling(next_sibling);
    }
    {
      return next_sibling;
    }
  }
  function clear_text_content(node) {
    node.textContent = "";
  }
  function should_defer_append() {
    return false;
  }
  function create_element(tag, namespace, is2) {
    if (namespace == null || namespace === NAMESPACE_HTML) {
      return (
        /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
        is2 ? document.createElement(tag, { is: is2 }) : document.createElement(tag)
      );
    }
    return (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      is2 ? document.createElementNS(namespace, tag, { is: is2 }) : document.createElementNS(namespace, tag)
    );
  }
  let listening_to_form_reset = false;
  function add_form_reset_listener() {
    if (!listening_to_form_reset) {
      listening_to_form_reset = true;
      document.addEventListener(
        "reset",
        (evt) => {
          Promise.resolve().then(() => {
            if (!evt.defaultPrevented) {
              for (
                const e of
                /**@type {HTMLFormElement} */
                evt.target.elements
              ) {
                e[FORM_RESET_HANDLER]?.();
              }
            }
          });
        },
        // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
        { capture: true }
      );
    }
  }
  function without_reactive_context(fn) {
    var previous_reaction = active_reaction;
    var previous_effect = active_effect;
    set_active_reaction(null);
    set_active_effect(null);
    try {
      return fn();
    } finally {
      set_active_reaction(previous_reaction);
      set_active_effect(previous_effect);
    }
  }
  function listen_to_event_and_reset_event(element, event2, handler, on_reset = handler) {
    element.addEventListener(event2, () => without_reactive_context(handler));
    const prev = (
      /** @type {any} */
      element[FORM_RESET_HANDLER]
    );
    if (prev) {
      element[FORM_RESET_HANDLER] = () => {
        prev();
        on_reset(true);
      };
    } else {
      element[FORM_RESET_HANDLER] = () => on_reset(true);
    }
    add_form_reset_listener();
  }
  function validate_effect(rune) {
    if (active_effect === null) {
      if (active_reaction === null) {
        effect_orphan();
      }
      effect_in_unowned_derived();
    }
    if (is_destroying_effect) {
      effect_in_teardown();
    }
  }
  function push_effect(effect2, parent_effect) {
    var parent_last = parent_effect.last;
    if (parent_last === null) {
      parent_effect.last = parent_effect.first = effect2;
    } else {
      parent_last.next = effect2;
      effect2.prev = parent_last;
      parent_effect.last = effect2;
    }
  }
  function create_effect(type, fn) {
    var parent = active_effect;
    if (parent !== null && (parent.f & INERT) !== 0) {
      type |= INERT;
    }
    var effect2 = {
      ctx: component_context,
      deps: null,
      nodes: null,
      f: type | DIRTY | CONNECTED,
      first: null,
      fn,
      last: null,
      next: null,
      parent,
      b: parent && parent.b,
      prev: null,
      teardown: null,
      wv: 0,
      ac: null
    };
    current_batch?.register_created_effect(effect2);
    var e = effect2;
    if ((type & EFFECT) !== 0) {
      if (collected_effects !== null) {
        collected_effects.push(effect2);
      } else {
        Batch.ensure().schedule(effect2);
      }
    } else if (fn !== null) {
      try {
        update_effect(effect2);
      } catch (e2) {
        destroy_effect(effect2);
        throw e2;
      }
      if (e.deps === null && e.teardown === null && e.nodes === null && e.first === e.last && // either `null`, or a singular child
      (e.f & EFFECT_PRESERVED) === 0) {
        e = e.first;
        if ((type & BLOCK_EFFECT) !== 0 && (type & EFFECT_TRANSPARENT) !== 0 && e !== null) {
          e.f |= EFFECT_TRANSPARENT;
        }
      }
    }
    if (e !== null) {
      e.parent = parent;
      if (parent !== null) {
        push_effect(e, parent);
      }
      if (active_reaction !== null && (active_reaction.f & DERIVED) !== 0 && (type & ROOT_EFFECT) === 0) {
        var derived2 = (
          /** @type {Derived} */
          active_reaction
        );
        (derived2.effects ??= []).push(e);
      }
    }
    return effect2;
  }
  function effect_tracking() {
    return active_reaction !== null && !untracking;
  }
  function teardown(fn) {
    const effect2 = create_effect(RENDER_EFFECT, null);
    set_signal_status(effect2, CLEAN);
    effect2.teardown = fn;
    return effect2;
  }
  function user_effect(fn) {
    validate_effect();
    var flags2 = (
      /** @type {Effect} */
      active_effect.f
    );
    var defer = !active_reaction && (flags2 & BRANCH_EFFECT) !== 0 && component_context !== null && !component_context.i;
    if (defer) {
      var context = (
        /** @type {ComponentContext} */
        component_context
      );
      (context.e ??= []).push(fn);
    } else {
      return create_user_effect(fn);
    }
  }
  function create_user_effect(fn) {
    return create_effect(EFFECT | USER_EFFECT, fn);
  }
  function user_pre_effect(fn) {
    validate_effect();
    return create_effect(RENDER_EFFECT | USER_EFFECT, fn);
  }
  function component_root(fn) {
    Batch.ensure();
    const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
    return (options = {}) => {
      return new Promise((fulfil) => {
        if (options.outro) {
          pause_effect(effect2, () => {
            destroy_effect(effect2);
            fulfil(void 0);
          });
        } else {
          destroy_effect(effect2);
          fulfil(void 0);
        }
      });
    };
  }
  function effect(fn) {
    return create_effect(EFFECT, fn);
  }
  function async_effect(fn) {
    return create_effect(ASYNC | EFFECT_PRESERVED, fn);
  }
  function render_effect(fn, flags2 = 0) {
    return create_effect(RENDER_EFFECT | flags2, fn);
  }
  function template_effect(fn, sync = [], async = [], blockers = []) {
    flatten(blockers, sync, async, (values) => {
      create_effect(RENDER_EFFECT, () => {
        fn(...values.map(get));
      });
    });
  }
  function block(fn, flags2 = 0) {
    var effect2 = create_effect(BLOCK_EFFECT | flags2, fn);
    return effect2;
  }
  function branch(fn) {
    return create_effect(BRANCH_EFFECT | EFFECT_PRESERVED, fn);
  }
  function execute_effect_teardown(effect2) {
    var teardown2 = effect2.teardown;
    if (teardown2 !== null) {
      const previously_destroying_effect = is_destroying_effect;
      const previous_reaction = active_reaction;
      set_is_destroying_effect(true);
      set_active_reaction(null);
      try {
        teardown2.call(null);
      } finally {
        set_is_destroying_effect(previously_destroying_effect);
        set_active_reaction(previous_reaction);
      }
    }
  }
  function destroy_effect_children(signal, remove_dom = false) {
    var effect2 = signal.first;
    signal.first = signal.last = null;
    while (effect2 !== null) {
      const controller = effect2.ac;
      if (controller !== null) {
        without_reactive_context(() => {
          controller.abort(STALE_REACTION);
        });
      }
      var next = effect2.next;
      if ((effect2.f & ROOT_EFFECT) !== 0) {
        effect2.parent = null;
      } else {
        destroy_effect(effect2, remove_dom);
      }
      effect2 = next;
    }
  }
  function destroy_block_effect_children(signal) {
    var effect2 = signal.first;
    while (effect2 !== null) {
      var next = effect2.next;
      if ((effect2.f & BRANCH_EFFECT) === 0) {
        destroy_effect(effect2);
      }
      effect2 = next;
    }
  }
  function destroy_effect(effect2, remove_dom = true) {
    var removed = false;
    if ((remove_dom || (effect2.f & HEAD_EFFECT) !== 0) && effect2.nodes !== null && effect2.nodes.end !== null) {
      remove_effect_dom(
        effect2.nodes.start,
        /** @type {TemplateNode} */
        effect2.nodes.end
      );
      removed = true;
    }
    effect2.f |= DESTROYING;
    destroy_effect_children(effect2, remove_dom && !removed);
    remove_reactions(effect2, 0);
    var transitions = effect2.nodes && effect2.nodes.t;
    if (transitions !== null) {
      for (const transition2 of transitions) {
        transition2.stop();
      }
    }
    execute_effect_teardown(effect2);
    effect2.f ^= DESTROYING;
    effect2.f |= DESTROYED;
    var parent = effect2.parent;
    if (parent !== null && parent.first !== null) {
      unlink_effect(effect2);
    }
    effect2.next = effect2.prev = effect2.teardown = effect2.ctx = effect2.deps = effect2.fn = effect2.nodes = effect2.ac = effect2.b = null;
  }
  function remove_effect_dom(node, end) {
    while (node !== null) {
      var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
      node.remove();
      node = next;
    }
  }
  function unlink_effect(effect2) {
    var parent = effect2.parent;
    var prev = effect2.prev;
    var next = effect2.next;
    if (prev !== null) prev.next = next;
    if (next !== null) next.prev = prev;
    if (parent !== null) {
      if (parent.first === effect2) parent.first = next;
      if (parent.last === effect2) parent.last = prev;
    }
  }
  function pause_effect(effect2, callback, destroy = true) {
    var transitions = [];
    pause_children(effect2, transitions, true);
    var fn = () => {
      if (destroy) destroy_effect(effect2);
      if (callback) callback();
    };
    var remaining = transitions.length;
    if (remaining > 0) {
      var check = () => --remaining || fn();
      for (var transition2 of transitions) {
        transition2.out(check);
      }
    } else {
      fn();
    }
  }
  function pause_children(effect2, transitions, local) {
    if ((effect2.f & INERT) !== 0) return;
    effect2.f ^= INERT;
    var t = effect2.nodes && effect2.nodes.t;
    if (t !== null) {
      for (const transition2 of t) {
        if (transition2.is_global || local) {
          transitions.push(transition2);
        }
      }
    }
    var child2 = effect2.first;
    while (child2 !== null) {
      var sibling2 = child2.next;
      if ((child2.f & ROOT_EFFECT) === 0) {
        var transparent = (child2.f & EFFECT_TRANSPARENT) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (child2.f & BRANCH_EFFECT) !== 0 && (effect2.f & BLOCK_EFFECT) !== 0;
        pause_children(child2, transitions, transparent ? local : false);
      }
      child2 = sibling2;
    }
  }
  function resume_effect(effect2) {
    resume_children(effect2, true);
  }
  function resume_children(effect2, local) {
    if ((effect2.f & INERT) === 0) return;
    effect2.f ^= INERT;
    if ((effect2.f & CLEAN) === 0) {
      set_signal_status(effect2, DIRTY);
      Batch.ensure().schedule(effect2);
    }
    var child2 = effect2.first;
    while (child2 !== null) {
      var sibling2 = child2.next;
      var transparent = (child2.f & EFFECT_TRANSPARENT) !== 0 || (child2.f & BRANCH_EFFECT) !== 0;
      resume_children(child2, transparent ? local : false);
      child2 = sibling2;
    }
    var t = effect2.nodes && effect2.nodes.t;
    if (t !== null) {
      for (const transition2 of t) {
        if (transition2.is_global || local) {
          transition2.in();
        }
      }
    }
  }
  function move_effect(effect2, fragment) {
    if (!effect2.nodes) return;
    var node = effect2.nodes.start;
    var end = effect2.nodes.end;
    while (node !== null) {
      var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
      fragment.append(node);
      node = next;
    }
  }
  let is_updating_effect = false;
  let is_destroying_effect = false;
  function set_is_destroying_effect(value) {
    is_destroying_effect = value;
  }
  let active_reaction = null;
  let untracking = false;
  function set_active_reaction(reaction) {
    active_reaction = reaction;
  }
  let active_effect = null;
  function set_active_effect(effect2) {
    active_effect = effect2;
  }
  let current_sources = null;
  function push_reaction_value(value) {
    if (active_reaction !== null && true) {
      (current_sources ??= /* @__PURE__ */ new Set()).add(value);
    }
  }
  let new_deps = null;
  let skipped_deps = 0;
  let untracked_writes = null;
  function set_untracked_writes(value) {
    untracked_writes = value;
  }
  let write_version = 1;
  let read_version = 0;
  let update_version = read_version;
  function set_update_version(value) {
    update_version = value;
  }
  function increment_write_version() {
    return ++write_version;
  }
  function is_dirty(reaction) {
    var flags2 = reaction.f;
    if ((flags2 & DIRTY) !== 0) {
      return true;
    }
    if (flags2 & DERIVED) {
      reaction.f &= ~WAS_MARKED;
    }
    if ((flags2 & MAYBE_DIRTY) !== 0) {
      var dependencies = (
        /** @type {Value[]} */
        reaction.deps
      );
      var length = dependencies.length;
      for (var i = 0; i < length; i++) {
        var dependency = dependencies[i];
        if (is_dirty(
          /** @type {Derived} */
          dependency
        )) {
          update_derived(
            /** @type {Derived} */
            dependency
          );
        }
        if (dependency.wv > reaction.wv) {
          return true;
        }
      }
      if ((flags2 & CONNECTED) !== 0 && // During time traveling we don't want to reset the status so that
      // traversal of the graph in the other batches still happens
      batch_values === null) {
        set_signal_status(reaction, CLEAN);
      }
    }
    return false;
  }
  function schedule_possible_effect_self_invalidation(signal, effect2, root2 = true) {
    var reactions = signal.reactions;
    if (reactions === null) return;
    if (current_sources !== null && current_sources.has(signal)) {
      return;
    }
    for (var i = 0; i < reactions.length; i++) {
      var reaction = reactions[i];
      if ((reaction.f & DERIVED) !== 0) {
        schedule_possible_effect_self_invalidation(
          /** @type {Derived} */
          reaction,
          effect2,
          false
        );
      } else if (effect2 === reaction) {
        if (root2) {
          set_signal_status(reaction, DIRTY);
        } else if ((reaction.f & CLEAN) !== 0) {
          set_signal_status(reaction, MAYBE_DIRTY);
        }
        schedule_effect(
          /** @type {Effect} */
          reaction
        );
      }
    }
  }
  function update_reaction(reaction) {
    var previous_deps = new_deps;
    var previous_skipped_deps = skipped_deps;
    var previous_untracked_writes = untracked_writes;
    var previous_reaction = active_reaction;
    var previous_sources = current_sources;
    var previous_component_context = component_context;
    var previous_untracking = untracking;
    var previous_update_version = update_version;
    var flags2 = reaction.f;
    new_deps = /** @type {null | Value[]} */
    null;
    skipped_deps = 0;
    untracked_writes = null;
    active_reaction = (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) === 0 ? reaction : null;
    current_sources = null;
    set_component_context(reaction.ctx);
    untracking = false;
    update_version = ++read_version;
    if (reaction.ac !== null) {
      without_reactive_context(() => {
        reaction.ac.abort(STALE_REACTION);
      });
      reaction.ac = null;
    }
    try {
      reaction.f |= REACTION_IS_UPDATING;
      var fn = (
        /** @type {Function} */
        reaction.fn
      );
      var result = fn();
      reaction.f |= REACTION_RAN;
      var deps = reaction.deps;
      var is_fork = current_batch?.is_fork;
      if (new_deps !== null) {
        var i;
        if (!is_fork) {
          remove_reactions(reaction, skipped_deps);
        }
        if (deps !== null && skipped_deps > 0) {
          deps.length = skipped_deps + new_deps.length;
          for (i = 0; i < new_deps.length; i++) {
            deps[skipped_deps + i] = new_deps[i];
          }
        } else {
          reaction.deps = deps = new_deps;
        }
        if (effect_tracking() && (reaction.f & CONNECTED) !== 0) {
          for (i = skipped_deps; i < deps.length; i++) {
            (deps[i].reactions ??= []).push(reaction);
          }
        }
      } else if (!is_fork && deps !== null && skipped_deps < deps.length) {
        remove_reactions(reaction, skipped_deps);
        deps.length = skipped_deps;
      }
      if (is_runes() && untracked_writes !== null && !untracking && deps !== null && (reaction.f & (DERIVED | MAYBE_DIRTY | DIRTY)) === 0) {
        for (i = 0; i < /** @type {Source[]} */
        untracked_writes.length; i++) {
          schedule_possible_effect_self_invalidation(
            untracked_writes[i],
            /** @type {Effect} */
            reaction
          );
        }
      }
      if (previous_reaction !== null && previous_reaction !== reaction) {
        read_version++;
        if (previous_reaction.deps !== null) {
          for (let i2 = 0; i2 < previous_skipped_deps; i2 += 1) {
            previous_reaction.deps[i2].rv = read_version;
          }
        }
        if (previous_deps !== null) {
          for (const dep of previous_deps) {
            dep.rv = read_version;
          }
        }
        if (untracked_writes !== null) {
          if (previous_untracked_writes === null) {
            previous_untracked_writes = untracked_writes;
          } else {
            previous_untracked_writes.push(.../** @type {Source[]} */
            untracked_writes);
          }
        }
      }
      if ((reaction.f & ERROR_VALUE) !== 0) {
        reaction.f ^= ERROR_VALUE;
      }
      return result;
    } catch (error) {
      return handle_error(error);
    } finally {
      reaction.f ^= REACTION_IS_UPDATING;
      new_deps = previous_deps;
      skipped_deps = previous_skipped_deps;
      untracked_writes = previous_untracked_writes;
      active_reaction = previous_reaction;
      current_sources = previous_sources;
      set_component_context(previous_component_context);
      untracking = previous_untracking;
      update_version = previous_update_version;
    }
  }
  function remove_reaction(signal, dependency) {
    let reactions = dependency.reactions;
    if (reactions !== null) {
      var index2 = index_of.call(reactions, signal);
      if (index2 !== -1) {
        var new_length = reactions.length - 1;
        if (new_length === 0) {
          reactions = dependency.reactions = null;
        } else {
          reactions[index2] = reactions[new_length];
          reactions.pop();
        }
      }
    }
    if (reactions === null && (dependency.f & DERIVED) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
    // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
    // allows us to skip the expensive work of disconnecting and immediately reconnecting it
    (new_deps === null || !includes.call(new_deps, dependency))) {
      var derived2 = (
        /** @type {Derived} */
        dependency
      );
      if ((derived2.f & CONNECTED) !== 0) {
        derived2.f ^= CONNECTED;
        derived2.f &= ~WAS_MARKED;
      }
      if (derived2.v !== UNINITIALIZED) {
        update_derived_status(derived2);
      }
      freeze_derived_effects(derived2);
      remove_reactions(derived2, 0);
    }
  }
  function remove_reactions(signal, start_index) {
    var dependencies = signal.deps;
    if (dependencies === null) return;
    for (var i = start_index; i < dependencies.length; i++) {
      remove_reaction(signal, dependencies[i]);
    }
  }
  function update_effect(effect2) {
    var flags2 = effect2.f;
    if ((flags2 & DESTROYED) !== 0) {
      return;
    }
    set_signal_status(effect2, CLEAN);
    var previous_effect = active_effect;
    var was_updating_effect = is_updating_effect;
    active_effect = effect2;
    is_updating_effect = true;
    try {
      if ((flags2 & (BLOCK_EFFECT | MANAGED_EFFECT)) !== 0) {
        destroy_block_effect_children(effect2);
      } else {
        destroy_effect_children(effect2);
      }
      execute_effect_teardown(effect2);
      var teardown2 = update_reaction(effect2);
      effect2.teardown = typeof teardown2 === "function" ? teardown2 : null;
      effect2.wv = write_version;
      var dep;
      if (DEV && tracing_mode_flag && (effect2.f & DIRTY) !== 0 && effect2.deps !== null) ;
    } finally {
      is_updating_effect = was_updating_effect;
      active_effect = previous_effect;
    }
  }
  async function tick() {
    await Promise.resolve();
    flushSync();
  }
  function get(signal) {
    var flags2 = signal.f;
    var is_derived = (flags2 & DERIVED) !== 0;
    if (active_reaction !== null && !untracking) {
      var destroyed = active_effect !== null && (active_effect.f & DESTROYED) !== 0;
      if (!destroyed && (current_sources === null || !current_sources.has(signal))) {
        var deps = active_reaction.deps;
        if ((active_reaction.f & REACTION_IS_UPDATING) !== 0) {
          if (signal.rv < read_version) {
            signal.rv = read_version;
            if (new_deps === null && deps !== null && deps[skipped_deps] === signal) {
              skipped_deps++;
            } else if (new_deps === null) {
              new_deps = [signal];
            } else {
              new_deps.push(signal);
            }
          }
        } else {
          active_reaction.deps ??= [];
          if (!includes.call(active_reaction.deps, signal)) {
            active_reaction.deps.push(signal);
          }
          var reactions = signal.reactions;
          if (reactions === null) {
            signal.reactions = [active_reaction];
          } else if (!includes.call(reactions, active_reaction)) {
            reactions.push(active_reaction);
          }
        }
      }
    }
    if (is_destroying_effect && old_values.has(signal)) {
      return old_values.get(signal);
    }
    if (is_derived) {
      var derived2 = (
        /** @type {Derived} */
        signal
      );
      if (is_destroying_effect) {
        var value = derived2.v;
        if ((derived2.f & CLEAN) === 0 && derived2.reactions !== null || depends_on_old_values(derived2)) {
          value = execute_derived(derived2);
        }
        old_values.set(derived2, value);
        return value;
      }
      var should_connect = (derived2.f & CONNECTED) === 0 && !untracking && active_reaction !== null && (is_updating_effect || (active_reaction.f & CONNECTED) !== 0);
      var is_new = (derived2.f & REACTION_RAN) === 0;
      if (is_dirty(derived2)) {
        if (should_connect) {
          derived2.f |= CONNECTED;
        }
        update_derived(derived2);
      }
      if (should_connect && !is_new) {
        unfreeze_derived_effects(derived2);
        reconnect(derived2);
      }
    }
    if (batch_values?.has(signal)) {
      return batch_values.get(signal);
    }
    if ((signal.f & ERROR_VALUE) !== 0) {
      throw signal.v;
    }
    return signal.v;
  }
  function reconnect(derived2) {
    derived2.f |= CONNECTED;
    if (derived2.deps === null) return;
    for (const dep of derived2.deps) {
      (dep.reactions ??= []).push(derived2);
      if ((dep.f & DERIVED) !== 0 && (dep.f & CONNECTED) === 0) {
        unfreeze_derived_effects(
          /** @type {Derived} */
          dep
        );
        reconnect(
          /** @type {Derived} */
          dep
        );
      }
    }
  }
  function depends_on_old_values(derived2) {
    if (derived2.v === UNINITIALIZED) return true;
    if (derived2.deps === null) return false;
    for (const dep of derived2.deps) {
      if (old_values.has(dep)) {
        return true;
      }
      if ((dep.f & DERIVED) !== 0 && depends_on_old_values(
        /** @type {Derived} */
        dep
      )) {
        return true;
      }
    }
    return false;
  }
  function untrack(fn) {
    var previous_untracking = untracking;
    try {
      untracking = true;
      return fn();
    } finally {
      untracking = previous_untracking;
    }
  }
  function deep_read_state(value) {
    if (typeof value !== "object" || !value || value instanceof EventTarget) {
      return;
    }
    if (STATE_SYMBOL in value) {
      deep_read(value);
    } else if (!Array.isArray(value)) {
      for (let key in value) {
        const prop2 = value[key];
        if (typeof prop2 === "object" && prop2 && STATE_SYMBOL in prop2) {
          deep_read(prop2);
        }
      }
    }
  }
  function deep_read(value, visited = /* @__PURE__ */ new Set()) {
    if (typeof value === "object" && value !== null && // We don't want to traverse DOM elements
    !(value instanceof EventTarget) && !visited.has(value)) {
      visited.add(value);
      if (value instanceof Date) {
        value.getTime();
      }
      for (let key in value) {
        try {
          deep_read(value[key], visited);
        } catch (e) {
        }
      }
      const proto = get_prototype_of(value);
      if (proto !== Object.prototype && proto !== Array.prototype && proto !== Map.prototype && proto !== Set.prototype && proto !== Date.prototype) {
        const descriptors = get_descriptors(proto);
        for (let key in descriptors) {
          const get2 = descriptors[key].get;
          if (get2) {
            try {
              get2.call(value);
            } catch (e) {
            }
          }
        }
      }
    }
  }
  const PASSIVE_EVENTS = ["touchstart", "touchmove"];
  function is_passive_event(name) {
    return PASSIVE_EVENTS.includes(name);
  }
  const event_symbol = Symbol("events");
  const all_registered_events = /* @__PURE__ */ new Set();
  const root_event_handles = /* @__PURE__ */ new Set();
  function create_event(event_name, dom, handler, options = {}) {
    function target_handler(event2) {
      if (!options.capture) {
        handle_event_propagation.call(dom, event2);
      }
      if (!event2.cancelBubble) {
        return without_reactive_context(() => {
          return handler?.call(this, event2);
        });
      }
    }
    if (event_name.startsWith("pointer") || event_name.startsWith("touch") || event_name === "wheel") {
      queue_micro_task(() => {
        dom.addEventListener(event_name, target_handler, options);
      });
    } else {
      dom.addEventListener(event_name, target_handler, options);
    }
    return target_handler;
  }
  function event(event_name, dom, handler, capture2, passive) {
    var options = { capture: capture2, passive };
    var target_handler = create_event(event_name, dom, handler, options);
    if (dom === document.body || // @ts-ignore
    dom === window || // @ts-ignore
    dom === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
    dom instanceof HTMLMediaElement) {
      teardown(() => {
        dom.removeEventListener(event_name, target_handler, options);
      });
    }
  }
  function delegated(event_name, element, handler) {
    (element[event_symbol] ??= {})[event_name] = handler;
  }
  function delegate(events) {
    for (var i = 0; i < events.length; i++) {
      all_registered_events.add(events[i]);
    }
    for (var fn of root_event_handles) {
      fn(events);
    }
  }
  let last_propagated_event = null;
  function handle_event_propagation(event2) {
    var handler_element = this;
    var owner_document = (
      /** @type {Node} */
      handler_element.ownerDocument
    );
    var event_name = event2.type;
    var path = event2.composedPath?.() || [];
    var current_target = (
      /** @type {null | Element} */
      path[0] || event2.target
    );
    last_propagated_event = event2;
    var path_idx = 0;
    var handled_at = last_propagated_event === event2 && event2[event_symbol];
    if (handled_at) {
      var at_idx = path.indexOf(handled_at);
      if (at_idx !== -1 && (handler_element === document || handler_element === /** @type {any} */
      window)) {
        event2[event_symbol] = handler_element;
        return;
      }
      var handler_idx = path.indexOf(handler_element);
      if (handler_idx === -1) {
        return;
      }
      if (at_idx <= handler_idx) {
        path_idx = at_idx;
      }
    }
    current_target = /** @type {Element} */
    path[path_idx] || event2.target;
    if (current_target === handler_element) return;
    define_property(event2, "currentTarget", {
      configurable: true,
      get() {
        return current_target || owner_document;
      }
    });
    var previous_reaction = active_reaction;
    var previous_effect = active_effect;
    set_active_reaction(null);
    set_active_effect(null);
    try {
      var throw_error;
      var other_errors = [];
      while (current_target !== null) {
        if (current_target === handler_element) break;
        try {
          var delegated2 = current_target[event_symbol]?.[event_name];
          if (delegated2 != null && (!/** @type {any} */
          current_target.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          event2.target === current_target)) {
            delegated2.call(current_target, event2);
          }
        } catch (error) {
          if (throw_error) {
            other_errors.push(error);
          } else {
            throw_error = error;
          }
        }
        if (event2.cancelBubble) break;
        path_idx++;
        current_target = path_idx < path.length ? (
          /** @type {Element} */
          path[path_idx]
        ) : null;
      }
      if (throw_error) {
        for (let error of other_errors) {
          queueMicrotask(() => {
            throw error;
          });
        }
        throw throw_error;
      }
    } finally {
      event2[event_symbol] = handler_element;
      delete event2.currentTarget;
      set_active_reaction(previous_reaction);
      set_active_effect(previous_effect);
    }
  }
  const policy = (
    // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
    globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
      /** @param {string} html */
      createHTML: (html2) => {
        return html2;
      }
    })
  );
  function create_trusted_html(html2) {
    return (
      /** @type {string} */
      policy?.createHTML(html2) ?? html2
    );
  }
  function create_fragment_from_html(html2) {
    var elem = create_element("template");
    elem.innerHTML = create_trusted_html(html2.replaceAll("<!>", "<!---->"));
    return elem.content;
  }
  function assign_nodes(start, end) {
    var effect2 = (
      /** @type {Effect} */
      active_effect
    );
    if (effect2.nodes === null) {
      effect2.nodes = { start, end, a: null, t: null };
    }
  }
  // @__NO_SIDE_EFFECTS__
  function from_html(content, flags2) {
    var is_fragment = (flags2 & TEMPLATE_FRAGMENT) !== 0;
    var use_import_node = (flags2 & TEMPLATE_USE_IMPORT_NODE) !== 0;
    var node;
    var has_start = !content.startsWith("<!>");
    return () => {
      if (node === void 0) {
        node = create_fragment_from_html(has_start ? content : "<!>" + content);
        if (!is_fragment) node = /** @type {TemplateNode} */
        /* @__PURE__ */ get_first_child(node);
      }
      var clone = (
        /** @type {TemplateNode} */
        use_import_node || is_firefox ? document.importNode(node, true) : node.cloneNode(true)
      );
      if (is_fragment) {
        var start = (
          /** @type {TemplateNode} */
          /* @__PURE__ */ get_first_child(clone)
        );
        var end = (
          /** @type {TemplateNode} */
          clone.lastChild
        );
        assign_nodes(start, end);
      } else {
        assign_nodes(clone, clone);
      }
      return clone;
    };
  }
  function text(value = "") {
    {
      var t = create_text(value + "");
      assign_nodes(t, t);
      return t;
    }
  }
  function comment() {
    var frag = document.createDocumentFragment();
    var start = document.createComment("");
    var anchor = create_text();
    frag.append(start, anchor);
    assign_nodes(start, anchor);
    return frag;
  }
  function append(anchor, dom) {
    if (anchor === null) {
      return;
    }
    anchor.before(
      /** @type {Node} */
      dom
    );
  }
  let should_intro = true;
  function set_text(text2, value) {
    var str = value == null ? "" : typeof value === "object" ? `${value}` : value;
    if (str !== /** @type {any} */
    (text2[TEXT_CACHE] ??= text2.nodeValue)) {
      text2[TEXT_CACHE] = str;
      text2.nodeValue = `${str}`;
    }
  }
  function mount$1(component, options) {
    return _mount(component, options);
  }
  const listeners = /* @__PURE__ */ new Map();
  function _mount(Component, { target, anchor, props = {}, events, context, intro = true, transformError }) {
    init_operations();
    var component = void 0;
    var unmount2 = component_root(() => {
      var anchor_node = anchor ?? target.appendChild(create_text());
      boundary(
        /** @type {TemplateNode} */
        anchor_node,
        {
          pending: () => {
          }
        },
        (anchor_node2) => {
          push({});
          var ctx2 = (
            /** @type {ComponentContext} */
            component_context
          );
          if (context) ctx2.c = context;
          if (events) {
            props.$$events = events;
          }
          should_intro = intro;
          component = Component(anchor_node2, props) || {};
          should_intro = true;
          pop();
        },
        transformError
      );
      var registered_events = /* @__PURE__ */ new Set();
      var event_handle = (events2) => {
        for (var i = 0; i < events2.length; i++) {
          var event_name = events2[i];
          if (registered_events.has(event_name)) continue;
          registered_events.add(event_name);
          var passive = is_passive_event(event_name);
          for (const node of [target, document]) {
            var counts = listeners.get(node);
            if (counts === void 0) {
              counts = /* @__PURE__ */ new Map();
              listeners.set(node, counts);
            }
            var count = counts.get(event_name);
            if (count === void 0) {
              node.addEventListener(event_name, handle_event_propagation, { passive });
              counts.set(event_name, 1);
            } else {
              counts.set(event_name, count + 1);
            }
          }
        }
      };
      event_handle(array_from(all_registered_events));
      root_event_handles.add(event_handle);
      return () => {
        for (var event_name of registered_events) {
          for (const node of [target, document]) {
            var counts = (
              /** @type {Map<string, number>} */
              listeners.get(node)
            );
            var count = (
              /** @type {number} */
              counts.get(event_name)
            );
            if (--count == 0) {
              node.removeEventListener(event_name, handle_event_propagation);
              counts.delete(event_name);
              if (counts.size === 0) {
                listeners.delete(node);
              }
            } else {
              counts.set(event_name, count);
            }
          }
        }
        root_event_handles.delete(event_handle);
        if (anchor_node !== anchor) {
          anchor_node.parentNode?.removeChild(anchor_node);
        }
      };
    });
    mounted_components.set(component, unmount2);
    return component;
  }
  let mounted_components = /* @__PURE__ */ new WeakMap();
  function unmount(component, options) {
    const fn = mounted_components.get(component);
    if (fn) {
      mounted_components.delete(component);
      return fn(options);
    }
    return Promise.resolve();
  }
  class BranchManager {
    /** @type {TemplateNode} */
    anchor;
    /** @type {Map<Batch, Key>} */
    #batches = /* @__PURE__ */ new Map();
    /**
     * Map of keys to effects that are currently rendered in the DOM.
     * These effects are visible and actively part of the document tree.
     * Example:
     * ```
     * {#if condition}
     * 	foo
     * {:else}
     * 	bar
     * {/if}
     * ```
     * Can result in the entries `true->Effect` and `false->Effect`
     * @type {Map<Key, Effect>}
     */
    #onscreen = /* @__PURE__ */ new Map();
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    #offscreen = /* @__PURE__ */ new Map();
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    #outroing = /* @__PURE__ */ new Set();
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    #transition = true;
    /**
     * @param {TemplateNode} anchor
     * @param {boolean} transition
     */
    constructor(anchor, transition2 = true) {
      this.anchor = anchor;
      this.#transition = transition2;
    }
    /**
     * @param {Batch} batch
     */
    #commit = (batch) => {
      if (!this.#batches.has(batch)) return;
      var key = (
        /** @type {Key} */
        this.#batches.get(batch)
      );
      var onscreen = this.#onscreen.get(key);
      if (onscreen) {
        resume_effect(onscreen);
        this.#outroing.delete(key);
      } else {
        var offscreen = this.#offscreen.get(key);
        if (offscreen) {
          resume_effect(offscreen.effect);
          this.#onscreen.set(key, offscreen.effect);
          this.#offscreen.delete(key);
          offscreen.fragment.lastChild.remove();
          this.anchor.before(offscreen.fragment);
          onscreen = offscreen.effect;
        }
      }
      for (const [b, k] of this.#batches) {
        this.#batches.delete(b);
        if (b === batch) {
          break;
        }
        const offscreen2 = this.#offscreen.get(k);
        if (offscreen2) {
          destroy_effect(offscreen2.effect);
          this.#offscreen.delete(k);
        }
      }
      for (const [k, effect2] of this.#onscreen) {
        if (k === key || this.#outroing.has(k)) continue;
        const on_destroy = () => {
          const keys = Array.from(this.#batches.values());
          if (keys.includes(k)) {
            var fragment = document.createDocumentFragment();
            move_effect(effect2, fragment);
            fragment.append(create_text());
            this.#offscreen.set(k, { effect: effect2, fragment });
          } else {
            destroy_effect(effect2);
          }
          this.#outroing.delete(k);
          this.#onscreen.delete(k);
        };
        if (this.#transition || !onscreen) {
          this.#outroing.add(k);
          pause_effect(effect2, on_destroy, false);
        } else {
          on_destroy();
        }
      }
    };
    /**
     * @param {Batch} batch
     */
    #discard = (batch) => {
      this.#batches.delete(batch);
      const keys = Array.from(this.#batches.values());
      for (const [k, branch2] of this.#offscreen) {
        if (!keys.includes(k)) {
          destroy_effect(branch2.effect);
          this.#offscreen.delete(k);
        }
      }
    };
    /**
     *
     * @param {any} key
     * @param {null | ((target: TemplateNode) => void)} fn
     */
    ensure(key, fn) {
      var batch = (
        /** @type {Batch} */
        current_batch
      );
      var defer = should_defer_append();
      if (fn && !this.#onscreen.has(key) && !this.#offscreen.has(key)) {
        if (defer) {
          var fragment = document.createDocumentFragment();
          var target = create_text();
          fragment.append(target);
          this.#offscreen.set(key, {
            effect: branch(() => fn(target)),
            fragment
          });
        } else {
          this.#onscreen.set(
            key,
            branch(() => fn(this.anchor))
          );
        }
      }
      this.#batches.set(batch, key);
      if (defer) {
        for (const [k, effect2] of this.#onscreen) {
          if (k === key) {
            batch.unskip_effect(effect2);
          } else {
            batch.skip_effect(effect2);
          }
        }
        for (const [k, branch2] of this.#offscreen) {
          if (k === key) {
            batch.unskip_effect(branch2.effect);
          } else {
            batch.skip_effect(branch2.effect);
          }
        }
        batch.oncommit(this.#commit);
        batch.ondiscard(this.#discard);
      } else {
        this.#commit(batch);
      }
    }
  }
  function if_block(node, fn, elseif = false) {
    var branches = new BranchManager(node);
    var flags2 = elseif ? EFFECT_TRANSPARENT : 0;
    function update_branch(key, fn2) {
      branches.ensure(key, fn2);
    }
    block(() => {
      var has_branch = false;
      fn((fn2, key = 0) => {
        has_branch = true;
        update_branch(key, fn2);
      });
      if (!has_branch) {
        update_branch(-1, null);
      }
    }, flags2);
  }
  function index(_, i) {
    return i;
  }
  function pause_effects(state2, to_destroy, controlled_anchor) {
    var transitions = [];
    var length = to_destroy.length;
    var group;
    var remaining = to_destroy.length;
    for (var i = 0; i < length; i++) {
      let effect2 = to_destroy[i];
      pause_effect(
        effect2,
        () => {
          if (group) {
            group.pending.delete(effect2);
            group.done.add(effect2);
            if (group.pending.size === 0) {
              var groups = (
                /** @type {Set<EachOutroGroup>} */
                state2.outrogroups
              );
              destroy_effects(state2, array_from(group.done));
              groups.delete(group);
              if (groups.size === 0) {
                state2.outrogroups = null;
              }
            }
          } else {
            remaining -= 1;
          }
        },
        false
      );
    }
    if (remaining === 0) {
      var fast_path = transitions.length === 0 && controlled_anchor !== null;
      if (fast_path) {
        var anchor = (
          /** @type {Element} */
          controlled_anchor
        );
        var parent_node = (
          /** @type {Element} */
          anchor.parentNode
        );
        clear_text_content(parent_node);
        parent_node.append(anchor);
        state2.items.clear();
      }
      destroy_effects(state2, to_destroy, !fast_path);
    } else {
      group = {
        pending: new Set(to_destroy),
        done: /* @__PURE__ */ new Set()
      };
      (state2.outrogroups ??= /* @__PURE__ */ new Set()).add(group);
    }
  }
  function destroy_effects(state2, to_destroy, remove_dom = true) {
    var preserved_effects;
    if (state2.pending.size > 0) {
      preserved_effects = /* @__PURE__ */ new Set();
      for (const keys of state2.pending.values()) {
        for (const key of keys) {
          preserved_effects.add(
            /** @type {EachItem} */
            state2.items.get(key).e
          );
        }
      }
    }
    for (var i = 0; i < to_destroy.length; i++) {
      var e = to_destroy[i];
      if (preserved_effects?.has(e)) {
        e.f |= EFFECT_OFFSCREEN;
        const fragment = document.createDocumentFragment();
        move_effect(e, fragment);
      } else {
        destroy_effect(to_destroy[i], remove_dom);
      }
    }
  }
  var offscreen_anchor;
  function each(node, flags2, get_collection, get_key, render_fn, fallback_fn = null) {
    var anchor = node;
    var items = /* @__PURE__ */ new Map();
    var is_controlled = (flags2 & EACH_IS_CONTROLLED) !== 0;
    if (is_controlled) {
      var parent_node = (
        /** @type {Element} */
        node
      );
      anchor = parent_node.appendChild(create_text());
    }
    var fallback = null;
    var each_array = /* @__PURE__ */ derived_safe_equal(() => {
      var collection = get_collection();
      return (
        /** @type {V[]} */
        is_array(collection) ? collection : collection == null ? [] : array_from(collection)
      );
    });
    var array;
    var pending = /* @__PURE__ */ new Map();
    var first_run = true;
    function commit(batch) {
      if ((state2.effect.f & DESTROYED) !== 0) {
        return;
      }
      state2.pending.delete(batch);
      state2.fallback = fallback;
      reconcile(state2, array, anchor, flags2, get_key);
      if (fallback !== null) {
        if (array.length === 0) {
          if ((fallback.f & EFFECT_OFFSCREEN) === 0) {
            resume_effect(fallback);
          } else {
            fallback.f ^= EFFECT_OFFSCREEN;
            move(fallback, null, anchor);
          }
        } else {
          pause_effect(fallback, () => {
            fallback = null;
          });
        }
      }
    }
    function discard(batch) {
      state2.pending.delete(batch);
    }
    var effect2 = block(() => {
      array = /** @type {V[]} */
      get(each_array);
      var length = array.length;
      var keys = /* @__PURE__ */ new Set();
      var batch = (
        /** @type {Batch} */
        current_batch
      );
      var defer = should_defer_append();
      for (var index2 = 0; index2 < length; index2 += 1) {
        var value = array[index2];
        var key = get_key(value, index2);
        var item = first_run ? null : items.get(key);
        if (item) {
          if (item.v) internal_set(item.v, value);
          if (item.i) internal_set(item.i, index2);
          if (defer) {
            batch.unskip_effect(item.e);
          }
        } else {
          item = create_item(
            items,
            first_run ? anchor : offscreen_anchor ??= create_text(),
            value,
            key,
            index2,
            render_fn,
            flags2,
            get_collection
          );
          if (!first_run) {
            item.e.f |= EFFECT_OFFSCREEN;
          }
          items.set(key, item);
        }
        keys.add(key);
      }
      if (length === 0 && fallback_fn && !fallback) {
        if (first_run) {
          fallback = branch(() => fallback_fn(anchor));
        } else {
          fallback = branch(() => fallback_fn(offscreen_anchor ??= create_text()));
          fallback.f |= EFFECT_OFFSCREEN;
        }
      }
      if (length > keys.size) {
        {
          each_key_duplicate();
        }
      }
      if (!first_run) {
        pending.set(batch, keys);
        if (defer) {
          for (const [key2, item2] of items) {
            if (!keys.has(key2)) {
              batch.skip_effect(item2.e);
            }
          }
          batch.oncommit(commit);
          batch.ondiscard(discard);
        } else {
          commit(batch);
        }
      }
      get(each_array);
    });
    var state2 = { effect: effect2, items, pending, outrogroups: null, fallback };
    first_run = false;
  }
  function skip_to_branch(effect2) {
    while (effect2 !== null && (effect2.f & BRANCH_EFFECT) === 0) {
      effect2 = effect2.next;
    }
    return effect2;
  }
  function reconcile(state2, array, anchor, flags2, get_key) {
    var is_animated = (flags2 & EACH_IS_ANIMATED) !== 0;
    var length = array.length;
    var items = state2.items;
    var current = skip_to_branch(state2.effect.first);
    var seen;
    var prev = null;
    var to_animate;
    var matched = [];
    var stashed = [];
    var value;
    var key;
    var effect2;
    var i;
    if (is_animated) {
      for (i = 0; i < length; i += 1) {
        value = array[i];
        key = get_key(value, i);
        effect2 = /** @type {EachItem} */
        items.get(key).e;
        if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
          effect2.nodes?.a?.measure();
          (to_animate ??= /* @__PURE__ */ new Set()).add(effect2);
        }
      }
    }
    for (i = 0; i < length; i += 1) {
      value = array[i];
      key = get_key(value, i);
      effect2 = /** @type {EachItem} */
      items.get(key).e;
      if (state2.outrogroups !== null) {
        for (const group of state2.outrogroups) {
          group.pending.delete(effect2);
          group.done.delete(effect2);
        }
      }
      if ((effect2.f & INERT) !== 0) {
        resume_effect(effect2);
        if (is_animated) {
          effect2.nodes?.a?.unfix();
          (to_animate ??= /* @__PURE__ */ new Set()).delete(effect2);
        }
      }
      if ((effect2.f & EFFECT_OFFSCREEN) !== 0) {
        effect2.f ^= EFFECT_OFFSCREEN;
        if (effect2 === current) {
          move(effect2, null, anchor);
        } else {
          var next = prev ? prev.next : current;
          if (effect2 === state2.effect.last) {
            state2.effect.last = effect2.prev;
          }
          if (effect2.prev) effect2.prev.next = effect2.next;
          if (effect2.next) effect2.next.prev = effect2.prev;
          link(state2, prev, effect2);
          link(state2, effect2, next);
          move(effect2, next, anchor);
          prev = effect2;
          matched = [];
          stashed = [];
          current = skip_to_branch(prev.next);
          continue;
        }
      }
      if (effect2 !== current) {
        if (seen !== void 0 && seen.has(effect2)) {
          if (matched.length < stashed.length) {
            var start = stashed[0];
            var j;
            prev = start.prev;
            var a = matched[0];
            var b = matched[matched.length - 1];
            for (j = 0; j < matched.length; j += 1) {
              move(matched[j], start, anchor);
            }
            for (j = 0; j < stashed.length; j += 1) {
              seen.delete(stashed[j]);
            }
            link(state2, a.prev, b.next);
            link(state2, prev, a);
            link(state2, b, start);
            current = start;
            prev = b;
            i -= 1;
            matched = [];
            stashed = [];
          } else {
            seen.delete(effect2);
            move(effect2, current, anchor);
            link(state2, effect2.prev, effect2.next);
            link(state2, effect2, prev === null ? state2.effect.first : prev.next);
            link(state2, prev, effect2);
            prev = effect2;
          }
          continue;
        }
        matched = [];
        stashed = [];
        while (current !== null && current !== effect2) {
          (seen ??= /* @__PURE__ */ new Set()).add(current);
          stashed.push(current);
          current = skip_to_branch(current.next);
        }
        if (current === null) {
          continue;
        }
      }
      if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
        matched.push(effect2);
      }
      prev = effect2;
      current = skip_to_branch(effect2.next);
    }
    if (state2.outrogroups !== null) {
      for (const group of state2.outrogroups) {
        if (group.pending.size === 0) {
          destroy_effects(state2, array_from(group.done));
          state2.outrogroups?.delete(group);
        }
      }
      if (state2.outrogroups.size === 0) {
        state2.outrogroups = null;
      }
    }
    if (current !== null || seen !== void 0) {
      var to_destroy = [];
      if (seen !== void 0) {
        for (effect2 of seen) {
          if ((effect2.f & INERT) === 0) {
            to_destroy.push(effect2);
          }
        }
      }
      while (current !== null) {
        if ((current.f & INERT) === 0 && current !== state2.fallback) {
          to_destroy.push(current);
        }
        current = skip_to_branch(current.next);
      }
      var destroy_length = to_destroy.length;
      if (destroy_length > 0) {
        var controlled_anchor = (flags2 & EACH_IS_CONTROLLED) !== 0 && length === 0 ? anchor : null;
        if (is_animated) {
          for (i = 0; i < destroy_length; i += 1) {
            to_destroy[i].nodes?.a?.measure();
          }
          for (i = 0; i < destroy_length; i += 1) {
            to_destroy[i].nodes?.a?.fix();
          }
        }
        pause_effects(state2, to_destroy, controlled_anchor);
      }
    }
    if (is_animated) {
      queue_micro_task(() => {
        if (to_animate === void 0) return;
        for (effect2 of to_animate) {
          effect2.nodes?.a?.apply();
        }
      });
    }
  }
  function create_item(items, anchor, value, key, index2, render_fn, flags2, get_collection) {
    var v = (flags2 & EACH_ITEM_REACTIVE) !== 0 ? (flags2 & EACH_ITEM_IMMUTABLE) === 0 ? /* @__PURE__ */ mutable_source(value, false, false) : source(value) : null;
    var i = (flags2 & EACH_INDEX_REACTIVE) !== 0 ? source(index2) : null;
    return {
      v,
      i,
      e: branch(() => {
        render_fn(anchor, v ?? value, i ?? index2, get_collection);
        return () => {
          items.delete(key);
        };
      })
    };
  }
  function move(effect2, next, anchor) {
    if (!effect2.nodes) return;
    var node = effect2.nodes.start;
    var end = effect2.nodes.end;
    var dest = next && (next.f & EFFECT_OFFSCREEN) === 0 ? (
      /** @type {EffectNodes} */
      next.nodes.start
    ) : anchor;
    while (node !== null) {
      var next_node = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ get_next_sibling(node)
      );
      dest.before(node);
      if (node === end) {
        return;
      }
      node = next_node;
    }
  }
  function link(state2, prev, next) {
    if (prev === null) {
      state2.effect.first = next;
    } else {
      prev.next = next;
    }
    if (next === null) {
      state2.effect.last = prev;
    } else {
      next.prev = prev;
    }
  }
  function html(node, get_value, is_controlled = false, svg = false, mathml = false, skip_warning = false) {
    var anchor = node;
    var value = "";
    if (is_controlled) {
      var parent_node = (
        /** @type {Element} */
        node
      );
    }
    template_effect(() => {
      var effect2 = (
        /** @type {Effect} */
        active_effect
      );
      if (value === (value = get_value() ?? "")) {
        return;
      }
      if (is_controlled && true) {
        effect2.nodes = null;
        parent_node.innerHTML = /** @type {string} */
        value;
        if (value !== "") {
          assign_nodes(
            /** @type {TemplateNode} */
            /* @__PURE__ */ get_first_child(parent_node),
            /** @type {TemplateNode} */
            parent_node.lastChild
          );
        }
        return;
      }
      if (effect2.nodes !== null) {
        remove_effect_dom(
          effect2.nodes.start,
          /** @type {TemplateNode} */
          effect2.nodes.end
        );
        effect2.nodes = null;
      }
      if (value === "") return;
      var ns = svg ? NAMESPACE_SVG : mathml ? NAMESPACE_MATHML : void 0;
      var wrapper = (
        /** @type {HTMLTemplateElement | SVGElement | MathMLElement} */
        create_element(svg ? "svg" : mathml ? "math" : "template", ns)
      );
      wrapper.innerHTML = /** @type {any} */
      value;
      var node2 = svg || mathml ? wrapper : (
        /** @type {HTMLTemplateElement} */
        wrapper.content
      );
      assign_nodes(
        /** @type {TemplateNode} */
        /* @__PURE__ */ get_first_child(node2),
        /** @type {TemplateNode} */
        node2.lastChild
      );
      if (svg || mathml) {
        while (/* @__PURE__ */ get_first_child(node2)) {
          anchor.before(
            /** @type {TemplateNode} */
            /* @__PURE__ */ get_first_child(node2)
          );
        }
      } else {
        anchor.before(node2);
      }
    });
  }
  const now = () => performance.now();
  const raf = {
    // don't access requestAnimationFrame eagerly outside method
    // this allows basic testing of user code without JSDOM
    // bunder will eval and remove ternary when the user's app is built
    tick: (
      /** @param {any} _ */
      (_) => requestAnimationFrame(_)
    ),
    now: () => now(),
    tasks: /* @__PURE__ */ new Set()
  };
  function run_tasks() {
    const now2 = raf.now();
    raf.tasks.forEach((task) => {
      if (!task.c(now2)) {
        raf.tasks.delete(task);
        task.f();
      }
    });
    if (raf.tasks.size !== 0) {
      raf.tick(run_tasks);
    }
  }
  function loop(callback) {
    let task;
    if (raf.tasks.size === 0) {
      raf.tick(run_tasks);
    }
    return {
      promise: new Promise((fulfill) => {
        raf.tasks.add(task = { c: callback, f: fulfill });
      }),
      abort() {
        raf.tasks.delete(task);
      }
    };
  }
  function dispatch_event(element, type) {
    without_reactive_context(() => {
      element.dispatchEvent(new CustomEvent(type));
    });
  }
  function css_property_to_camelcase(style) {
    if (style === "float") return "cssFloat";
    if (style === "offset") return "cssOffset";
    if (style.startsWith("--")) return style;
    const parts = style.split("-");
    if (parts.length === 1) return parts[0];
    return parts[0] + parts.slice(1).map(
      /** @param {any} word */
      (word) => word[0].toUpperCase() + word.slice(1)
    ).join("");
  }
  function css_to_keyframe(css) {
    const keyframe = {};
    const parts = css.split(";");
    for (const part of parts) {
      const [property, value] = part.split(":");
      if (!property || value === void 0) break;
      const formatted_property = css_property_to_camelcase(property.trim());
      keyframe[formatted_property] = value.trim();
    }
    return keyframe;
  }
  const linear = (t) => t;
  function transition(flags2, element, get_fn, get_params) {
    var is_global = (flags2 & TRANSITION_GLOBAL) !== 0;
    var direction = "both";
    var current_options;
    var inert = element.inert;
    var overflow = element.style.overflow;
    var intro;
    var outro;
    function get_options() {
      return without_reactive_context(() => {
        return current_options ??= get_fn()(element, get_params?.() ?? /** @type {P} */
        {}, {
          direction
        });
      });
    }
    var transition2 = {
      is_global,
      in() {
        element.inert = inert;
        intro = animate(
          element,
          get_options(),
          outro,
          1,
          () => {
            dispatch_event(element, "introstart");
          },
          () => {
            dispatch_event(element, "introend");
            intro?.abort();
            intro = current_options = void 0;
            element.style.overflow = overflow;
          }
        );
      },
      out(fn) {
        element.inert = true;
        outro = animate(
          element,
          get_options(),
          intro,
          0,
          () => {
            dispatch_event(element, "outrostart");
          },
          () => {
            dispatch_event(element, "outroend");
            fn?.();
          }
        );
      },
      stop: () => {
        intro?.abort();
        outro?.abort();
      }
    };
    var e = (
      /** @type {Effect & { nodes: EffectNodes }} */
      active_effect
    );
    (e.nodes.t ??= []).push(transition2);
    if (should_intro) {
      var run2 = is_global;
      if (!run2) {
        var block2 = (
          /** @type {Effect | null} */
          e.parent
        );
        while (block2 && (block2.f & EFFECT_TRANSPARENT) !== 0) {
          while (block2 = block2.parent) {
            if ((block2.f & BLOCK_EFFECT) !== 0) break;
          }
        }
        run2 = !block2 || (block2.f & REACTION_RAN) !== 0;
      }
      if (run2) {
        effect(() => {
          untrack(() => transition2.in());
        });
      }
    }
  }
  function animate(element, options, counterpart, t2, on_begin, on_finish) {
    var is_intro = t2 === 1;
    if (is_function(options)) {
      var a;
      var aborted = false;
      queue_micro_task(() => {
        if (aborted) return;
        var o = options({ direction: is_intro ? "in" : "out" });
        a = animate(element, o, counterpart, t2, on_begin, on_finish);
      });
      return {
        abort: () => {
          aborted = true;
          a?.abort();
        },
        deactivate: () => a.deactivate(),
        reset: () => a.reset(),
        t: () => a.t()
      };
    }
    counterpart?.deactivate();
    if (!options?.duration && !options?.delay) {
      on_begin();
      on_finish();
      return {
        abort: noop,
        deactivate: noop,
        reset: noop,
        t: () => t2
      };
    }
    const { delay = 0, css, tick: tick2, easing = linear } = options;
    var keyframes = [];
    if (is_intro && counterpart === void 0) {
      if (tick2) {
        tick2(0, 1);
      }
      if (css) {
        var styles = css_to_keyframe(css(0, 1));
        keyframes.push(styles, styles);
      }
    }
    var get_t = () => 1 - t2;
    var animation = element.animate(keyframes, { duration: delay, fill: "forwards" });
    animation.onfinish = () => {
      animation.cancel();
      on_begin();
      var t1 = counterpart?.t() ?? 1 - t2;
      counterpart?.abort();
      var delta = t2 - t1;
      var duration = (
        /** @type {number} */
        options.duration * Math.abs(delta)
      );
      var keyframes2 = [];
      if (duration > 0) {
        var needs_overflow_hidden = false;
        if (css) {
          var n = Math.ceil(duration / (1e3 / 60));
          for (var i = 0; i <= n; i += 1) {
            var t = t1 + delta * easing(i / n);
            var styles2 = css_to_keyframe(css(t, 1 - t));
            keyframes2.push(styles2);
            needs_overflow_hidden ||= styles2.overflow === "hidden";
          }
        }
        if (needs_overflow_hidden) {
          element.style.overflow = "hidden";
        }
        get_t = () => {
          var time = (
            /** @type {number} */
            /** @type {globalThis.Animation} */
            animation.currentTime
          );
          return t1 + delta * easing(time / duration);
        };
        if (tick2) {
          loop(() => {
            if (animation.playState !== "running") return false;
            var t3 = get_t();
            tick2(t3, 1 - t3);
            return true;
          });
        }
      }
      animation = element.animate(keyframes2, { duration, fill: "forwards" });
      animation.onfinish = () => {
        get_t = () => t2;
        tick2?.(t2, 1 - t2);
        on_finish();
      };
    };
    return {
      abort: () => {
        if (animation) {
          animation.cancel();
          animation.effect = null;
          animation.onfinish = noop;
        }
      },
      deactivate: () => {
        on_finish = noop;
      },
      reset: () => {
        if (t2 === 0) {
          tick2?.(1, 0);
        }
      },
      t: () => get_t()
    };
  }
  function append_styles(anchor, css) {
    effect(() => {
      var root2 = anchor.getRootNode();
      var target = (
        /** @type {ShadowRoot} */
        root2.host ? (
          /** @type {ShadowRoot} */
          root2
        ) : (
          /** @type {Document} */
          root2.head ?? /** @type {Document} */
          root2.ownerDocument.head
        )
      );
      if (!target.querySelector("#" + css.hash)) {
        const style = create_element("style");
        style.id = css.hash;
        style.textContent = css.code;
        target.appendChild(style);
      }
    });
  }
  const whitespace = [..." 	\n\r\f \v\uFEFF"];
  function to_class(value, hash, directives) {
    var classname = value == null ? "" : "" + value;
    if (hash) {
      classname = classname ? classname + " " + hash : hash;
    }
    if (directives) {
      for (var key of Object.keys(directives)) {
        if (directives[key]) {
          classname = classname ? classname + " " + key : key;
        } else if (classname.length) {
          var len = key.length;
          var a = 0;
          while ((a = classname.indexOf(key, a)) >= 0) {
            var b = a + len;
            if ((a === 0 || whitespace.includes(classname[a - 1])) && (b === classname.length || whitespace.includes(classname[b]))) {
              classname = (a === 0 ? "" : classname.substring(0, a)) + classname.substring(b + 1);
            } else {
              a = b;
            }
          }
        }
      }
    }
    return classname === "" ? null : classname;
  }
  function to_style(value, styles) {
    return value == null ? null : String(value);
  }
  function set_class(dom, is_html, value, hash, prev_classes, next_classes) {
    var prev = (
      /** @type {any} */
      dom[CLASS_CACHE]
    );
    if (prev !== value || prev === void 0) {
      var next_class_name = to_class(value, hash, next_classes);
      {
        if (next_class_name == null) {
          dom.removeAttribute("class");
        } else if (is_html) {
          dom.className = next_class_name;
        } else {
          dom.setAttribute("class", next_class_name);
        }
      }
      dom[CLASS_CACHE] = value;
    } else if (next_classes && prev_classes !== next_classes) {
      for (var key in next_classes) {
        var is_present = !!next_classes[key];
        if (prev_classes == null || is_present !== !!prev_classes[key]) {
          dom.classList.toggle(key, is_present);
        }
      }
    }
    return next_classes;
  }
  function set_style(dom, value, prev_styles, next_styles) {
    var prev = (
      /** @type {any} */
      dom[STYLE_CACHE]
    );
    if (prev !== value) {
      var next_style_attr = to_style(value);
      {
        if (next_style_attr == null) {
          dom.removeAttribute("style");
        } else {
          dom.style.cssText = next_style_attr;
        }
      }
      dom[STYLE_CACHE] = value;
    }
    return next_styles;
  }
  function select_option(select, value, mounting = false) {
    if (select.multiple) {
      if (value == void 0) {
        return;
      }
      if (!is_array(value)) {
        return select_multiple_invalid_value();
      }
      for (var option of select.options) {
        option.selected = value.includes(get_option_value(option));
      }
      return;
    }
    for (option of select.options) {
      var option_value = get_option_value(option);
      if (is(option_value, value)) {
        option.selected = true;
        return;
      }
    }
    if (!mounting || value !== void 0) {
      select.selectedIndex = -1;
    }
  }
  function init_select(select) {
    var observer = new MutationObserver(() => {
      select_option(select, select.__value);
    });
    observer.observe(select, {
      // Listen to option element changes
      childList: true,
      subtree: true,
      // because of <optgroup>
      // Listen to option element value attribute changes
      // (doesn't get notified of select value changes,
      // because that property is not reflected as an attribute)
      attributes: true,
      attributeFilter: ["value"]
    });
    teardown(() => {
      observer.disconnect();
    });
  }
  function bind_select_value(select, get2, set2 = get2) {
    var batches = /* @__PURE__ */ new WeakSet();
    var mounting = true;
    listen_to_event_and_reset_event(select, "change", (is_reset) => {
      var query = is_reset ? "[selected]" : ":checked";
      var value;
      if (select.multiple) {
        value = [].map.call(select.querySelectorAll(query), get_option_value);
      } else {
        var selected_option = select.querySelector(query) ?? // will fall back to first non-disabled option if no option is selected
        select.querySelector("option:not([disabled])");
        value = selected_option && get_option_value(selected_option);
      }
      set2(value);
      select.__value = value;
      if (current_batch !== null) {
        batches.add(current_batch);
      }
    });
    effect(() => {
      var value = get2();
      if (select === document.activeElement) {
        var batch = (
          /** @type {Batch} */
          current_batch
        );
        if (batches.has(batch)) {
          return;
        }
      }
      select_option(select, value, mounting);
      if (mounting && value === void 0) {
        var selected_option = select.querySelector(":checked");
        if (selected_option !== null) {
          value = get_option_value(selected_option);
          set2(value);
        }
      }
      select.__value = value;
      mounting = false;
    });
    init_select(select);
  }
  function get_option_value(option) {
    if ("__value" in option) {
      return option.__value;
    } else {
      return option.value;
    }
  }
  const IS_CUSTOM_ELEMENT = Symbol("is custom element");
  const IS_HTML = Symbol("is html");
  const PROGRESS_TAG = IS_XHTML ? "progress" : "PROGRESS";
  function set_value(element, value) {
    var attributes = get_attributes(element);
    if (attributes.value === (attributes.value = // treat null and undefined the same for the initial value
    value ?? void 0) || // @ts-expect-error
    // `progress` elements always need their value set when it's `0`
    element.value === value && (value !== 0 || element.nodeName !== PROGRESS_TAG)) {
      return;
    }
    element.value = value ?? "";
  }
  function set_checked(element, checked) {
    var attributes = get_attributes(element);
    if (attributes.checked === (attributes.checked = // treat null and undefined the same for the initial value
    checked ?? void 0)) {
      return;
    }
    element.checked = checked;
  }
  function set_attribute(element, attribute, value, skip_warning) {
    var attributes = get_attributes(element);
    if (attributes[attribute] === (attributes[attribute] = value)) return;
    if (attribute === "loading") {
      element[LOADING_ATTR_SYMBOL] = value;
    }
    if (value == null) {
      element.removeAttribute(attribute);
    } else if (typeof value !== "string" && get_setters(element).includes(attribute)) {
      element[attribute] = value;
    } else {
      element.setAttribute(attribute, value);
    }
  }
  function get_attributes(element) {
    return (
      /** @type {Record<string | symbol, unknown>} **/
      /** @type {any} */
      element[ATTRIBUTES_CACHE] ??= {
        [IS_CUSTOM_ELEMENT]: element.nodeName.includes("-"),
        [IS_HTML]: element.namespaceURI === NAMESPACE_HTML
      }
    );
  }
  var setters_cache = /* @__PURE__ */ new Map();
  function get_setters(element) {
    var cache_key = element.getAttribute("is") || element.nodeName;
    var setters = setters_cache.get(cache_key);
    if (setters) return setters;
    setters_cache.set(cache_key, setters = []);
    var descriptors;
    var proto = element;
    var element_proto = Element.prototype;
    while (element_proto !== proto) {
      descriptors = get_descriptors(proto);
      for (var key in descriptors) {
        if (descriptors[key].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
        key !== "innerHTML" && key !== "textContent" && key !== "innerText") {
          setters.push(key);
        }
      }
      proto = get_prototype_of(proto);
    }
    return setters;
  }
  function bind_value(input, get2, set2 = get2) {
    var batches = /* @__PURE__ */ new WeakSet();
    listen_to_event_and_reset_event(input, "input", async (is_reset) => {
      var value = is_reset ? input.defaultValue : input.value;
      value = is_numberlike_input(input) ? to_number(value) : value;
      set2(value);
      if (current_batch !== null) {
        batches.add(current_batch);
      }
      await tick();
      if (value !== (value = get2())) {
        var start = input.selectionStart;
        var end = input.selectionEnd;
        var length = input.value.length;
        input.value = value ?? "";
        if (end !== null) {
          var new_length = input.value.length;
          if (start === end && end === length && new_length > length) {
            input.selectionStart = new_length;
            input.selectionEnd = new_length;
          } else {
            input.selectionStart = start;
            input.selectionEnd = Math.min(end, new_length);
          }
        }
      }
    });
    if (
      // If we are hydrating and the value has since changed,
      // then use the updated value from the input instead.
      // If defaultValue is set, then value == defaultValue
      // TODO Svelte 6: remove input.value check and set to empty string?
      untrack(get2) == null && input.value
    ) {
      set2(is_numberlike_input(input) ? to_number(input.value) : input.value);
      if (current_batch !== null) {
        batches.add(current_batch);
      }
    }
    render_effect(() => {
      var value = get2();
      if (input === document.activeElement) {
        var batch = (
          /** @type {Batch} */
          current_batch
        );
        if (batches.has(batch)) {
          return;
        }
      }
      if (is_numberlike_input(input) && value === to_number(input.value)) {
        return;
      }
      if (input.type === "date" && !value && !input.value) {
        return;
      }
      if (value !== input.value) {
        input.value = value ?? "";
      }
    });
  }
  function is_numberlike_input(input) {
    var type = input.type;
    return type === "number" || type === "range";
  }
  function to_number(value) {
    return value === "" ? null : +value;
  }
  function is_bound_this(bound_value, element_or_component) {
    return bound_value === element_or_component || bound_value?.[STATE_SYMBOL] === element_or_component;
  }
  function bind_this(element_or_component = {}, update, get_value, get_parts) {
    var component_effect = (
      /** @type {ComponentContext} */
      component_context.r
    );
    var parent = (
      /** @type {Effect} */
      active_effect
    );
    effect(() => {
      var old_parts;
      var parts;
      render_effect(() => {
        old_parts = parts;
        parts = [];
        untrack(() => {
          if (!is_bound_this(get_value(...parts), element_or_component)) {
            update(element_or_component, ...parts);
            if (old_parts && is_bound_this(get_value(...old_parts), element_or_component)) {
              update(null, ...old_parts);
            }
          }
        });
      });
      return () => {
        let p = parent;
        while (p !== component_effect && p.parent !== null && p.parent.f & DESTROYING) {
          p = p.parent;
        }
        const teardown2 = () => {
          if (parts && is_bound_this(get_value(...parts), element_or_component)) {
            update(null, ...parts);
          }
        };
        const original_teardown = p.teardown;
        p.teardown = () => {
          teardown2();
          original_teardown?.();
        };
      };
    });
    return element_or_component;
  }
  function init(immutable = false) {
    const context = (
      /** @type {ComponentContextLegacy} */
      component_context
    );
    const callbacks = context.l.u;
    if (!callbacks) return;
    let props = () => deep_read_state(context.s);
    if (immutable) {
      let version = 0;
      let prev = (
        /** @type {Record<string, any>} */
        {}
      );
      const d = /* @__PURE__ */ derived(() => {
        let changed = false;
        const props2 = context.s;
        for (const key in props2) {
          if (props2[key] !== prev[key]) {
            prev[key] = props2[key];
            changed = true;
          }
        }
        if (changed) version++;
        return version;
      });
      props = () => get(d);
    }
    if (callbacks.b.length) {
      user_pre_effect(() => {
        observe_all(context, props);
        run_all(callbacks.b);
      });
    }
    user_effect(() => {
      const fns = untrack(() => callbacks.m.map(run));
      return () => {
        for (const fn of fns) {
          if (typeof fn === "function") {
            fn();
          }
        }
      };
    });
    if (callbacks.a.length) {
      user_effect(() => {
        observe_all(context, props);
        run_all(callbacks.a);
      });
    }
  }
  function observe_all(context, props) {
    if (context.l.s) {
      for (const signal of context.l.s) get(signal);
    }
    props();
  }
  function prop(props, key, flags2, fallback) {
    var fallback_value = (
      /** @type {V} */
      fallback
    );
    var fallback_dirty = true;
    var get_fallback = () => {
      if (fallback_dirty) {
        fallback_dirty = false;
        fallback_value = /** @type {V} */
        fallback;
      }
      return fallback_value;
    };
    var initial_value;
    {
      initial_value = /** @type {V} */
      props[key];
    }
    if (initial_value === void 0 && fallback !== void 0) {
      initial_value = get_fallback();
    }
    var getter;
    {
      getter = () => {
        var value = (
          /** @type {V} */
          props[key]
        );
        if (value === void 0) return get_fallback();
        fallback_dirty = true;
        return value;
      };
    }
    {
      return getter;
    }
  }
  function onMount(fn) {
    if (component_context === null) {
      lifecycle_outside_component();
    }
    if (legacy_mode_flag && component_context.l !== null) {
      init_update_callbacks(component_context).m.push(fn);
    } else {
      user_effect(() => {
        const cleanup = untrack(fn);
        if (typeof cleanup === "function") return (
          /** @type {() => void} */
          cleanup
        );
      });
    }
  }
  function init_update_callbacks(context) {
    var l = (
      /** @type {ComponentContextLegacy} */
      context.l
    );
    return l.u ??= { a: [], b: [], m: [] };
  }
  const PUBLIC_VERSION = "5";
  if (typeof window !== "undefined") {
    ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(PUBLIC_VERSION);
  }
  const IMPERSONATE_KEY = "chatporch:impersonateAgent";
  function getImpersonatedAgent() {
    try {
      return localStorage.getItem(IMPERSONATE_KEY);
    } catch {
      return null;
    }
  }
  function adminFetch(input, init2) {
    const headers = new Headers(init2?.headers);
    const impersonate = getImpersonatedAgent();
    if (impersonate) headers.set("X-Impersonate-Agent", impersonate);
    return fetch(input, {
      ...init2,
      credentials: "include",
      headers
    });
  }
  const cookieClient = {
    mode: "cookie",
    fetch: (path, init2) => adminFetch(`/admin${path}`, init2),
    // Browser → Cloudinary direct upload, signed by the Worker.
    async uploadTriggerImage(agentKey, file) {
      const sigRes = await this.fetch(agentPath(agentKey, "/trigger-image/sign"), {
        method: "POST"
      });
      if (!sigRes.ok) throw new Error((await readError(sigRes)).error);
      const sig = await sigRes.json();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", sig.apiKey);
      fd.append("timestamp", String(sig.timestamp));
      fd.append("signature", sig.signature);
      fd.append("public_id", sig.publicId);
      fd.append("asset_folder", sig.assetFolder);
      fd.append("overwrite", "true");
      fd.append("allowed_formats", sig.allowedFormats);
      const upRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
        { method: "POST", body: fd }
      );
      if (!upRes.ok) {
        const body = await upRes.text().catch(() => "");
        throw new Error(`Upload failed: ${body || `HTTP ${upRes.status}`}`);
      }
      return (await upRes.json()).secure_url;
    },
    async removeTriggerImage(agentKey) {
      await this.fetch(agentPath(agentKey, "/trigger-image/destroy"), { method: "POST" });
    }
  };
  function createTokenClient(opts) {
    const base = `${opts.apiBase.replace(/\/+$/, "")}/api/v1`;
    const client = {
      mode: "token",
      async fetch(path, init2) {
        const headers = new Headers(init2?.headers);
        headers.set("Authorization", `Bearer ${opts.token}`);
        headers.set("X-Chatporch-Client", opts.clientVersion);
        headers.set("X-Chatporch-Site", opts.siteHost);
        const res = await fetch(`${base}${path}`, {
          ...init2,
          credentials: "omit",
          headers
        });
        if (res.status === 401) {
          opts.onUnauthorized?.("token_invalid");
        } else if (res.status === 409 || res.status === 426) {
          const err = await readError(res.clone());
          if (err.code === "site_mismatch") opts.onUnauthorized?.("site_mismatch");
          if (err.code === "upgrade_required") opts.onUpgradeRequired?.(err.error);
        }
        return res;
      },
      // The Worker stores the image, so the host can change without a
      // contract change.
      async uploadTriggerImage(agentKey, file) {
        const body = new FormData();
        body.append("file", file);
        const res = await client.fetch(agentPath(agentKey, "/trigger-image"), {
          method: "POST",
          body
        });
        if (!res.ok) throw new Error((await readError(res)).error);
        return (await res.json()).url;
      },
      async removeTriggerImage(agentKey) {
        await client.fetch(agentPath(agentKey, "/trigger-image"), { method: "DELETE" });
      }
    };
    return client;
  }
  const API_KEY = Symbol("chatporch-api");
  function provideApi(client) {
    setContext(API_KEY, client);
  }
  function useApi() {
    return getContext(API_KEY) ?? cookieClient;
  }
  function agentPath(agentKey, rest = "") {
    return `/agents/${encodeURIComponent(agentKey)}${rest}`;
  }
  async function readError(res) {
    const body = await res.json().catch(() => ({}));
    return { error: body.error ?? `HTTP ${res.status}`, code: body.code ?? null };
  }
  async function downloadFile(api, path, fallbackName) {
    const res = await api.fetch(path);
    if (!res.ok) throw new Error((await readError(res)).error);
    const disposition = res.headers.get("Content-Disposition") ?? "";
    const name = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? fallbackName;
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.hidden = true;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  let nextId = 0;
  const toasts = proxy([]);
  function toast(message, kind = "success", durationMs = 4e3) {
    const id = nextId++;
    untrack(() => toasts.push({ id, message, kind }));
    setTimeout(() => dismissToast(id), durationMs);
  }
  function dismissToast(id) {
    untrack(() => {
      const i = toasts.findIndex((t) => t.id === id);
      if (i !== -1) toasts.splice(i, 1);
    });
  }
  const autoImports = /* @__PURE__ */ new Map();
  var root$8 = /* @__PURE__ */ from_html(`<div class="muted">Loading…</div>`);
  var root_1$8 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_2$7 = /* @__PURE__ */ from_html(`<div class="auto-import svelte-18ulaw" role="status"><span class="spinner svelte-18ulaw" aria-hidden="true"></span> <div><h2 class="svelte-18ulaw">Reading your site…</h2> <p class="svelte-18ulaw"> </p> <p class="hint svelte-18ulaw"> </p></div></div>`);
  var root_3$7 = /* @__PURE__ */ from_html(`<li><a target="_blank" rel="noreferrer" class="svelte-18ulaw"> </a> </li>`);
  var root_4$6 = /* @__PURE__ */ from_html(`<div class="banner"> <ul class="link-warnings svelte-18ulaw"></ul></div>`);
  var root_5$5 = /* @__PURE__ */ from_html(`<div class="banner"> </div>`);
  var root_6$5 = /* @__PURE__ */ from_html(`<label> <input type="file" accept="application/pdf,image/*" class="svelte-18ulaw"/></label> <p class="hint svelte-18ulaw">A PDF up to 10 MB and 20 pages, or a JPG, PNG, or WebP image.</p>`, 1);
  var root_7$5 = /* @__PURE__ */ from_html(`<p class="hint svelte-18ulaw">This file was long, so the end was cut off. Upload the rest separately.</p>`);
  var root_8$4 = /* @__PURE__ */ from_html(`<p> </p>`);
  var root_9$3 = /* @__PURE__ */ from_html(`<label class="file-draft svelte-18ulaw"><span> </span> <textarea class="knowledge svelte-18ulaw" rows="14"></textarea></label> <!> <!> <div class="draft-actions svelte-18ulaw"><button type="button">Add to knowledge</button> <button type="button" class="secondary svelte-18ulaw">Discard</button></div>`, 1);
  var root_10$2 = /* @__PURE__ */ from_html(
    `<div class="import-panel svelte-18ulaw"><div class="import-head svelte-18ulaw"><h2 class="svelte-18ulaw">Build from your website</h2> <p class="svelte-18ulaw">Paste your site URL and we'll read your key pages (services, about,
          contact, FAQ) plus any linked menus or price lists, then draft the
          fields below. Blog posts and product listings are skipped. You can
          edit everything before saving.</p></div> <!> <!> <div class="import-row svelte-18ulaw"><input type="text" placeholder="yourbusiness.com" autocapitalize="off" autocomplete="off" spellcheck="false" class="svelte-18ulaw"/> <button type="button" class="secondary svelte-18ulaw"> </button></div></div> <div class="import-panel svelte-18ulaw"><div class="import-head svelte-18ulaw"><h2 class="svelte-18ulaw">Add a menu or price list</h2> <p class="svelte-18ulaw">Upload a PDF or a photo of your menu, price list, or brochure. We'll
          turn it into text you can edit, then add it to your knowledge. The
          file itself isn't kept.</p></div> <!> <!></div>`,
    1
  );
  var root_11$2 = /* @__PURE__ */ from_html(`<option> </option>`);
  var root_12$2 = /* @__PURE__ */ from_html(`<div class="starter svelte-18ulaw"><div class="starter-fields svelte-18ulaw"><input type="text" placeholder="Question"/> <textarea rows="2"></textarea> <label class="starter-widget svelte-18ulaw">Also show <select class="svelte-18ulaw"><option>Nothing</option><!><option> </option><option> </option></select></label></div> <button type="button" class="link">Remove</button></div>`);
  var root_13$2 = /* @__PURE__ */ from_html(`<section><h2>Contact requests</h2> <p>When a visitor wants someone to get back to them, the bot shows a short
      contact form in the chat and emails what they send to the addresses
      below. Separate up to 5 addresses with commas. Leave it empty to turn
      the form off.</p> <label>Lead notifications go to <input type="text" class="booking-url svelte-18ulaw" placeholder="you@yourbusiness.com" autocapitalize="off" autocomplete="off" spellcheck="false"/></label> <label>Or use your own Zoho form <input type="url" class="booking-url svelte-18ulaw" placeholder="https://forms.zohopublic.com/..." autocapitalize="off" autocomplete="off" spellcheck="false"/></label> <p class="hint">Paste your Zoho Forms public link and the chat opens that form instead,
      so requests land in Zoho. Lead emails above aren't sent while it's set.</p></section>`);
  var root_14$2 = /* @__PURE__ */ from_html(
    `<!> <!> <section><!> <div class="prompt-grid svelte-18ulaw"><label class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">You're an AI agent on the website of:</span> <input type="text" placeholder="Acme Contracting" class="svelte-18ulaw"/></label> <label class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">They are:</span> <textarea rows="3" maxlength="200" style="resize: none" placeholder="a residential remodeling contractor in Portland, Oregon" class="svelte-18ulaw"></textarea></label> <label class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">When you don't know an answer,</span> <textarea rows="2" placeholder="ask the visitor to visit example.com/contact/, call 707-505-0123 or email hi@example.com." class="svelte-18ulaw"></textarea></label> <label class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">Here's what you know about them:</span> <textarea class="knowledge svelte-18ulaw" rows="20" placeholder="# Services # Locations # Hours # FAQs"></textarea></label> <div class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">Default rules (Always applied):</span> <ul class="defaults svelte-18ulaw"><li> </li></ul></div> <label class="prompt-row svelte-18ulaw"><span class="prefix svelte-18ulaw">Other rules to follow (Optional):</span> <textarea rows="6" placeholder="Don't quote specific prices — always offer to send a free written estimate instead." class="svelte-18ulaw"></textarea></label></div></section> <section><h2>Suggested questions</h2> <p>Shown as clickable suggestions when a visitor first opens the chat. If
      you fill in a pre-written answer or pick a form to show, clicking the
      question answers instantly instead of asking the AI.</p> <!> <button type="button" class="secondary">+ Add question</button></section> <section><h2>Booking calendar</h2> <p>Paste your Calendly or Routemize scheduling link and the bot can open your calendar
      right in the chat when a visitor wants to book. Leave it empty to turn
      this off.</p> <input type="url" class="booking-url svelte-18ulaw" placeholder="https://calendly.com/your-name/30min" autocapitalize="off" autocomplete="off" spellcheck="false"/></section> <!> <div class="save-bar"><span> </span> <div class="save-actions"><button type="button" class="secondary">Reset</button> <button type="button"> </button></div></div>`,
    1
  );
  const $$css$8 = {
    hash: "svelte-18ulaw",
    code: `.auto-import.svelte-18ulaw {display:flex;align-items:start;gap:1rem;padding:1.5rem;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base-2);h2:where(.svelte-18ulaw) {margin-block:0 0.25rem;}p:where(.svelte-18ulaw) {margin-block:0;}.hint:where(.svelte-18ulaw) {margin-block-start:0.5rem;}}.spinner.svelte-18ulaw {flex-shrink:0;inline-size:1.5rem;block-size:1.5rem;margin-block-start:0.125rem;border:3px solid var(--clr-base-3);border-block-start-color:var(--clr-accent-1);border-radius:50%;\r
    animation: svelte-18ulaw-spin 0.9s linear infinite;}\r
  @keyframes svelte-18ulaw-spin {\r
    to { transform: rotate(360deg); }\r
  }.link-warnings.svelte-18ulaw {margin-block:0.5rem 0;padding-inline-start:1.25rem;& a:where(.svelte-18ulaw) {color:inherit;}}.import-panel.svelte-18ulaw {margin-block-end:1.5rem;padding:1rem;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base-2);}.import-head.svelte-18ulaw h2:where(.svelte-18ulaw) {margin:0 0 0.25rem;font-size:1rem;}.import-head.svelte-18ulaw p:where(.svelte-18ulaw) {margin:0 0 0.75rem;color:var(--clr-contrast-3);font-size:0.875rem;}.import-row.svelte-18ulaw {display:flex;flex-wrap:wrap;gap:0.5rem;}.import-row.svelte-18ulaw input:where(.svelte-18ulaw) {flex:999 1 16rem;min-width:0;background:var(--clr-field);border:1px solid var(--clr-base-3);border-radius:.25rem;padding-inline:.75rem;}.import-row.svelte-18ulaw button:where(.svelte-18ulaw) {flex:1 1 auto;white-space:nowrap;background:var(--clr-base);}.upload-btn.svelte-18ulaw {display:inline-flex;align-items:center;padding:0.5rem 1rem;border:1px solid var(--clr-base-3);border-radius:0.375rem;background:var(--clr-base);color:var(--clr-contrast);cursor:pointer;&:hover {background:var(--clr-base-2);}&.disabled {opacity:0.6;pointer-events:none;}input:where(.svelte-18ulaw) {display:none;}}.import-panel.svelte-18ulaw .hint:where(.svelte-18ulaw) {margin-block:0.5rem 0;&.over {color:var(--clr-danger-contrast);}}.file-draft.svelte-18ulaw {gap:0.25rem;font-size:0.875rem;textarea:where(.svelte-18ulaw) {background:var(--clr-field);}}.draft-actions.svelte-18ulaw {display:flex;flex-wrap:wrap;gap:0.5rem;margin-block-start:0.75rem;button.secondary:where(.svelte-18ulaw) {background:var(--clr-base);}}.prompt-grid.svelte-18ulaw {display:flex;flex-direction:column;gap:1rem;}\r
\r
  /* Each row is a flex switcher: prefix + input sit side-by-side when there's\r
     room, wrap to two stacked full-width rows when the container is too narrow.\r
     The competing flex-grow values (1 vs 999) mean the input takes essentially\r
     all the slack when side-by-side, but both fill 100% of their line when\r
     wrapped. No media queries needed. */.prompt-row.svelte-18ulaw {\r
    /* .prompt-row is a <label>, and the global label rule in app.css sets\r
       flex-direction: column. Override explicitly so flex-basis sizes the\r
       main axis (width) and wrapping happens in the inline direction. */display:flex;flex-direction:row;flex-wrap:wrap;column-gap:.75rem;row-gap:.25rem;align-items:start;.prefix:where(.svelte-18ulaw) {flex:1 1 14.25rem;max-width:100%;padding-block-start:.25rem;color:var(--clr-contrast);font-size:0.875rem;}> input:where(.svelte-18ulaw),\r
    > textarea:where(.svelte-18ulaw) {flex:999 1 16rem;min-width:0;}}textarea.knowledge.svelte-18ulaw {font-family:ui-monospace, SFMono-Regular, Menlo, monospace;font-size:0.875rem;min-height:24em;}\r
\r
  /* Read-only "Always applied" list. Flex sizing matches the inputs above\r
     so it lines up with the field column, but no border/background — it's\r
     a note, not a field. */.defaults.svelte-18ulaw {flex:999 1 16rem;min-width:0;margin:0;padding:.25rem 0 .25rem 1.125rem;color:var(--clr-contrast-3);font-size:0.875rem;list-style:disc;}.starter.svelte-18ulaw {display:flex;gap:0.5rem;padding:0.5rem;border:1px solid var(--clr-base-3);border-radius:0.375rem;margin-block-end:.75rem;}.booking-url.svelte-18ulaw {inline-size:100%;}.starter-widget.svelte-18ulaw {flex-direction:row;align-items:center;gap:0.5rem;white-space:nowrap;}.starter-widget.svelte-18ulaw select:where(.svelte-18ulaw) {width:auto;}.starter-fields.svelte-18ulaw {display:flex;flex-direction:column;gap:0.375rem;flex:1;min-width:0;}`
  };
  function SystemPrompt($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$8);
    const KNOWN_WIDGETS = ["contact", "booking"];
    let preview = prop($$props, "preview", 3, false);
    const api = useApi();
    let loaded = /* @__PURE__ */ state(null);
    let form = /* @__PURE__ */ state(null);
    let loading = /* @__PURE__ */ state(true);
    let saving = /* @__PURE__ */ state(false);
    let error = /* @__PURE__ */ state(null);
    let linkWarnings = /* @__PURE__ */ state(proxy([]));
    let importUrl = /* @__PURE__ */ state("");
    let importing = /* @__PURE__ */ state(false);
    let importError = /* @__PURE__ */ state(null);
    let importNote = /* @__PURE__ */ state(null);
    const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
    const MAX_IMAGE_EDGE = 2576;
    let transcribing = /* @__PURE__ */ state(false);
    let fileError = /* @__PURE__ */ state(null);
    let fileDraft = /* @__PURE__ */ state(null);
    user_effect(() => {
      set(importUrl, $$props.siteUrl ? bareHost($$props.siteUrl) : $$props.agentKey, true);
      set(importError, null);
      set(importNote, null);
      set(fileError, null);
      set(fileDraft, null);
      void load();
    });
    async function load() {
      set(loading, true);
      set(error, null);
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/config"));
        if (!res.ok) {
          set(error, (await readError(res)).error, true);
          return;
        }
        const json = await res.json();
        const next = pick(json.config);
        set(loaded, next, true);
        set(form, clone(next), true);
        if ($$props.siteUrl && (json.importPending || autoImports.has($$props.agentKey))) {
          void runAutoImport($$props.siteUrl);
        }
      } catch (e) {
        set(error, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(loading, false);
      }
    }
    function clone(v) {
      return JSON.parse(JSON.stringify(v));
    }
    function pick(c) {
      return {
        agentKey: c.agentKey,
        name: c.name,
        businessDescription: c.businessDescription,
        fallbackInstruction: c.fallbackInstruction,
        instructions: c.instructions,
        knowledge: c.knowledge,
        starterPrompts: c.starterPrompts,
        bookingUrl: c.bookingUrl,
        leadEmail: c.leadEmail,
        contactFormUrl: c.contactFormUrl
      };
    }
    function bareHost(url) {
      try {
        return new URL(url).host.replace(/^www\./, "");
      } catch {
        return url;
      }
    }
    function importSummary(data) {
      const n = data.pagesCrawled?.length ?? 0;
      const f = data.filesRead?.length ?? 0;
      const files = f ? ` and ${f} linked file${f === 1 ? "" : "s"} (menus, PDFs)` : "";
      return `${n} page${n === 1 ? "" : "s"} of your site${files}`;
    }
    let autoImporting = /* @__PURE__ */ state(false);
    let autoImportElapsed = /* @__PURE__ */ state(0);
    function autoImportFailed(reason) {
      return `We couldn't read your site automatically (${reason.replace(/\.$/, "")}). You can fill in the fields below yourself, or try Import again.`;
    }
    async function runAutoImport(url) {
      if (get(autoImporting)) return;
      set(autoImporting, true);
      set(importError, null);
      set(importNote, null);
      const started = Date.now();
      set(autoImportElapsed, 0);
      const timer = setInterval(
        () => {
          set(autoImportElapsed, Math.round((Date.now() - started) / 1e3), true);
        },
        1e3
      );
      const key = $$props.agentKey;
      let pending = autoImports.get(key);
      if (!pending) {
        pending = api.fetch(agentPath(key, "/import-from-url"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, apply: true })
        });
        autoImports.set(key, pending);
        void pending.catch(() => {
        }).finally(() => autoImports.delete(key));
      }
      try {
        const res = (await pending).clone();
        if (key !== $$props.agentKey) return;
        if (!res.ok) {
          set(importError, autoImportFailed((await readError(res)).error), true);
          return;
        }
        const data = await res.json();
        if (data.applied === false) {
          set(autoImporting, false);
          await load();
          return;
        }
        if (data.config) {
          const next = pick(data.config);
          set(loaded, next, true);
          set(form, clone(next), true);
        }
        set(importNote, `We read ${importSummary(data)} and saved what your bot learned below. Check it over and fix anything that's off.`);
        $$props.onChanged?.();
      } catch (e) {
        set(importError, autoImportFailed(e instanceof Error ? e.message : String(e)), true);
      } finally {
        clearInterval(timer);
        set(autoImporting, false);
      }
    }
    async function importFromSite() {
      if (!get(form) || get(importing)) return;
      const url = get(importUrl).trim();
      if (!url) {
        set(importError, "Enter your website URL first.");
        return;
      }
      set(importing, true);
      set(importError, null);
      set(importNote, null);
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/import-from-url"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          set(importError, data.error ?? `HTTP ${res.status}`, true);
          return;
        }
        if (data.name && !get(form).name?.trim()) get(form).name = data.name;
        if (data.businessDescription && !get(form).businessDescription?.trim()) {
          get(form).businessDescription = data.businessDescription;
        }
        const hasKnowledge = !!get(form).knowledge?.trim();
        if (data.knowledge && (!hasKnowledge || confirm("Replace your current knowledge with the version imported from your site?"))) {
          get(form).knowledge = data.knowledge;
        }
        set(importNote, `Drafted from ${importSummary(data)}. Review the fields below, then click Save.` + (data.truncated ? " (Trimmed to fit your plan's knowledge limit.)" : ""));
        toast("Draft ready — review and save.");
      } catch (e) {
        set(importError, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(importing, false);
      }
    }
    async function prepareUpload(file) {
      if (isPdfFile(file)) return file;
      let bmp;
      try {
        bmp = await createImageBitmap(file);
      } catch {
        throw new Error("We can't open that image here. Save it as a JPG or PNG and try again.");
      }
      const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bmp.width, bmp.height));
      const keepAsIs = scale === 1 && file.size <= 4 * 1024 * 1024 && ["image/jpeg", "image/png", "image/webp"].includes(file.type);
      if (keepAsIs) {
        bmp.close();
        return file;
      }
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      const ctx2 = canvas.getContext("2d");
      ctx2.fillStyle = "#fff";
      ctx2.fillRect(0, 0, canvas.width, canvas.height);
      ctx2.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
      const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88));
      if (!blob) throw new Error("We couldn't process that image. Try a different file.");
      return blob;
    }
    function isPdfFile(file) {
      return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    }
    async function onKnowledgeFile(e) {
      const input = e.currentTarget;
      const file = input.files?.[0];
      input.value = "";
      if (!file || get(transcribing)) return;
      set(fileError, null);
      const isPdf = isPdfFile(file);
      if (!isPdf && !file.type.startsWith("image/")) {
        set(fileError, "Upload a PDF or an image (JPG, PNG, or WebP).");
        return;
      }
      if (isPdf && file.size > MAX_UPLOAD_BYTES) {
        set(fileError, `That PDF is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.`);
        return;
      }
      set(transcribing, true);
      try {
        const blob = await prepareUpload(file);
        const body = new FormData();
        body.append("file", blob, file.name);
        const res = await api.fetch(agentPath($$props.agentKey, "/transcribe-file"), { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.text) {
          set(fileError, data.error ?? `HTTP ${res.status}`, true);
          return;
        }
        set(
          fileDraft,
          {
            name: file.name,
            text: data.text,
            truncated: !!data.truncated,
            capKB: data.knowledgeCapKB ?? 0
          },
          true
        );
      } catch (e2) {
        set(fileError, e2 instanceof Error ? e2.message : String(e2), true);
      } finally {
        set(transcribing, false);
      }
    }
    const utf8 = new TextEncoder();
    let draftTotalKB = /* @__PURE__ */ user_derived(() => {
      if (!get(fileDraft) || !get(form)) return 0;
      const joined = `${get(form).knowledge?.trim() ?? ""}

${get(fileDraft).text.trim()}`;
      return utf8.encode(joined).length / 1024;
    });
    function addDraftToKnowledge() {
      if (!get(fileDraft) || !get(form)) return;
      const current = get(form).knowledge?.trimEnd() ?? "";
      get(form).knowledge = (current ? `${current}

` : "") + get(fileDraft).text.trim();
      set(fileDraft, null);
      toast("Added to knowledge. Click Save to keep it.");
    }
    function buildPatch() {
      if (!get(loaded) || !get(form)) return {};
      const patch = {};
      const keys = [
        "name",
        "businessDescription",
        "fallbackInstruction",
        "instructions",
        "knowledge",
        "starterPrompts",
        "bookingUrl",
        "leadEmail",
        "contactFormUrl"
      ];
      for (const k of keys) {
        if (JSON.stringify(get(loaded)[k]) !== JSON.stringify(get(form)[k])) {
          patch[k] = get(form)[k];
        }
      }
      return patch;
    }
    let dirty = /* @__PURE__ */ user_derived(() => Object.keys(buildPatch()).length > 0);
    async function save() {
      if (!get(form) || get(saving)) return;
      const patch = buildPatch();
      if (Object.keys(patch).length === 0) return;
      set(saving, true);
      set(error, null);
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/config"), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch)
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          set(error, body.error ?? `HTTP ${res.status}`, true);
          return;
        }
        const next = body;
        set(linkWarnings, next.linkWarnings ?? [], true);
        const merged = pick(next.config);
        set(loaded, merged, true);
        set(form, clone(merged), true);
        toast("Saved.");
        $$props.onChanged?.();
      } catch (e) {
        set(error, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(saving, false);
      }
    }
    function reset() {
      if (!get(loaded)) return;
      set(form, clone(get(loaded)), true);
      set(error, null);
      set(linkWarnings, [], true);
    }
    function addStarter() {
      if (!get(form)) return;
      get(form).starterPrompts = [...get(form).starterPrompts, { q: "" }];
    }
    function removeStarter(i) {
      if (!get(form)) return;
      get(form).starterPrompts = get(form).starterPrompts.filter((_, j) => j !== i);
    }
    var fragment = comment();
    var node = first_child(fragment);
    {
      var consequent = ($$anchor2) => {
        var div = root$8();
        append($$anchor2, div);
      };
      var consequent_1 = ($$anchor2) => {
        var div_1 = root_1$8();
        var text2 = child(div_1);
        template_effect(() => set_text(text2, get(error)));
        append($$anchor2, div_1);
      };
      var consequent_2 = ($$anchor2) => {
        var div_2 = root_2$7();
        var div_3 = sibling(child(div_2), 2);
        var p = sibling(child(div_3), 2);
        var text_1 = child(p);
        var p_1 = sibling(p, 2);
        var text_2 = child(p_1);
        template_effect(() => {
          set_text(text_1, `We're reading the key pages of ${get(importUrl) ?? ""} and writing down what your
        bot should know. This usually takes about a minute. You can switch tabs
        while it works.`);
          set_text(text_2, `${get(autoImportElapsed) ?? ""}s`);
        });
        append($$anchor2, div_2);
      };
      var consequent_14 = ($$anchor2) => {
        var fragment_1 = root_14$2();
        var node_1 = first_child(fragment_1);
        {
          var consequent_3 = ($$anchor3) => {
            var div_4 = root_1$8();
            var text_3 = child(div_4);
            template_effect(() => set_text(text_3, get(error)));
            append($$anchor3, div_4);
          };
          if_block(node_1, ($$render) => {
            if (get(error)) $$render(consequent_3);
          });
        }
        var node_2 = sibling(node_1, 2);
        {
          var consequent_4 = ($$anchor3) => {
            var div_5 = root_4$6();
            var text_4 = child(div_5);
            var ul = sibling(text_4);
            each(ul, 21, () => get(linkWarnings), (w) => w.url, ($$anchor4, w) => {
              var li = root_3$7();
              var a = child(li);
              var text_5 = child(a);
              var text_6 = sibling(a);
              template_effect(() => {
                set_attribute(a, "href", get(w).url);
                set_text(text_5, get(w).url);
                set_text(text_6, ` ${get(w).reason ?? ""}`);
              });
              append($$anchor4, li);
            });
            template_effect(() => set_text(text_4, `Saved, but ${get(linkWarnings).length === 1 ? "a link" : `${get(linkWarnings).length} links`}
      in your text ${get(linkWarnings).length === 1 ? "looks" : "look"} dead — the bot
      will send ${get(linkWarnings).length === 1 ? "it" : "them"} to visitors as-is: `));
            append($$anchor3, div_5);
          };
          if_block(node_2, ($$render) => {
            if (get(linkWarnings).length > 0) $$render(consequent_4);
          });
        }
        var section = sibling(node_2, 2);
        var node_3 = child(section);
        {
          var consequent_11 = ($$anchor3) => {
            var fragment_2 = root_10$2();
            var div_6 = first_child(fragment_2);
            var node_4 = sibling(child(div_6), 2);
            {
              var consequent_5 = ($$anchor4) => {
                var div_7 = root_1$8();
                var text_7 = child(div_7);
                template_effect(() => set_text(text_7, get(importError)));
                append($$anchor4, div_7);
              };
              if_block(node_4, ($$render) => {
                if (get(importError)) $$render(consequent_5);
              });
            }
            var node_5 = sibling(node_4, 2);
            {
              var consequent_6 = ($$anchor4) => {
                var div_8 = root_5$5();
                var text_8 = child(div_8);
                template_effect(() => set_text(text_8, get(importNote)));
                append($$anchor4, div_8);
              };
              if_block(node_5, ($$render) => {
                if (get(importNote)) $$render(consequent_6);
              });
            }
            var div_9 = sibling(node_5, 2);
            var input_1 = child(div_9);
            var button = sibling(input_1, 2);
            var text_9 = child(button);
            var div_10 = sibling(div_6, 2);
            var node_6 = sibling(child(div_10), 2);
            {
              var consequent_7 = ($$anchor4) => {
                var div_11 = root_1$8();
                var text_10 = child(div_11);
                template_effect(() => set_text(text_10, get(fileError)));
                append($$anchor4, div_11);
              };
              if_block(node_6, ($$render) => {
                if (get(fileError)) $$render(consequent_7);
              });
            }
            var node_7 = sibling(node_6, 2);
            {
              var consequent_8 = ($$anchor4) => {
                var fragment_3 = root_6$5();
                var label = first_child(fragment_3);
                let classes;
                var text_11 = child(label);
                var input_2 = sibling(text_11);
                template_effect(() => {
                  classes = set_class(label, 1, "upload-btn svelte-18ulaw", null, classes, { disabled: get(transcribing) });
                  set_text(text_11, `${get(transcribing) ? "Reading your file…" : "Choose a file"} `);
                  input_2.disabled = get(transcribing);
                });
                delegated("change", input_2, onKnowledgeFile);
                append($$anchor4, fragment_3);
              };
              var alternate = ($$anchor4) => {
                var fragment_4 = root_9$3();
                var label_1 = first_child(fragment_4);
                var span = child(label_1);
                var text_12 = child(span);
                var textarea = sibling(span, 2);
                var node_8 = sibling(label_1, 2);
                {
                  var consequent_9 = ($$anchor5) => {
                    var p_2 = root_7$5();
                    append($$anchor5, p_2);
                  };
                  if_block(node_8, ($$render) => {
                    if (get(fileDraft).truncated) $$render(consequent_9);
                  });
                }
                var node_9 = sibling(node_8, 2);
                {
                  var consequent_10 = ($$anchor5) => {
                    var p_3 = root_8$4();
                    let classes_1;
                    var text_13 = child(p_3);
                    template_effect(
                      ($0) => {
                        classes_1 = set_class(p_3, 1, "hint svelte-18ulaw", null, classes_1, { over: get(draftTotalKB) > get(fileDraft).capKB });
                        set_text(text_13, `With this added, your knowledge is ${$0 ?? ""} KB of your
            ${get(fileDraft).capKB ?? ""} KB limit.${get(draftTotalKB) > get(fileDraft).capKB ? " Trim it down before saving." : ""}`);
                      },
                      [() => get(draftTotalKB).toFixed(1)]
                    );
                    append($$anchor5, p_3);
                  };
                  if_block(node_9, ($$render) => {
                    if (get(fileDraft).capKB) $$render(consequent_10);
                  });
                }
                var div_12 = sibling(node_9, 2);
                var button_1 = child(div_12);
                var button_2 = sibling(button_1, 2);
                template_effect(() => set_text(text_12, `Text from ${get(fileDraft).name ?? ""}. Check the prices before adding it.`));
                bind_value(textarea, () => get(fileDraft).text, ($$value) => get(fileDraft).text = $$value);
                delegated("click", button_1, addDraftToKnowledge);
                delegated("click", button_2, () => set(fileDraft, null));
                append($$anchor4, fragment_4);
              };
              if_block(node_7, ($$render) => {
                if (!get(fileDraft)) $$render(consequent_8);
                else $$render(alternate, -1);
              });
            }
            template_effect(() => {
              input_1.disabled = get(importing);
              button.disabled = get(importing);
              set_text(text_9, get(importing) ? "Reading your site…" : "Import");
            });
            bind_value(input_1, () => get(importUrl), ($$value) => set(importUrl, $$value));
            delegated("click", button, importFromSite);
            append($$anchor3, fragment_2);
          };
          if_block(node_3, ($$render) => {
            if (!preview()) $$render(consequent_11);
          });
        }
        var div_13 = sibling(node_3, 2);
        var label_2 = child(div_13);
        var input_3 = sibling(child(label_2), 2);
        var label_3 = sibling(label_2, 2);
        var textarea_1 = sibling(child(label_3), 2);
        var label_4 = sibling(label_3, 2);
        var textarea_2 = sibling(child(label_4), 2);
        var label_5 = sibling(label_4, 2);
        var textarea_3 = sibling(child(label_5), 2);
        var div_14 = sibling(label_5, 2);
        var ul_1 = sibling(child(div_14), 2);
        var li_1 = child(ul_1);
        var text_14 = child(li_1);
        var label_6 = sibling(div_14, 2);
        var textarea_4 = sibling(child(label_6), 2);
        var section_1 = sibling(section, 2);
        var node_10 = sibling(child(section_1), 4);
        each(node_10, 17, () => get(form).starterPrompts, index, ($$anchor3, starter, i) => {
          var div_15 = root_12$2();
          var div_16 = child(div_15);
          var input_4 = child(div_16);
          var textarea_5 = sibling(input_4, 2);
          var label_7 = sibling(textarea_5, 2);
          var select = sibling(child(label_7));
          var option = child(select);
          option.value = option.__value = "";
          var node_11 = sibling(option);
          {
            var consequent_12 = ($$anchor4) => {
              var option_1 = root_11$2();
              var text_15 = child(option_1);
              var option_1_value = {};
              template_effect(() => {
                set_text(text_15, get(starter).widget);
                if (option_1_value !== (option_1_value = get(starter).widget)) {
                  option_1.value = (option_1.__value = get(starter).widget) ?? "";
                }
              });
              append($$anchor4, option_1);
            };
            var d = /* @__PURE__ */ user_derived(() => get(starter).widget && !KNOWN_WIDGETS.includes(get(starter).widget));
            if_block(node_11, ($$render) => {
              if (get(d)) $$render(consequent_12);
            });
          }
          var option_2 = sibling(node_11);
          var text_16 = child(option_2);
          option_2.value = option_2.__value = "contact";
          var option_3 = sibling(option_2);
          var text_17 = child(option_3);
          option_3.value = option_3.__value = "booking";
          var select_value;
          init_select(select);
          var button_3 = sibling(div_16, 2);
          template_effect(() => {
            set_value(input_4, get(starter).q);
            set_attribute(textarea_5, "placeholder", get(starter).widget ? "Line shown above it (optional) — leave empty for a default line." : "Pre-written answer (optional) — leave empty to let the bot answer.");
            set_value(textarea_5, get(starter).a ?? "");
            option_2.disabled = !get(form).leadEmail && !get(form).contactFormUrl && get(starter).widget !== "contact";
            set_text(text_16, `Contact form${get(form).leadEmail || get(form).contactFormUrl ? "" : " (add a lead email below)"}`);
            option_3.disabled = !get(form).bookingUrl && get(starter).widget !== "booking";
            set_text(text_17, `Booking calendar${get(form).bookingUrl ? "" : " (add a booking link below)"}`);
            if (select_value !== (select_value = get(starter).widget ?? "")) {
              select.value = (select.__value = get(starter).widget ?? "") ?? "", select_option(select, get(starter).widget ?? "");
            }
          });
          delegated("input", input_4, (e) => get(form).starterPrompts[i].q = e.currentTarget.value);
          delegated("input", textarea_5, (e) => {
            const v = e.currentTarget.value;
            if (v) get(form).starterPrompts[i].a = v;
            else delete get(form).starterPrompts[i].a;
            get(form).starterPrompts = [...get(form).starterPrompts];
          });
          delegated("change", select, (e) => {
            const v = e.currentTarget.value;
            if (v) get(form).starterPrompts[i].widget = v;
            else delete get(form).starterPrompts[i].widget;
            get(form).starterPrompts = [...get(form).starterPrompts];
          });
          delegated("click", button_3, () => removeStarter(i));
          append($$anchor3, div_15);
        });
        var button_4 = sibling(node_10, 2);
        var section_2 = sibling(section_1, 2);
        var input_5 = sibling(child(section_2), 4);
        var node_12 = sibling(section_2, 2);
        {
          var consequent_13 = ($$anchor3) => {
            var section_3 = root_13$2();
            var label_8 = sibling(child(section_3), 4);
            var input_6 = sibling(child(label_8));
            var label_9 = sibling(label_8, 2);
            var input_7 = sibling(child(label_9));
            template_effect(() => {
              set_value(input_6, get(form).leadEmail ?? "");
              set_value(input_7, get(form).contactFormUrl ?? "");
            });
            delegated("input", input_6, (e) => get(form).leadEmail = e.currentTarget.value.trim() || null);
            delegated("input", input_7, (e) => get(form).contactFormUrl = e.currentTarget.value.trim() || null);
            append($$anchor3, section_3);
          };
          if_block(node_12, ($$render) => {
            if (!preview()) $$render(consequent_13);
          });
        }
        var div_17 = sibling(node_12, 2);
        var span_1 = child(div_17);
        let classes_2;
        var text_18 = child(span_1);
        var div_18 = sibling(span_1, 2);
        var button_5 = child(div_18);
        var button_6 = sibling(button_5, 2);
        var text_19 = child(button_6);
        template_effect(
          ($0) => {
            set_value(input_3, get(form).name ?? "");
            set_value(textarea_2, get(form).fallbackInstruction ?? "");
            set_value(textarea_3, get(form).knowledge ?? "");
            set_text(text_14, `For off-topic questions, politely decline and offer to help with ${$0 ?? ""} questions instead.`);
            set_value(textarea_4, get(form).instructions ?? "");
            set_value(input_5, get(form).bookingUrl ?? "");
            classes_2 = set_class(span_1, 1, "dirty", null, classes_2, { active: get(dirty) });
            set_text(text_18, get(dirty) ? "Unsaved changes" : "No changes");
            button_5.disabled = !get(dirty) || get(saving);
            button_6.disabled = !get(dirty) || get(saving);
            set_text(text_19, get(saving) ? "Saving…" : "Save");
          },
          [() => get(form).name?.trim() || "the business"]
        );
        delegated("input", input_3, (e) => get(form).name = e.currentTarget.value || null);
        bind_value(textarea_1, () => get(form).businessDescription, ($$value) => get(form).businessDescription = $$value);
        delegated("input", textarea_2, (e) => get(form).fallbackInstruction = e.currentTarget.value);
        delegated("input", textarea_3, (e) => get(form).knowledge = e.currentTarget.value);
        delegated("input", textarea_4, (e) => get(form).instructions = e.currentTarget.value);
        delegated("click", button_4, addStarter);
        delegated("input", input_5, (e) => get(form).bookingUrl = e.currentTarget.value.trim() || null);
        delegated("click", button_5, reset);
        delegated("click", button_6, save);
        append($$anchor2, fragment_1);
      };
      if_block(node, ($$render) => {
        if (get(loading)) $$render(consequent);
        else if (get(error) && !get(loaded)) $$render(consequent_1, 1);
        else if (get(autoImporting)) $$render(consequent_2, 2);
        else if (get(form) && get(loaded)) $$render(consequent_14, 3);
      });
    }
    append($$anchor, fragment);
    pop();
  }
  delegate(["click", "change", "input"]);
  const AA = 4.5;
  function accentContrastVars(el) {
    const vars = { "--_on-accent": "", "--_on-accent-2": "", "--_accent-ink": "" };
    const accent = resolve(el, "--_accent-1");
    const accent2 = resolve(el, "--_accent-2");
    const base = resolve(el, "--_base");
    const base2 = resolve(el, "--_base-2");
    const contrast = resolve(el, "--_contrast");
    if (!accent || !accent2 || !base || !base2 || !contrast) return vars;
    if (worse(accent, base, contrast)) vars["--_on-accent"] = "var(--_contrast)";
    if (worse(accent2, contrast, base)) vars["--_on-accent-2"] = "var(--_base)";
    const inkOk = (c) => Math.min(ratio(c, base), ratio(c, base2)) >= AA;
    if (!inkOk(accent)) {
      for (let p = 10; p <= 100; p += 10) {
        if (inkOk(mix(accent, contrast, p / 100))) {
          vars["--_accent-ink"] = `color-mix(in srgb, var(--_accent-1), var(--_contrast) ${p}%)`;
          break;
        }
      }
    }
    return vars;
  }
  let ctx;
  function resolve(el, cssVar) {
    const probe = document.createElement("span");
    probe.style.cssText = `display:none;color:var(${cssVar})`;
    el.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    ctx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
  }
  function worse(bg, text2, alt) {
    const current = ratio(bg, text2);
    return current < AA && ratio(bg, alt) > current;
  }
  function mix(a, b, t) {
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  function luminance(c) {
    const [r, g, b] = c.map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function ratio(a, b) {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  var root$7 = /* @__PURE__ */ from_html(`<button type="button" class="trigger-image svelte-rh8wx" aria-label="Ask AI"><img alt="" class="svelte-rh8wx"/></button>`);
  var root_1$7 = /* @__PURE__ */ from_html(`<button type="button" class="trigger-floating svelte-rh8wx"><svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-rh8wx"><path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" fill="currentColor"></path></svg> <span> </span></button>`);
  var root_2$6 = /* @__PURE__ */ from_html(`<img class="title-avatar svelte-rh8wx" alt=""/>`);
  var root_3$6 = /* @__PURE__ */ from_html(`<span class="branding svelte-rh8wx">Powered by <strong class="svelte-rh8wx">Chatporch</strong></span>`);
  var root_4$5 = /* @__PURE__ */ from_html(`<aside class="preview svelte-rh8wx" inert=""><h3 class="svelte-rh8wx">Preview</h3> <div class="block svelte-rh8wx"><p class="block-label svelte-rh8wx">Trigger button</p> <div class="trigger-stage svelte-rh8wx"><!></div></div> <div class="block svelte-rh8wx"><p class="block-label svelte-rh8wx">Chat window</p> <div class="dialog svelte-rh8wx"><header class="header svelte-rh8wx"><span class="title svelte-rh8wx"><!> </span> <div class="actions svelte-rh8wx"><button type="button" class="icon-btn svelte-rh8wx" aria-label="New chat"><svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-rh8wx"><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"></path><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"></path></svg></button> <button type="button" class="icon-btn svelte-rh8wx" aria-label="Hide chat"><svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-rh8wx"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path></svg></button></div></header> <div class="messages svelte-rh8wx"><div class="message message-assistant svelte-rh8wx">Hi! How can I help?</div> <div class="message message-user svelte-rh8wx">What are your hours?</div> <div class="message message-assistant svelte-rh8wx">We're open Mon–Fri, 9am to 6pm. See our <a href="https://example.com/contact" class="svelte-rh8wx">contact page</a>.</div></div> <div class="starters svelte-rh8wx"><button type="button" class="starter svelte-rh8wx">Pricing?</button> <button type="button" class="starter svelte-rh8wx">Get a quote</button></div> <form class="form svelte-rh8wx"><input class="input svelte-rh8wx" placeholder="Type your question..." disabled=""/> <button type="button" class="send svelte-rh8wx" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true" class="svelte-rh8wx"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"></path></svg></button></form> <!></div></div></aside>`);
  const $$css$7 = {
    hash: "svelte-rh8wx",
    code: "\n  /*\n   * ⚠️ Most of the CSS below mirrors client/src/trigger.css and\n   * client/src/dialog.css. When you tweak padding/radius/colors there,\n   * tweak them here too. The internal --_ aliases match the widget's\n   * naming so the override flow is identical (empty form value → var\n   * stays unset → widget HWB fallback kicks in).\n   *\n   * One intentional deviation: dialog is sized smaller (22rem × 28rem)\n   * to fit the sidebar column. Real widget is min(100vw-2rem, 32rem) ×\n   * min(80vh, 36rem).\n   *\n   * Palette is the WIDGET's hardcoded HWB defaults — the same values the\n   * real widget renders on a host site with no --clr-* tokens defined.\n   * That makes the preview an honest \"no-customization baseline\" rather\n   * than borrowing the dashboard's orange palette. On a real customer\n   * site the widget inherits --clr-* from the host (and is overridden\n   * by anything the customer sets in this form on top); we can't read\n   * the host site's CSS from here, so the un-themed baseline is the most\n   * faithful thing we can show.\n   */.preview.svelte-rh8wx {\n    /* ⚠️ SYNC: these HWB values mirror the :host { var(--clr-*, ...) }\n       fallbacks in client/src/dialog.css. Same values also duplicated in\n       WIDGET_DEFAULTS in Appearance.svelte so the form's color swatches\n       resolve to the same colors the preview renders. Update all three\n       together if the widget's hardcoded fallbacks ever change. */--_base: hwb(0 97% 3%);--_base-2: hwb(218 91% 5%);--_base-3: hwb(0 84% 16%);--_contrast: hwb(0 11% 89%);--_contrast-3: hwb(0 33% 67%);--_accent-1: hwb(231 13% 0%);--_accent-2: hwb(201 57% 0%);--_on-accent: var(--_base);--_on-accent-2: var(--_contrast);--_accent-ink: var(--_accent-1);position:sticky;top:1rem;align-self:flex-start;width:100%;max-width:24rem;padding:1rem;\n    /* Chrome (wrapper border/background/heading) uses dashboard --clr-*\n       so the preview pane blends with the surrounding editor. Only the\n       widget content inside uses widget defaults. */border:1px solid var(--clr-base-3);border-radius:0.75rem;background:var(--clr-base-2);}.preview.svelte-rh8wx h3:where(.svelte-rh8wx) {margin:0 0 0.75rem;font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--clr-contrast-3);}.block.svelte-rh8wx {margin-block-end:1rem;&:last-child {margin-block-end:0;}}.block-label.svelte-rh8wx {margin:0 0 0.5rem;font-size:0.75rem;color:var(--clr-contrast-3);}\n\n  /* The stage just gives the trigger button room to render with shadow + the\n     small hover transform without clipping. Not part of the real widget.\n     Background uses --_base (widget default) so the trigger pill is shown\n     against the same neutral surface a host site without --clr-* tokens\n     would render against. Border stays dashboard --clr-base-3 because it's\n     editor chrome — a hint that this is a preview, not real content. */.trigger-stage.svelte-rh8wx {display:flex;justify-content:center;align-items:center;padding:1rem;border:1px dashed var(--clr-base-3);border-radius:0.5rem;background:var(--_base);min-height:5rem;}\n\n  /* -------- TRIGGER — mirrors client/src/trigger.css -------- */.trigger-floating.svelte-rh8wx {\n    /* No `position: fixed` here — we render inline inside the preview stage.\n       Everything else matches .trigger-floating in trigger.css. */display:inline-flex;align-items:center;gap:0.5rem;padding:0.375rem 1.25rem 0.375rem 1rem;border-radius:12px;background:var(--_trigger-bg, var(--_contrast));color:var(--_trigger-fg, var(--_base));border:none;font:inherit;font-size:0.9375rem;font-weight:500;box-shadow:0 12px 28px -8px rgba(0, 0, 0, 0.35);cursor:default;& svg:where(.svelte-rh8wx) {width:1.125rem;height:1.125rem;}}.trigger-image.svelte-rh8wx {background:transparent;border:none;padding:0;border-radius:0;box-shadow:none;color:inherit;cursor:default;& img:where(.svelte-rh8wx) {display:block;width:64px;height:64px;border-radius:50%;object-fit:cover;}}\n\n  /* -------- DIALOG — mirrors client/src/dialog.css -------- */.dialog.svelte-rh8wx {display:flex;flex-direction:column;width:100%;height:28rem;background:var(--_base);color:var(--_contrast);border:1px solid var(--_base-3);border-radius:16px;overflow:hidden;box-shadow:0 24px 48px -16px rgba(0, 0, 0, 0.25);font-size:0.875rem;}.header.svelte-rh8wx {display:flex;align-items:center;justify-content:space-between;padding:0.875rem 1.25rem;border-bottom:1px solid var(--_base-3);flex-shrink:0;}.title.svelte-rh8wx {display:flex;align-items:center;gap:0.5rem;font-weight:600;\n\n    /* Accent dot. Hidden when the title contains an avatar image — mirrors\n       the `:has(.title-avatar)::before { display: none }` rule. */&::before {content:\"\";width:0.5rem;height:0.5rem;border-radius:50%;background:var(--_accent-1);}&:has(.title-avatar:where(.svelte-rh8wx))::before {display:none;}}.title-avatar.svelte-rh8wx {width:32px;height:32px;border-radius:50%;object-fit:cover;}.actions.svelte-rh8wx {display:flex;align-items:center;gap:0.25rem;}.icon-btn.svelte-rh8wx {background:none;border:none;padding:0.375rem;border-radius:8px;color:var(--_contrast);cursor:default;display:grid;place-items:center;& svg:where(.svelte-rh8wx) {width:1rem;height:1rem;}}.messages.svelte-rh8wx {flex:1;overflow-y:auto;padding:0.875rem 1rem;display:flex;flex-direction:column;gap:0.625rem;}.message.svelte-rh8wx {max-width:85%;padding:0.5rem 0.75rem;border-radius:12px;font-size:0.8125rem;line-height:1.4;}.message-user.svelte-rh8wx {align-self:flex-end;background:var(--_accent-2);color:var(--_on-accent-2);}.message-assistant.svelte-rh8wx {align-self:flex-start;background:var(--_base-2);color:var(--_contrast);}\n\n  /* Mirrors .message a in client/src/dialog.css. font-weight: inherit\n     fights off the dashboard's global `div a { font-weight: 500 }` rule\n     (in global.css) — the real widget's links render at normal weight. */.message.svelte-rh8wx a:where(.svelte-rh8wx) {color:var(--_accent-ink);text-underline-offset:2px;font-weight:inherit;}.starters.svelte-rh8wx {display:flex;flex-wrap:wrap;gap:0.375rem;padding:0 1rem 0.625rem;}.starter.svelte-rh8wx {border:1px solid var(--_base-3);background:var(--_base-2);color:var(--_contrast);padding:0.25rem 0.625rem;border-radius:999px;font:inherit;font-size:0.75rem;cursor:default;}.form.svelte-rh8wx {display:flex;\n    /* The dashboard's global `form { flex-direction: column }` rule (in\n       app.css) leaks into this preview — the real widget renders inside\n       a shadow root where that rule can't reach. Reset it explicitly so\n       send button sits to the right of the input, matching the live widget. */flex-direction:row;gap:0.5rem;align-items:flex-end;padding:0.625rem 0.875rem 0.875rem;border-top:1px solid var(--_base-3);flex-shrink:0;margin:0;}.input.svelte-rh8wx {flex:1;border:1px solid var(--_base-3);border-radius:12px;background:var(--_base);color:var(--_contrast-3);padding:0.5rem 0.75rem;font:inherit;font-size:0.8125rem;width:auto;cursor:default;}.send.svelte-rh8wx {flex-shrink:0;width:2.25rem;height:2.25rem;background:var(--_accent-1);color:var(--_on-accent);border:none;border-radius:12px;display:grid;place-items:center;padding:0;cursor:default;& svg:where(.svelte-rh8wx) {width:1rem;height:1rem;}}\n\n  /* Mirrors .branding in client/src/dialog.css (smaller, like the rest of\n     the preview). Negative margin eats into the form's bottom padding the\n     same way the real widget does. */.branding.svelte-rh8wx {flex-shrink:0;margin-top:-0.375rem;text-align:center;padding:0 1rem 0.5rem;font-size:0.625rem;color:var(--_contrast-3);& strong:where(.svelte-rh8wx) {font-weight:600;}}"
  };
  function AppearancePreview($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$7);
    let styleVars = /* @__PURE__ */ user_derived(() => [
      $$props.triggerBg && `--_trigger-bg:${$$props.triggerBg}`,
      $$props.triggerFg && `--_trigger-fg:${$$props.triggerFg}`,
      $$props.contrastAccent && `--_accent-1:${$$props.contrastAccent}`,
      $$props.baseAccent && `--_accent-2:${$$props.baseAccent}`
    ].filter(Boolean).join(";"));
    let dialogEl;
    user_effect(() => {
      void get(
        styleVars
        // re-derive when the accents change
      );
      for (const [prop2, value] of Object.entries(accentContrastVars(dialogEl))) {
        dialogEl.style.setProperty(prop2, value);
      }
    });
    var aside = root_4$5();
    var div = sibling(child(aside), 2);
    var div_1 = sibling(child(div), 2);
    var node = child(div_1);
    {
      var consequent = ($$anchor2) => {
        var button = root$7();
        var img = child(button);
        template_effect(() => set_attribute(img, "src", $$props.triggerImageUrl));
        append($$anchor2, button);
      };
      var alternate = ($$anchor2) => {
        var button_1 = root_1$7();
        var span = sibling(child(button_1), 2);
        var text2 = child(span);
        template_effect(() => set_text(text2, $$props.triggerLabel || "Ask AI"));
        append($$anchor2, button_1);
      };
      if_block(node, ($$render) => {
        if ($$props.triggerMode === "image" && $$props.triggerImageUrl) $$render(consequent);
        else $$render(alternate, -1);
      });
    }
    var div_2 = sibling(div, 2);
    var div_3 = sibling(child(div_2), 2);
    var header = child(div_3);
    var span_1 = child(header);
    var node_1 = child(span_1);
    {
      var consequent_1 = ($$anchor2) => {
        var img_1 = root_2$6();
        template_effect(() => set_attribute(img_1, "src", $$props.triggerImageUrl));
        append($$anchor2, img_1);
      };
      if_block(node_1, ($$render) => {
        if ($$props.triggerMode === "image" && $$props.triggerImageUrl) $$render(consequent_1);
      });
    }
    var text_1 = sibling(node_1);
    var div_4 = sibling(header, 2);
    var div_5 = sibling(child(div_4), 4);
    var a = sibling(child(div_5));
    var node_2 = sibling(div_4, 6);
    {
      var consequent_2 = ($$anchor2) => {
        var span_2 = root_3$6();
        append($$anchor2, span_2);
      };
      if_block(node_2, ($$render) => {
        if ($$props.showBranding) $$render(consequent_2);
      });
    }
    bind_this(div_3, ($$value) => dialogEl = $$value, () => dialogEl);
    template_effect(() => {
      set_style(aside, get(styleVars));
      set_text(text_1, ` ${($$props.dialogTitle || "Ask AI") ?? ""}`);
    });
    delegated("click", a, (e) => e.preventDefault());
    append($$anchor, aside);
    pop();
  }
  delegate(["click"]);
  var root$6 = /* @__PURE__ */ from_html(`<div class="muted">Loading…</div>`);
  var root_1$6 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_2$5 = /* @__PURE__ */ from_html(`<button type="button" class="link">Clear</button>`);
  var root_3$5 = /* @__PURE__ */ from_html(`<fieldset class="trigger-button-fieldset svelte-19k5d69"><label>Trigger button label (We recommend leaving "Ask AI") <input type="text" placeholder="Ask AI"/></label> <label>Trigger button background (Tip: Leave black or neutral to not compete with your site's Call-to-Action buttons) <div class="color-row svelte-19k5d69"><input type="color" class="svelte-19k5d69"/> <input type="text" placeholder="(default)" class="svelte-19k5d69"/> <!></div></label> <label>Trigger button text color <div class="color-row svelte-19k5d69"><input type="color" class="svelte-19k5d69"/> <input type="text" placeholder="(default)" class="svelte-19k5d69"/> <!></div></label></fieldset>`);
  var root_4$4 = /* @__PURE__ */ from_html(`<img alt="" class="svelte-19k5d69"/>`);
  var root_5$4 = /* @__PURE__ */ from_html(`<span>No image</span>`);
  var root_6$4 = /* @__PURE__ */ from_html(`<button type="button" class="link">Remove</button>`);
  var root_7$4 = /* @__PURE__ */ from_html(`<p class="hint error svelte-19k5d69"> </p>`);
  var root_8$3 = /* @__PURE__ */ from_html(`<div class="image-upload svelte-19k5d69"><div class="image-row svelte-19k5d69"><div><!></div> <div class="image-actions svelte-19k5d69"><label> <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="svelte-19k5d69"/></label> <!></div></div> <!> <p class="hint">PNG, JPG, WebP, or GIF. Max 2 MB.</p></div>`);
  var root_9$2 = /* @__PURE__ */ from_html(`<!> <div class="layout svelte-19k5d69"><div class="form-col svelte-19k5d69"><section><h2 style="margin-block-start:0">Trigger button</h2> <fieldset class="trigger-mode svelte-19k5d69"><legend class="sr-only">Display as</legend> <label class="radio svelte-19k5d69"><input type="radio" name="trigger-mode" value="text" class="svelte-19k5d69"/> Text label</label> <label class="radio svelte-19k5d69"><input type="radio" name="trigger-mode" value="image" class="svelte-19k5d69"/> Image</label></fieldset> <!></section> <section><h2>Chat window</h2> <fieldset class="chat-window-fieldset svelte-19k5d69"><label>Title <input type="text" placeholder="Ask AI"/></label> <label>Contrast accent <div class="color-row svelte-19k5d69"><input type="color" class="svelte-19k5d69"/> <input type="text" placeholder="(default)" class="svelte-19k5d69"/> <!></div></label> <label>Base accent <div class="color-row svelte-19k5d69"><input type="color" class="svelte-19k5d69"/> <input type="text" placeholder="(default)" class="svelte-19k5d69"/> <!></div></label></fieldset></section> <div class="save-bar"><span> </span> <div class="save-actions"><button type="button" class="secondary">Reset</button> <button type="button"> </button></div></div></div> <!></div>`, 1);
  const $$css$6 = {
    hash: "svelte-19k5d69",
    code: '\n  /* Two-column layout: form on the left, sticky live preview on the right.\n     Wraps to a single column on narrow viewports so the preview drops below\n     the form rather than getting squeezed. */.layout.svelte-19k5d69 {display:flex;gap:1.5rem;align-items:flex-start;flex-wrap:wrap;}.form-col.svelte-19k5d69 {flex:1 1 22rem;min-width:0;}\n\n  /* The sticky save-bar in app.css uses negative horizontal margin to bleed\n     to the container edge. Inside .form-col that bleed now leaks past the\n     column — clip it back so it lines up with the form column instead. */.form-col.svelte-19k5d69 .save-bar {margin-inline:0;}.trigger-mode.svelte-19k5d69 {display:flex;gap:1.25rem;border:0;padding:0;margin-block-end:1rem;}label.radio.svelte-19k5d69 {flex-direction:row;align-items:center;gap:0.5rem;color:var(--clr-contrast);input:where(.svelte-19k5d69) {width:auto;}}.color-row.svelte-19k5d69 {display:flex;align-items:center;gap:0.5rem;input[type="color"]:where(.svelte-19k5d69) {width:2.5rem;height:2.25rem;padding:0;border:none;background:var(--clr-base-2);cursor:pointer;flex-shrink:0;}input[type="text"]:where(.svelte-19k5d69) {flex:1;font-family:ui-monospace, SFMono-Regular, Menlo, monospace;}}.image-upload.svelte-19k5d69 {display:flex;flex-direction:column;gap:0.5rem;}.image-row.svelte-19k5d69 {display:flex;align-items:center;gap:0.75rem;}.image-preview.svelte-19k5d69 {display:grid;place-items:center;width:5rem;height:5rem;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base-2);overflow:hidden;img:where(.svelte-19k5d69) {max-width:100%;max-height:100%;object-fit:contain;}&.empty {color:var(--clr-contrast-3);font-size:0.75rem;}}.image-actions.svelte-19k5d69 {display:flex;align-items:center;gap:0.75rem;}.upload-btn.svelte-19k5d69 {display:inline-flex;align-items:center;padding:0.4rem 0.75rem;border:1px solid var(--clr-base-3);border-radius:0.375rem;background:var(--clr-base-2);color:var(--clr-contrast);font-size:0.875rem;cursor:pointer;&:hover {background:var(--clr-base);}&.disabled {opacity:0.6;pointer-events:none;}input:where(.svelte-19k5d69) {display:none;}}.hint.error.svelte-19k5d69 {color:var(--clr-danger-contrast);}.chat-window-fieldset.svelte-19k5d69, .trigger-button-fieldset.svelte-19k5d69 {border:none;display:flex;flex-direction:column;gap:1.125rem;padding:0;}'
  };
  function Appearance($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$6);
    const api = useApi();
    let loaded = /* @__PURE__ */ state(null);
    let form = /* @__PURE__ */ state(null);
    let hideBranding = /* @__PURE__ */ state(false);
    let loading = /* @__PURE__ */ state(true);
    let saving = /* @__PURE__ */ state(false);
    let error = /* @__PURE__ */ state(null);
    user_effect(() => {
      $$props.agentKey;
      void load();
    });
    async function load() {
      set(loading, true);
      set(error, null);
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/config"));
        if (!res.ok) {
          set(error, (await readError(res)).error, true);
          return;
        }
        const json = await res.json();
        const next = {
          agentKey: json.config.agentKey,
          dialogTitle: json.config.dialogTitle,
          triggerLabel: json.config.triggerLabel,
          themeOverrides: json.config.themeOverrides,
          triggerImageUrl: json.config.triggerImageUrl
        };
        set(hideBranding, json.config.hideBranding, true);
        set(loaded, next, true);
        set(form, clone(next), true);
      } catch (e) {
        set(error, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(loading, false);
      }
    }
    function clone(v) {
      return JSON.parse(JSON.stringify(v));
    }
    function buildPatch() {
      if (!get(loaded) || !get(form)) return {};
      const patch = {};
      const keys = ["dialogTitle", "triggerLabel", "themeOverrides"];
      for (const k of keys) {
        if (JSON.stringify(get(loaded)[k]) !== JSON.stringify(get(form)[k])) {
          patch[k] = get(form)[k];
        }
      }
      const effectiveImageUrl = get(triggerMode) === "text" ? null : get(form).triggerImageUrl;
      if (effectiveImageUrl !== get(loaded).triggerImageUrl) {
        patch.triggerImageUrl = effectiveImageUrl;
      }
      return patch;
    }
    let dirty = /* @__PURE__ */ user_derived(() => Object.keys(buildPatch()).length > 0);
    async function save() {
      if (!get(form) || get(saving)) return;
      const patch = buildPatch();
      if (Object.keys(patch).length === 0) return;
      set(saving, true);
      set(error, null);
      const hadImageBefore = !!get(loaded)?.triggerImageUrl;
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/config"), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch)
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          set(error, body.error ?? `HTTP ${res.status}`, true);
          return;
        }
        const next = body;
        const merged = {
          agentKey: next.config.agentKey,
          dialogTitle: next.config.dialogTitle,
          triggerLabel: next.config.triggerLabel,
          themeOverrides: next.config.themeOverrides,
          triggerImageUrl: next.config.triggerImageUrl
        };
        set(loaded, merged, true);
        set(form, clone(merged), true);
        toast("Saved.");
        if (hadImageBefore && !merged.triggerImageUrl) {
          void destroyImage();
        }
      } catch (e) {
        set(error, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(saving, false);
      }
    }
    function reset() {
      if (!get(loaded)) return;
      set(form, clone(get(loaded)), true);
      set(triggerMode, get(loaded).triggerImageUrl ? "image" : "text", true);
      set(error, null);
    }
    let uploadingImage = /* @__PURE__ */ state(false);
    let uploadError = /* @__PURE__ */ state(null);
    const IMAGE_EXTS = ["png", "jpg", "jpeg", "webp", "gif"];
    const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
    async function onFilePick(e) {
      const input = e.currentTarget;
      const file = input.files?.[0];
      if (!file || !get(form)) return;
      input.value = "";
      await uploadImage(file);
    }
    async function uploadImage(file) {
      set(uploadError, null);
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!IMAGE_EXTS.includes(ext)) {
        set(uploadError, "Use a PNG, JPG, WebP, or GIF.");
        return;
      }
      if (file.size > IMAGE_MAX_BYTES) {
        set(uploadError, "Image must be 2 MB or smaller.");
        return;
      }
      set(uploadingImage, true);
      try {
        const url = await api.uploadTriggerImage($$props.agentKey, file);
        if (!get(form)) return;
        get(form).triggerImageUrl = url;
      } catch (e) {
        set(uploadError, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(uploadingImage, false);
      }
    }
    async function destroyImage() {
      try {
        await api.removeTriggerImage($$props.agentKey);
      } catch {
      }
    }
    let contrastAccent = /* @__PURE__ */ user_derived(() => get(form)?.themeOverrides.accent1 ?? "");
    let baseAccent = /* @__PURE__ */ user_derived(() => get(form)?.themeOverrides.accent2 ?? "");
    let triggerBg = /* @__PURE__ */ user_derived(() => get(form)?.themeOverrides.triggerBg ?? "");
    let triggerFg = /* @__PURE__ */ user_derived(() => get(form)?.themeOverrides.triggerFg ?? "");
    const WIDGET_DEFAULTS = {
      triggerBg: "hwb(0 11% 89%)",
      triggerFg: "hwb(0 97% 3%)",
      accent1: "hwb(231 13% 0%)",
      accent2: "hwb(201 57% 0%)"
    };
    let fallbackSwatches = /* @__PURE__ */ state(proxy({
      triggerBg: "#1c1c1c",
      triggerFg: "#ffffff",
      accent1: "#2563eb",
      accent2: "#92c4db"
    }));
    function resolveCssColorToHex(css) {
      const ctx2 = document.createElement("canvas").getContext("2d");
      if (!ctx2) return "#000000";
      ctx2.fillStyle = css;
      const out = String(ctx2.fillStyle);
      return /^#[0-9a-f]{6}$/i.test(out) ? out : "#000000";
    }
    onMount(() => {
      set(
        fallbackSwatches,
        {
          triggerBg: resolveCssColorToHex(WIDGET_DEFAULTS.triggerBg),
          triggerFg: resolveCssColorToHex(WIDGET_DEFAULTS.triggerFg),
          accent1: resolveCssColorToHex(WIDGET_DEFAULTS.accent1),
          accent2: resolveCssColorToHex(WIDGET_DEFAULTS.accent2)
        },
        true
      );
    });
    function setOverride(key, v) {
      if (!get(form)) return;
      const next = { ...get(form).themeOverrides };
      if (v.trim() === "") {
        delete next[key];
      } else {
        next[key] = v.trim();
      }
      get(form).themeOverrides = next;
    }
    let triggerMode = /* @__PURE__ */ state("text");
    user_effect(() => {
      if (get(loaded)) set(triggerMode, get(loaded).triggerImageUrl ? "image" : "text", true);
    });
    function setTriggerMode(m) {
      if (!get(form)) return;
      set(triggerMode, m, true);
      set(uploadError, null);
    }
    var fragment = comment();
    var node = first_child(fragment);
    {
      var consequent = ($$anchor2) => {
        var div = root$6();
        append($$anchor2, div);
      };
      var consequent_1 = ($$anchor2) => {
        var div_1 = root_1$6();
        var text2 = child(div_1);
        template_effect(() => set_text(text2, get(error)));
        append($$anchor2, div_1);
      };
      var consequent_11 = ($$anchor2) => {
        var fragment_1 = root_9$2();
        var node_1 = first_child(fragment_1);
        {
          var consequent_2 = ($$anchor3) => {
            var div_2 = root_1$6();
            var text_1 = child(div_2);
            template_effect(() => set_text(text_1, get(error)));
            append($$anchor3, div_2);
          };
          if_block(node_1, ($$render) => {
            if (get(error)) $$render(consequent_2);
          });
        }
        var div_3 = sibling(node_1, 2);
        var div_4 = child(div_3);
        var section = child(div_4);
        var fieldset = sibling(child(section), 2);
        var label = sibling(child(fieldset), 2);
        var input_1 = child(label);
        var label_1 = sibling(label, 2);
        var input_2 = child(label_1);
        var node_2 = sibling(fieldset, 2);
        {
          var consequent_5 = ($$anchor3) => {
            var fieldset_1 = root_3$5();
            var label_2 = child(fieldset_1);
            var input_3 = sibling(child(label_2));
            var label_3 = sibling(label_2, 2);
            var div_5 = sibling(child(label_3));
            var input_4 = child(div_5);
            var input_5 = sibling(input_4, 2);
            var node_3 = sibling(input_5, 2);
            {
              var consequent_3 = ($$anchor4) => {
                var button = root_2$5();
                delegated("click", button, () => setOverride("triggerBg", ""));
                append($$anchor4, button);
              };
              if_block(node_3, ($$render) => {
                if (get(triggerBg)) $$render(consequent_3);
              });
            }
            var label_4 = sibling(label_3, 2);
            var div_6 = sibling(child(label_4));
            var input_6 = child(div_6);
            var input_7 = sibling(input_6, 2);
            var node_4 = sibling(input_7, 2);
            {
              var consequent_4 = ($$anchor4) => {
                var button_1 = root_2$5();
                delegated("click", button_1, () => setOverride("triggerFg", ""));
                append($$anchor4, button_1);
              };
              if_block(node_4, ($$render) => {
                if (get(triggerFg)) $$render(consequent_4);
              });
            }
            template_effect(() => {
              set_value(input_4, get(triggerBg) || get(fallbackSwatches).triggerBg);
              set_value(input_5, get(triggerBg));
              set_value(input_6, get(triggerFg) || get(fallbackSwatches).triggerFg);
              set_value(input_7, get(triggerFg));
            });
            bind_value(input_3, () => get(form).triggerLabel, ($$value) => get(form).triggerLabel = $$value);
            delegated("input", input_4, (e) => setOverride("triggerBg", e.currentTarget.value));
            delegated("input", input_5, (e) => setOverride("triggerBg", e.currentTarget.value));
            delegated("input", input_6, (e) => setOverride("triggerFg", e.currentTarget.value));
            delegated("input", input_7, (e) => setOverride("triggerFg", e.currentTarget.value));
            append($$anchor3, fieldset_1);
          };
          var alternate_1 = ($$anchor3) => {
            var div_7 = root_8$3();
            var div_8 = child(div_7);
            var div_9 = child(div_8);
            let classes;
            var node_5 = child(div_9);
            {
              var consequent_6 = ($$anchor4) => {
                var img = root_4$4();
                template_effect(() => set_attribute(img, "src", get(form).triggerImageUrl));
                append($$anchor4, img);
              };
              var alternate = ($$anchor4) => {
                var span = root_5$4();
                append($$anchor4, span);
              };
              if_block(node_5, ($$render) => {
                if (get(form).triggerImageUrl) $$render(consequent_6);
                else $$render(alternate, -1);
              });
            }
            var div_10 = sibling(div_9, 2);
            var label_5 = child(div_10);
            let classes_1;
            var text_2 = child(label_5);
            var input_8 = sibling(text_2);
            var node_6 = sibling(label_5, 2);
            {
              var consequent_7 = ($$anchor4) => {
                var button_2 = root_6$4();
                template_effect(() => button_2.disabled = get(uploadingImage));
                delegated("click", button_2, () => get(form).triggerImageUrl = null);
                append($$anchor4, button_2);
              };
              if_block(node_6, ($$render) => {
                if (get(form).triggerImageUrl) $$render(consequent_7);
              });
            }
            var node_7 = sibling(div_8, 2);
            {
              var consequent_8 = ($$anchor4) => {
                var p = root_7$4();
                var text_3 = child(p);
                template_effect(() => set_text(text_3, get(uploadError)));
                append($$anchor4, p);
              };
              if_block(node_7, ($$render) => {
                if (get(uploadError)) $$render(consequent_8);
              });
            }
            template_effect(() => {
              classes = set_class(div_9, 1, "image-preview svelte-19k5d69", null, classes, { empty: !get(form).triggerImageUrl });
              classes_1 = set_class(label_5, 1, "upload-btn svelte-19k5d69", null, classes_1, { disabled: get(uploadingImage) });
              set_text(text_2, `${get(uploadingImage) ? "Uploading…" : get(form).triggerImageUrl ? "Replace" : "Upload image"} `);
              input_8.disabled = get(uploadingImage);
            });
            delegated("change", input_8, onFilePick);
            append($$anchor3, div_7);
          };
          if_block(node_2, ($$render) => {
            if (get(triggerMode) === "text") $$render(consequent_5);
            else $$render(alternate_1, -1);
          });
        }
        var section_1 = sibling(section, 2);
        var fieldset_2 = sibling(child(section_1), 2);
        var label_6 = child(fieldset_2);
        var input_9 = sibling(child(label_6));
        var label_7 = sibling(label_6, 2);
        var div_11 = sibling(child(label_7));
        var input_10 = child(div_11);
        var input_11 = sibling(input_10, 2);
        var node_8 = sibling(input_11, 2);
        {
          var consequent_9 = ($$anchor3) => {
            var button_3 = root_2$5();
            delegated("click", button_3, () => setOverride("accent1", ""));
            append($$anchor3, button_3);
          };
          if_block(node_8, ($$render) => {
            if (get(contrastAccent)) $$render(consequent_9);
          });
        }
        var label_8 = sibling(label_7, 2);
        var div_12 = sibling(child(label_8));
        var input_12 = child(div_12);
        var input_13 = sibling(input_12, 2);
        var node_9 = sibling(input_13, 2);
        {
          var consequent_10 = ($$anchor3) => {
            var button_4 = root_2$5();
            delegated("click", button_4, () => setOverride("accent2", ""));
            append($$anchor3, button_4);
          };
          if_block(node_9, ($$render) => {
            if (get(baseAccent)) $$render(consequent_10);
          });
        }
        var div_13 = sibling(section_1, 2);
        var span_1 = child(div_13);
        let classes_2;
        var text_4 = child(span_1);
        var div_14 = sibling(span_1, 2);
        var button_5 = child(div_14);
        var button_6 = sibling(button_5, 2);
        var text_5 = child(button_6);
        var node_10 = sibling(div_4, 2);
        {
          let $0 = /* @__PURE__ */ user_derived(() => !get(hideBranding));
          AppearancePreview(node_10, {
            get triggerMode() {
              return get(triggerMode);
            },
            get triggerLabel() {
              return get(form).triggerLabel;
            },
            get triggerImageUrl() {
              return get(form).triggerImageUrl;
            },
            get triggerBg() {
              return get(triggerBg);
            },
            get triggerFg() {
              return get(triggerFg);
            },
            get dialogTitle() {
              return get(form).dialogTitle;
            },
            get contrastAccent() {
              return get(contrastAccent);
            },
            get baseAccent() {
              return get(baseAccent);
            },
            get showBranding() {
              return get($0);
            }
          });
        }
        template_effect(() => {
          set_checked(input_1, get(triggerMode) === "text");
          set_checked(input_2, get(triggerMode) === "image");
          set_value(input_10, get(contrastAccent) || get(fallbackSwatches).accent1);
          set_value(input_11, get(contrastAccent));
          set_value(input_12, get(baseAccent) || get(fallbackSwatches).accent2);
          set_value(input_13, get(baseAccent));
          classes_2 = set_class(span_1, 1, "dirty", null, classes_2, { active: get(dirty) });
          set_text(text_4, get(dirty) ? "Unsaved changes" : "No changes");
          button_5.disabled = !get(dirty) || get(saving);
          button_6.disabled = !get(dirty) || get(saving);
          set_text(text_5, get(saving) ? "Saving…" : "Save");
        });
        delegated("change", input_1, () => setTriggerMode("text"));
        delegated("change", input_2, () => setTriggerMode("image"));
        bind_value(input_9, () => get(form).dialogTitle, ($$value) => get(form).dialogTitle = $$value);
        delegated("input", input_10, (e) => setOverride("accent1", e.currentTarget.value));
        delegated("input", input_11, (e) => setOverride("accent1", e.currentTarget.value));
        delegated("input", input_12, (e) => setOverride("accent2", e.currentTarget.value));
        delegated("input", input_13, (e) => setOverride("accent2", e.currentTarget.value));
        delegated("click", button_5, reset);
        delegated("click", button_6, save);
        append($$anchor2, fragment_1);
      };
      if_block(node, ($$render) => {
        if (get(loading)) $$render(consequent);
        else if (get(error) && !get(loaded)) $$render(consequent_1, 1);
        else if (get(form) && get(loaded)) $$render(consequent_11, 2);
      });
    }
    append($$anchor, fragment);
    pop();
  }
  delegate(["change", "input", "click"]);
  function iconHref(name) {
    return `#icon-${name}`;
  }
  const URL_TRAIL = /[.,;:!?)\]*]+$/;
  const SAFE_LINK = /^(https?:|mailto:|tel:|\/(?![/\\]))/i;
  function renderMarkdown(input, siteOrigin) {
    let s = escapeHtml(input);
    const links = [];
    const stash = (html2) => {
      links.push(html2);
      return `@@CPLINK${links.length - 1}@@`;
    };
    s = s.replace(
      /\[([^\]\n]+)\]\(([^\s)]+)\)/g,
      (_match, text2, url) => {
        let safe = SAFE_LINK.test(url) ? url : "#";
        if (siteOrigin && safe.startsWith("/")) safe = escapeHtml(siteOrigin) + safe;
        return stash(`<a href="${safe}" target="_blank" rel="noopener noreferrer">${text2}</a>`);
      }
    );
    s = s.replace(/https?:\/\/[^\s<>]+/g, (url) => {
      const trailing = url.match(URL_TRAIL)?.[0] ?? "";
      const clean = trailing ? url.slice(0, -trailing.length) : url;
      return stash(`<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>`) + trailing;
    });
    s = s.replace(/^[ \t]*[*\-] +/gm, "• ");
    s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    return s.replace(/@@CPLINK(\d+)@@/g, (_m, i) => links[Number(i)]);
  }
  function escapeHtml(s) {
    return s.replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  }
  var root$5 = /* @__PURE__ */ from_html(`<header class="topbar"><button type="button" class="link">← Back to agents</button> <h1 class="agent-title"> <span class="agent-key"> </span></h1></header>`);
  var root_1$5 = /* @__PURE__ */ from_html(`<option> </option>`);
  var root_2$4 = /* @__PURE__ */ from_html(`<div class="summary muted svelte-61dviv"> <span aria-hidden="true">|</span> </div>`);
  var root_3$4 = /* @__PURE__ */ from_html(`<button type="button" class="icon-btn svelte-61dviv" aria-label="Download CSV" title="Download CSV"><svg aria-hidden="true" class="svelte-61dviv"><use></use></svg></button>`);
  var root_4$3 = /* @__PURE__ */ from_html(`<span class="icon-btn icon-btn-disabled svelte-61dviv" aria-label="Download CSV (disabled)" title="CSV export is limited to a 31-day window. Pick a shorter range to download."><svg aria-hidden="true" class="svelte-61dviv"><use></use></svg></span>`);
  var root_5$3 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_6$3 = /* @__PURE__ */ from_html(`<li><button type="button"><span class="topic-name svelte-61dviv"> </span> <span class="topic-bar svelte-61dviv"><span class="topic-fill svelte-61dviv"></span></span> <span class="topic-count svelte-61dviv"> </span></button></li>`);
  var root_7$3 = /* @__PURE__ */ from_html(`<span class="tag-chip svelte-61dviv"> </span>`);
  var root_8$2 = /* @__PURE__ */ from_html(`<div class="other-details svelte-61dviv"></div>`);
  var root_9$1 = /* @__PURE__ */ from_html(`<button type="button" class="link topics-toggle svelte-61dviv"> </button> <!>`, 1);
  var root_10$1 = /* @__PURE__ */ from_html(`<div class="topics svelte-61dviv"><div class="topics-head muted svelte-61dviv"> </div> <ul class="topics-list svelte-61dviv"></ul> <!></div>`);
  var root_11$1 = /* @__PURE__ */ from_html(`<div class="banner">No conversations in this range yet.</div>`);
  var root_12$1 = /* @__PURE__ */ from_html(`<span class="tag-chip lead-chip svelte-61dviv">Lead</span>`);
  var root_13$1 = /* @__PURE__ */ from_html(`<span>·</span> <span> </span>`, 1);
  var root_14$1 = /* @__PURE__ */ from_html(`<li><button type="button" class="row svelte-61dviv"><div class="row-preview svelte-61dviv"> </div> <div class="row-meta svelte-61dviv"><!> <!> <span> </span> <span>·</span> <span> </span> <!> <!></div></button></li>`);
  var root_15 = /* @__PURE__ */ from_html(`<div class="more svelte-61dviv"><button type="button" class="link"> </button></div>`);
  var root_16 = /* @__PURE__ */ from_html(`<div class="empty-state muted svelte-61dviv">Select a conversation to view its transcript.</div>`);
  var root_17 = /* @__PURE__ */ from_html(`<div class="muted empty-state svelte-61dviv">Loading transcript…</div>`);
  var root_18 = /* @__PURE__ */ from_html(`<div>Started on <a target="_blank" rel="noopener noreferrer" class="svelte-61dviv"> </a></div>`);
  var root_19 = /* @__PURE__ */ from_html(`<div> </div>`);
  var root_20 = /* @__PURE__ */ from_html(`<div class="entry-page muted svelte-61dviv"><!> <!></div>`);
  var root_21 = /* @__PURE__ */ from_html(`<div class="msg-content svelte-61dviv"></div>`);
  var root_22 = /* @__PURE__ */ from_html(`<div class="msg-content svelte-61dviv"> </div>`);
  var root_23 = /* @__PURE__ */ from_html(`<div><div class="msg-role svelte-61dviv"><span> </span> <!></div> <!></div>`);
  var root_24 = /* @__PURE__ */ from_html(`<div class="transcript svelte-61dviv"><!> <!></div>`);
  var root_25 = /* @__PURE__ */ from_html(`<div class="layout svelte-61dviv"><div class="list-col svelte-61dviv"><ul class="conversations svelte-61dviv"></ul> <!></div> <div class="transcript-col svelte-61dviv"><!></div></div>`);
  var root_26 = /* @__PURE__ */ from_html(`<!> <div class="controls svelte-61dviv"><div class="filters svelte-61dviv"><select class="range-select svelte-61dviv" aria-label="Date range"></select> <select class="range-select svelte-61dviv" aria-label="Topic"><option>All topics</option><!></select></div> <div class="right-group svelte-61dviv"><!> <button type="button" class="icon-btn svelte-61dviv" aria-label="Refresh" title="Refresh"><svg aria-hidden="true"><use></use></svg></button> <!></div></div> <!> <!> <!>`, 1);
  const $$css$5 = {
    hash: "svelte-61dviv",
    code: ".controls.svelte-61dviv {display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;}.filters.svelte-61dviv {display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;}\n\n  /* Override the global `select { width: 100% }` from app.css — the date-range\n     and topic pickers need to shrink-wrap to their content so they don't span\n     the row. */.range-select.svelte-61dviv {width:auto;padding:0.375rem 0.5rem;font-size:0.875rem;}\n\n  /* Topic chip — shown on each conversation row (first message's topic) and\n     next to the role label of tagged visitor turns in the transcript. */.tag-chip.svelte-61dviv {display:inline-block;padding:0.0625rem 0.4375rem;border-radius:999px;font-size:0.6875rem;font-weight:600;text-transform:none;letter-spacing:0;line-height:1.4;color:var(--clr-accent-1);background:color-mix(in srgb, var(--clr-accent-1) 14%, var(--clr-base));border:1px solid color-mix(in srgb, var(--clr-accent-1) 30%, var(--clr-base));white-space:nowrap;}.lead-chip.svelte-61dviv {color:var(--clr-base);background:var(--clr-accent-1);border-color:var(--clr-accent-1);}\n\n  /* Top-topics rollup strip above the conversation list. */.topics.svelte-61dviv {margin-bottom:1rem;padding:0.875rem 1rem;background:var(--clr-base-2);border:1px solid var(--clr-base-3);border-radius:0.5rem;}.topics-head.svelte-61dviv {font-size:0.8125rem;margin-bottom:0.625rem;}ul.topics-list.svelte-61dviv {list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0.25rem;}button.topic-row.svelte-61dviv {display:grid;grid-template-columns:10.5rem 1fr 4.5rem;align-items:center;gap:0.75rem;width:100%;background:none;border:0;padding:0.25rem 0.375rem;border-radius:0.375rem;font:inherit;color:var(--clr-contrast);text-align:left;cursor:pointer;transition:background 0.12s;&:hover {background:var(--clr-base);}}button.topic-row.active.svelte-61dviv {background:color-mix(in srgb, var(--clr-accent-1) 16%, var(--clr-base));}.topic-name.svelte-61dviv {font-size:0.8125rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.topic-bar.svelte-61dviv {height:0.5rem;background:var(--clr-base-3);border-radius:999px;overflow:hidden;}.topic-fill.svelte-61dviv {display:block;height:100%;background:var(--clr-accent-1);border-radius:999px;}.topic-count.svelte-61dviv {font-size:0.75rem;color:var(--clr-contrast-3);text-align:right;white-space:nowrap;}.topics-toggle.svelte-61dviv {margin-top:0.625rem;font-size:0.8125rem;}.other-details.svelte-61dviv {margin-top:0.5rem;display:flex;flex-wrap:wrap;gap:0.375rem;}.right-group.svelte-61dviv {display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;}.icon-btn.svelte-61dviv {display:inline-flex;align-items:center;justify-content:center;background:none;border:0;padding:0.375rem;border-radius:0.375rem;color:var(--clr-contrast-3);cursor:pointer;transition:background 0.12s, color 0.12s;svg:where(.svelte-61dviv) {width:1.25rem;height:1.25rem;display:block;}&:hover {background:var(--clr-base-2);color:var(--clr-accent-1);}&:disabled {cursor:not-allowed;&:hover {background:none;color:var(--clr-contrast-3);}}}.icon-btn-disabled.svelte-61dviv {cursor:not-allowed;&:hover {background:none;color:var(--clr-contrast-3);}}.spinning.svelte-61dviv {\n    animation: svelte-61dviv-spin 0.9s linear infinite;}\n\n  @keyframes svelte-61dviv-spin {\n    to { transform: rotate(360deg); }\n  }.summary.svelte-61dviv {font-size:0.875rem;}\n\n  /* Two-column list/detail layout. flex-wrap + flex-basis lets the columns\n     collapse to a single column when the container is too narrow for both\n     bases to fit, no media queries needed. min-width:0 lets each child\n     actually shrink past its content's intrinsic width. */.layout.svelte-61dviv {display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-start;}.list-col.svelte-61dviv {flex:1 1 280px;min-width:0;max-height:calc(100vh - 12rem);overflow-y:auto;}.transcript-col.svelte-61dviv {flex:2.2 1 420px;min-width:0;max-height:calc(100vh - 12rem);overflow-y:auto;background:var(--clr-base);border:1px solid var(--clr-base-3);border-radius:0.5rem;padding:1rem;}ul.conversations.svelte-61dviv {list-style:none;padding:0;margin:0;background:var(--clr-base-2);border:1px solid var(--clr-base-3);border-radius:0.5rem;overflow:hidden;li:where(.svelte-61dviv) {border-top:1px solid var(--clr-base-3);&:first-child {border-top:0;}}}button.row.svelte-61dviv {display:block;width:100%;background:none;color:var(--clr-contrast);border:0;padding:0.75rem 1rem;font:inherit;text-align:left;&:hover {background:var(--clr-base);}}li.active.svelte-61dviv button.row:where(.svelte-61dviv) {background:color-mix(in srgb, var(--clr-accent-1) 18%, var(--clr-base-2));}.row-preview.svelte-61dviv {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1rem;}.row-meta.svelte-61dviv {display:flex;flex-wrap:wrap;gap:0.375rem;font-size:0.75rem;color:var(--clr-contrast-3);margin-top:0.25rem;}.empty-state.svelte-61dviv {padding:1.5rem 1rem;text-align:center;}.transcript.svelte-61dviv {display:flex;flex-direction:column;gap:0.5rem;}.entry-page.svelte-61dviv {font-size:0.8125rem;padding-bottom:0.5rem;border-bottom:1px solid var(--clr-base-3);margin-bottom:0.25rem;a:where(.svelte-61dviv) {color:var(--clr-accent-1);text-decoration:none;&:hover {text-decoration:underline;}}}.msg.svelte-61dviv {display:flex;flex-direction:column;gap:0.125rem;}.msg-role.svelte-61dviv {display:flex;align-items:center;gap:0.5rem;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--clr-contrast-3);}.msg-content.svelte-61dviv {white-space:pre-wrap;word-wrap:break-word;background:var(--clr-base-2);border:1px solid var(--clr-base-3);border-radius:0.375rem;padding:0.5rem 0.75rem;font-size:0.875rem;}.msg-user.svelte-61dviv .msg-content:where(.svelte-61dviv) {background:color-mix(in srgb, var(--clr-accent-1) 10%, var(--clr-base));border-color:color-mix(in srgb, var(--clr-accent-1) 30%, var(--clr-base));}.more.svelte-61dviv {margin:1rem 0;text-align:center;}"
  };
  function ChatLog($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$5);
    let hideHeader = prop($$props, "hideHeader", 3, false), openId = prop($$props, "openId", 3, null);
    const api = useApi();
    let pendingOpenId = untrack(() => openId());
    let lastOpenId = pendingOpenId;
    user_effect(() => {
      const id = openId();
      if (id === lastOpenId) return;
      lastOpenId = id;
      if (id && id !== untrack(() => get(selectedId))) void selectConversation(id);
    });
    let range = /* @__PURE__ */ state("7d");
    const TAGS = [
      "pricing",
      "hours",
      "location",
      "booking",
      "reschedule-cancel",
      "services",
      "products",
      "policies",
      "contact-human",
      "complaint",
      "hiring",
      "other"
    ];
    let tagFilter = /* @__PURE__ */ state("");
    let items = /* @__PURE__ */ state(proxy([]));
    let nextCursor = /* @__PURE__ */ state(null);
    let loading = /* @__PURE__ */ state(false);
    let listError = /* @__PURE__ */ state(null);
    let transcriptError = /* @__PURE__ */ state(null);
    let selectedId = /* @__PURE__ */ state(null);
    let selectedMessages = /* @__PURE__ */ state(null);
    let selectedFirstPageUrl = /* @__PURE__ */ state(null);
    let siteOrigin = /* @__PURE__ */ user_derived(() => {
      try {
        if (get(selectedFirstPageUrl)) return new URL(get(selectedFirstPageUrl)).origin;
      } catch {
      }
      return `https://${$$props.agentKey}`;
    });
    let selectedLocation = /* @__PURE__ */ state(null);
    let selectedLoading = /* @__PURE__ */ state(false);
    let totals = /* @__PURE__ */ state(null);
    let topics = /* @__PURE__ */ state(proxy([]));
    let otherDetails = /* @__PURE__ */ state(proxy([]));
    let topicsTotal = /* @__PURE__ */ state(0);
    let showOtherDetails = /* @__PURE__ */ state(false);
    let topicsGen = 0;
    let transcriptCol = /* @__PURE__ */ state(void 0);
    let listGen = 0;
    let transcriptGen = 0;
    user_effect(() => {
      $$props.agentKey;
      get(range);
      get(tagFilter);
      void loadFirstPage().then(() => {
        if (!pendingOpenId) return;
        const id = pendingOpenId;
        pendingOpenId = null;
        void selectConversation(id);
      });
    });
    user_effect(() => {
      $$props.agentKey;
      get(range);
      void loadTopics();
    });
    async function loadFirstPage() {
      set(items, [], true);
      set(nextCursor, null);
      if (untrack(() => get(selectedId))) $$props.onSelect?.(null);
      set(selectedId, null);
      set(selectedMessages, null);
      set(selectedFirstPageUrl, null);
      set(selectedLocation, null);
      set(transcriptError, null);
      set(totals, null);
      await fetchPage(null);
    }
    async function refresh() {
      if (get(loading)) return;
      set(items, [], true);
      set(nextCursor, null);
      set(totals, null);
      void loadTopics({ fresh: true });
      await fetchPage(null, { fresh: true });
    }
    async function loadMore() {
      if (!get(nextCursor) || get(loading)) return;
      await fetchPage(get(nextCursor));
    }
    async function loadTopics(opts = {}) {
      const myGen = ++topicsGen;
      set(showOtherDetails, false);
      try {
        const { since, until } = rangeWindow(get(range));
        const q = new URLSearchParams({ since: String(since), until: String(until) });
        if (opts.fresh) q.set("fresh", "1");
        const res = await api.fetch(agentPath($$props.agentKey, `/topics?${q}`));
        if (myGen !== topicsGen) return;
        if (!res.ok) {
          set(topics, [], true);
          set(otherDetails, [], true);
          set(topicsTotal, 0);
          return;
        }
        const json = await res.json();
        if (myGen !== topicsGen) return;
        set(topics, json.topics ?? [], true);
        set(otherDetails, json.otherDetails ?? [], true);
        set(topicsTotal, json.total ?? 0, true);
      } catch {
        if (myGen !== topicsGen) return;
        set(topics, [], true);
        set(otherDetails, [], true);
        set(topicsTotal, 0);
      }
    }
    function pickTopic(tag) {
      set(tagFilter, get(tagFilter) === tag ? "" : tag, true);
    }
    const topicMax = /* @__PURE__ */ user_derived(() => get(topics)[0]?.count ?? 1);
    function topicPct(count) {
      return get(topicsTotal) > 0 ? Math.round(count / get(topicsTotal) * 100) : 0;
    }
    async function fetchPage(cursor, opts = {}) {
      const myGen = ++listGen;
      set(loading, true);
      set(listError, null);
      try {
        const { since, until } = rangeWindow(get(range));
        const q = new URLSearchParams({ since: String(since), until: String(until) });
        if (cursor) q.set("cursor", cursor);
        if (opts.fresh) q.set("fresh", "1");
        if (get(tagFilter)) q.set("tag", get(tagFilter));
        const res = await api.fetch(agentPath($$props.agentKey, `/conversations?${q}`));
        if (myGen !== listGen) return;
        if (!res.ok) {
          set(listError, (await readError(res)).error, true);
          return;
        }
        const json = await res.json();
        if (myGen !== listGen) return;
        set(items, [...get(items), ...json.items], true);
        set(nextCursor, json.nextCursor, true);
        if (json.totals) set(totals, json.totals, true);
      } catch (e) {
        if (myGen !== listGen) return;
        set(listError, e instanceof Error ? e.message : String(e), true);
      } finally {
        if (myGen === listGen) set(loading, false);
      }
    }
    async function selectConversation(id) {
      if (get(selectedId) === id) return;
      const myGen = ++transcriptGen;
      set(selectedId, id, true);
      $$props.onSelect?.(id);
      set(selectedMessages, null);
      set(selectedFirstPageUrl, null);
      set(selectedLocation, null);
      set(transcriptError, null);
      set(selectedLoading, true);
      queueMicrotask(() => get(transcriptCol)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
      try {
        const res = await api.fetch(agentPath($$props.agentKey, `/conversations/${encodeURIComponent(id)}`));
        if (myGen !== transcriptGen) return;
        if (!res.ok) {
          set(transcriptError, `Couldn't load transcript (${res.status})`);
          return;
        }
        const json = await res.json();
        if (myGen !== transcriptGen) return;
        set(selectedMessages, json.messages, true);
        set(selectedFirstPageUrl, json.firstPageUrl, true);
        set(selectedLocation, formatLocation(json.city, json.region, json.country), true);
      } catch (e) {
        if (myGen !== transcriptGen) return;
        set(transcriptError, e instanceof Error ? e.message : String(e), true);
      } finally {
        if (myGen === transcriptGen) set(selectedLoading, false);
      }
    }
    function formatDate(ts) {
      return new Date(ts).toLocaleString();
    }
    function pagePath(url) {
      if (!url) return null;
      try {
        const u = new URL(url);
        return u.pathname || "/";
      } catch {
        return url;
      }
    }
    function displayUrl(url) {
      return url.replace(/^https?:\/\//, "").replace(/^www\./, "");
    }
    function formatLocation(city, region, country) {
      const parts = [city, region, country].filter((s) => !!s && s.length > 0);
      return parts.length ? parts.join(", ") : null;
    }
    function tagLabel(tag, detail) {
      if (!tag) return null;
      return tag === "other" && detail ? `other: ${detail}` : tag;
    }
    const ranges = [
      { value: "today", label: "Today" },
      { value: "yesterday", label: "Yesterday" },
      { value: "7d", label: "Last 7 days" },
      { value: "30d", label: "Last 30 days" },
      { value: "thisMonth", label: "This month" },
      { value: "lastMonth", label: "Last month" },
      { value: "2mo", label: "Last 2 months" },
      { value: "3mo", label: "Last 3 months" }
    ];
    const DAY_MS = 24 * 60 * 60 * 1e3;
    const CSV_MAX_WINDOW_MS = 31 * DAY_MS;
    function rangeWindow(r) {
      const now2 = Date.now();
      const startOfToday = /* @__PURE__ */ new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const startOfTodayMs = startOfToday.getTime();
      switch (r) {
        case "today":
          return { since: startOfTodayMs, until: now2 };
        case "yesterday":
          return { since: startOfTodayMs - DAY_MS, until: startOfTodayMs };
        case "7d":
          return { since: now2 - 7 * DAY_MS, until: now2 };
        case "30d":
          return { since: now2 - 30 * DAY_MS, until: now2 };
        case "thisMonth": {
          const d = /* @__PURE__ */ new Date();
          d.setDate(1);
          d.setHours(0, 0, 0, 0);
          return { since: d.getTime(), until: now2 };
        }
        case "lastMonth": {
          const start = /* @__PURE__ */ new Date();
          start.setDate(1);
          start.setHours(0, 0, 0, 0);
          const end = start.getTime();
          start.setMonth(start.getMonth() - 1);
          return { since: start.getTime(), until: end };
        }
        case "2mo":
          return { since: now2 - 60 * DAY_MS, until: now2 };
        case "3mo":
          return { since: now2 - 90 * DAY_MS, until: now2 };
      }
    }
    function csvEnabled(r) {
      const { since, until } = rangeWindow(r);
      return until - since <= CSV_MAX_WINDOW_MS;
    }
    let downloading = /* @__PURE__ */ state(false);
    async function downloadCsv() {
      if (get(downloading)) return;
      const { since, until } = rangeWindow(get(range));
      const q = new URLSearchParams({ since: String(since), until: String(until) });
      const day = (ms) => new Date(ms).toISOString().slice(0, 10);
      const fallback = `${$$props.agentKey}-conversations-${day(since)}_to_${day(until)}.csv`;
      set(downloading, true);
      set(listError, null);
      try {
        await downloadFile(api, agentPath($$props.agentKey, `/conversations.csv?${q}`), fallback);
      } catch (e) {
        set(listError, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(downloading, false);
      }
    }
    var fragment = root_26();
    var node = first_child(fragment);
    {
      var consequent = ($$anchor2) => {
        var header = root$5();
        var button = child(header);
        var h1 = sibling(button, 2);
        var text2 = child(h1);
        var span = sibling(text2);
        var text_1 = child(span);
        template_effect(() => {
          set_text(text2, `${$$props.agentName ?? ""} `);
          set_text(text_1, $$props.agentKey);
        });
        delegated("click", button, function(...$$args) {
          $$props.onBack?.apply(this, $$args);
        });
        append($$anchor2, header);
      };
      if_block(node, ($$render) => {
        if (!hideHeader()) $$render(consequent);
      });
    }
    var div = sibling(node, 2);
    var div_1 = child(div);
    var select = child(div_1);
    each(select, 21, () => ranges, (r) => r.value, ($$anchor2, r) => {
      var option = root_1$5();
      var text_2 = child(option);
      var option_value = {};
      template_effect(() => {
        set_text(text_2, get(r).label);
        if (option_value !== (option_value = get(r).value)) {
          option.value = (option.__value = get(r).value) ?? "";
        }
      });
      append($$anchor2, option);
    });
    var select_1 = sibling(select, 2);
    var option_1 = child(select_1);
    option_1.value = option_1.__value = "";
    var node_1 = sibling(option_1);
    each(node_1, 16, () => TAGS, (t) => t, ($$anchor2, t) => {
      var option_2 = root_1$5();
      var text_3 = child(option_2);
      var option_2_value = {};
      template_effect(() => {
        set_text(text_3, t);
        if (option_2_value !== (option_2_value = t)) {
          option_2.value = (option_2.__value = t) ?? "";
        }
      });
      append($$anchor2, option_2);
    });
    var div_2 = sibling(div_1, 2);
    var node_2 = child(div_2);
    {
      var consequent_1 = ($$anchor2) => {
        var div_3 = root_2$4();
        var text_4 = child(div_3);
        var text_5 = sibling(text_4, 2);
        template_effect(
          ($0, $1) => {
            set_text(text_4, `${$0 ?? ""} ${get(totals).conversations === 1 ? "conversation" : "conversations"} `);
            set_text(text_5, ` ${$1 ?? ""} ${get(totals).messages === 1 ? "message" : "messages"}`);
          },
          [
            () => get(totals).conversations.toLocaleString(),
            () => get(totals).messages.toLocaleString()
          ]
        );
        append($$anchor2, div_3);
      };
      if_block(node_2, ($$render) => {
        if (get(totals) && get(totals).conversations > 0) $$render(consequent_1);
      });
    }
    var button_1 = sibling(node_2, 2);
    var svg = child(button_1);
    let classes;
    var use = child(svg);
    var node_3 = sibling(button_1, 2);
    {
      var consequent_2 = ($$anchor2) => {
        var button_2 = root_3$4();
        var svg_1 = child(button_2);
        var use_1 = child(svg_1);
        template_effect(
          ($0) => {
            button_2.disabled = get(downloading);
            set_attribute(use_1, "href", $0);
          },
          [() => iconHref("download")]
        );
        delegated("click", button_2, downloadCsv);
        append($$anchor2, button_2);
      };
      var d_1 = /* @__PURE__ */ user_derived(() => csvEnabled(get(range)));
      var alternate = ($$anchor2) => {
        var span_1 = root_4$3();
        var svg_2 = child(span_1);
        var use_2 = child(svg_2);
        template_effect(($0) => set_attribute(use_2, "href", $0), [() => iconHref("download")]);
        append($$anchor2, span_1);
      };
      if_block(node_3, ($$render) => {
        if (get(d_1)) $$render(consequent_2);
        else $$render(alternate, -1);
      });
    }
    var node_4 = sibling(div, 2);
    {
      var consequent_3 = ($$anchor2) => {
        var div_4 = root_5$3();
        var text_6 = child(div_4);
        template_effect(() => set_text(text_6, get(listError)));
        append($$anchor2, div_4);
      };
      if_block(node_4, ($$render) => {
        if (get(listError)) $$render(consequent_3);
      });
    }
    var node_5 = sibling(node_4, 2);
    {
      var consequent_6 = ($$anchor2) => {
        var div_5 = root_10$1();
        var div_6 = child(div_5);
        var text_7 = child(div_6);
        var ul = sibling(div_6, 2);
        each(ul, 21, () => get(topics), (t) => t.tag, ($$anchor3, t) => {
          var li = root_6$3();
          var button_3 = child(li);
          let classes_1;
          var span_2 = child(button_3);
          var text_8 = child(span_2);
          var span_3 = sibling(span_2, 2);
          var span_4 = child(span_3);
          var span_5 = sibling(span_3, 2);
          var text_9 = child(span_5);
          template_effect(
            ($0) => {
              classes_1 = set_class(button_3, 1, "topic-row svelte-61dviv", null, classes_1, { active: get(tagFilter) === get(t).tag });
              set_attribute(button_3, "title", get(tagFilter) === get(t).tag ? "Clear filter" : `Show only ${get(t).tag}`);
              set_text(text_8, get(t).tag);
              set_style(span_4, `width:${get(t).count / get(topicMax) * 100}%`);
              set_text(text_9, `${$0 ?? ""}% · ${get(t).count ?? ""}`);
            },
            [() => topicPct(get(t).count)]
          );
          delegated("click", button_3, () => pickTopic(get(t).tag));
          append($$anchor3, li);
        });
        var node_6 = sibling(ul, 2);
        {
          var consequent_5 = ($$anchor3) => {
            var fragment_1 = root_9$1();
            var button_4 = first_child(fragment_1);
            var text_10 = child(button_4);
            var node_7 = sibling(button_4, 2);
            {
              var consequent_4 = ($$anchor4) => {
                var div_7 = root_8$2();
                each(div_7, 21, () => get(otherDetails), (d) => d.detail, ($$anchor5, d) => {
                  var span_6 = root_7$3();
                  var text_11 = child(span_6);
                  template_effect(() => set_text(text_11, `${get(d).detail ?? ""} · ${get(d).count ?? ""}`));
                  append($$anchor5, span_6);
                });
                append($$anchor4, div_7);
              };
              if_block(node_7, ($$render) => {
                if (get(showOtherDetails)) $$render(consequent_4);
              });
            }
            template_effect(() => set_text(text_10, `${get(showOtherDetails) ? "Hide" : "Show"} what's inside "other"`));
            delegated("click", button_4, () => set(showOtherDetails, !get(showOtherDetails)));
            append($$anchor3, fragment_1);
          };
          if_block(node_6, ($$render) => {
            if (get(otherDetails).length > 0) $$render(consequent_5);
          });
        }
        template_effect(($0) => set_text(text_7, `Top topics · ${$0 ?? ""} tagged ${get(topicsTotal) === 1 ? "message" : "messages"}`), [() => get(topicsTotal).toLocaleString()]);
        append($$anchor2, div_5);
      };
      if_block(node_5, ($$render) => {
        if (get(topicsTotal) > 0) $$render(consequent_6);
      });
    }
    var node_8 = sibling(node_5, 2);
    {
      var consequent_7 = ($$anchor2) => {
        var div_8 = root_11$1();
        append($$anchor2, div_8);
      };
      var alternate_2 = ($$anchor2) => {
        var div_9 = root_25();
        var div_10 = child(div_9);
        var ul_1 = child(div_10);
        each(ul_1, 21, () => get(items), (item) => item.id, ($$anchor3, item) => {
          var li_1 = root_14$1();
          let classes_2;
          var button_5 = child(li_1);
          var div_11 = child(button_5);
          var text_12 = child(div_11);
          var div_12 = sibling(div_11, 2);
          var node_9 = child(div_12);
          {
            var consequent_8 = ($$anchor4) => {
              var span_7 = root_12$1();
              append($$anchor4, span_7);
            };
            if_block(node_9, ($$render) => {
              if (get(item).hasLead) $$render(consequent_8);
            });
          }
          var node_10 = sibling(node_9, 2);
          {
            var consequent_9 = ($$anchor4) => {
              var span_8 = root_7$3();
              var text_13 = child(span_8);
              template_effect(() => set_text(text_13, get(item).firstUserTag));
              append($$anchor4, span_8);
            };
            if_block(node_10, ($$render) => {
              if (get(item).firstUserTag) $$render(consequent_9);
            });
          }
          var span_9 = sibling(node_10, 2);
          var text_14 = child(span_9);
          var span_10 = sibling(span_9, 4);
          var text_15 = child(span_10);
          var node_11 = sibling(span_10, 2);
          {
            var consequent_10 = ($$anchor4) => {
              var fragment_2 = root_13$1();
              var span_11 = sibling(first_child(fragment_2), 2);
              var text_16 = child(span_11);
              template_effect(() => set_text(text_16, get(item).country));
              append($$anchor4, fragment_2);
            };
            if_block(node_11, ($$render) => {
              if (get(item).country) $$render(consequent_10);
            });
          }
          var node_12 = sibling(node_11, 2);
          {
            var consequent_11 = ($$anchor4) => {
              var fragment_3 = root_13$1();
              var span_12 = sibling(first_child(fragment_3), 2);
              var text_17 = child(span_12);
              template_effect(
                ($0) => {
                  set_attribute(span_12, "title", get(item).firstPageUrl);
                  set_text(text_17, $0);
                },
                [() => pagePath(get(item).firstPageUrl)]
              );
              append($$anchor4, fragment_3);
            };
            if_block(node_12, ($$render) => {
              if (get(item).firstPageUrl) $$render(consequent_11);
            });
          }
          template_effect(
            ($0) => {
              classes_2 = set_class(li_1, 1, "svelte-61dviv", null, classes_2, { active: get(selectedId) === get(item).id });
              set_attribute(button_5, "aria-current", get(selectedId) === get(item).id ? "true" : void 0);
              set_text(text_12, get(item).firstUserMessage || "(empty)");
              set_text(text_14, $0);
              set_text(text_15, `${get(item).messageCount ?? ""} msgs`);
            },
            [() => formatDate(get(item).lastMessageAt)]
          );
          delegated("click", button_5, () => selectConversation(get(item).id));
          append($$anchor3, li_1);
        });
        var node_13 = sibling(ul_1, 2);
        {
          var consequent_12 = ($$anchor3) => {
            var div_13 = root_15();
            var button_6 = child(div_13);
            var text_18 = child(button_6);
            template_effect(() => {
              button_6.disabled = get(loading);
              set_text(text_18, get(loading) ? "Loading…" : "Load more");
            });
            delegated("click", button_6, loadMore);
            append($$anchor3, div_13);
          };
          if_block(node_13, ($$render) => {
            if (get(nextCursor)) $$render(consequent_12);
          });
        }
        var div_14 = sibling(div_10, 2);
        var node_14 = child(div_14);
        {
          var consequent_13 = ($$anchor3) => {
            var div_15 = root_16();
            append($$anchor3, div_15);
          };
          var consequent_14 = ($$anchor3) => {
            var div_16 = root_17();
            append($$anchor3, div_16);
          };
          var consequent_15 = ($$anchor3) => {
            var div_17 = root_5$3();
            var text_19 = child(div_17);
            template_effect(() => set_text(text_19, get(transcriptError)));
            append($$anchor3, div_17);
          };
          var consequent_21 = ($$anchor3) => {
            var div_18 = root_24();
            var node_15 = child(div_18);
            {
              var consequent_18 = ($$anchor4) => {
                var div_19 = root_20();
                var node_16 = child(div_19);
                {
                  var consequent_16 = ($$anchor5) => {
                    var div_20 = root_18();
                    var a = sibling(child(div_20));
                    var text_20 = child(a);
                    template_effect(
                      ($0) => {
                        set_attribute(a, "href", get(selectedFirstPageUrl));
                        set_text(text_20, $0);
                      },
                      [() => displayUrl(get(selectedFirstPageUrl))]
                    );
                    append($$anchor5, div_20);
                  };
                  if_block(node_16, ($$render) => {
                    if (get(selectedFirstPageUrl)) $$render(consequent_16);
                  });
                }
                var node_17 = sibling(node_16, 2);
                {
                  var consequent_17 = ($$anchor5) => {
                    var div_21 = root_19();
                    var text_21 = child(div_21);
                    template_effect(() => set_text(text_21, `from ${get(selectedLocation) ?? ""}`));
                    append($$anchor5, div_21);
                  };
                  if_block(node_17, ($$render) => {
                    if (get(selectedLocation)) $$render(consequent_17);
                  });
                }
                append($$anchor4, div_19);
              };
              if_block(node_15, ($$render) => {
                if (get(selectedFirstPageUrl) || get(selectedLocation)) $$render(consequent_18);
              });
            }
            var node_18 = sibling(node_15, 2);
            each(node_18, 17, () => get(selectedMessages), index, ($$anchor4, msg) => {
              var div_22 = root_23();
              let classes_3;
              var div_23 = child(div_22);
              var span_13 = child(div_23);
              var text_22 = child(span_13);
              var node_19 = sibling(span_13, 2);
              {
                var consequent_19 = ($$anchor5) => {
                  var span_14 = root_7$3();
                  var text_23 = child(span_14);
                  template_effect(($0) => set_text(text_23, $0), [() => tagLabel(get(msg).tag, get(msg).tagDetail)]);
                  append($$anchor5, span_14);
                };
                var d_2 = /* @__PURE__ */ user_derived(() => tagLabel(get(msg).tag, get(msg).tagDetail));
                if_block(node_19, ($$render) => {
                  if (get(d_2)) $$render(consequent_19);
                });
              }
              var node_20 = sibling(div_23, 2);
              {
                var consequent_20 = ($$anchor5) => {
                  var div_24 = root_21();
                  html(div_24, () => renderMarkdown(get(msg).content, get(siteOrigin)), true);
                  append($$anchor5, div_24);
                };
                var alternate_1 = ($$anchor5) => {
                  var div_25 = root_22();
                  var text_24 = child(div_25);
                  template_effect(() => set_text(text_24, get(msg).content));
                  append($$anchor5, div_25);
                };
                if_block(node_20, ($$render) => {
                  if (get(msg).role === "assistant") $$render(consequent_20);
                  else $$render(alternate_1, -1);
                });
              }
              template_effect(() => {
                classes_3 = set_class(div_22, 1, "msg svelte-61dviv", null, classes_3, { "msg-user": get(msg).role === "user" });
                set_text(text_22, get(msg).role);
              });
              append($$anchor4, div_22);
            });
            append($$anchor3, div_18);
          };
          if_block(node_14, ($$render) => {
            if (!get(selectedId)) $$render(consequent_13);
            else if (get(selectedLoading)) $$render(consequent_14, 1);
            else if (get(transcriptError)) $$render(consequent_15, 2);
            else if (get(selectedMessages)) $$render(consequent_21, 3);
          });
        }
        bind_this(div_14, ($$value) => set(transcriptCol, $$value), () => get(transcriptCol));
        append($$anchor2, div_9);
      };
      if_block(node_8, ($$render) => {
        if (get(items).length === 0 && !get(loading)) $$render(consequent_7);
        else $$render(alternate_2, -1);
      });
    }
    template_effect(
      ($0) => {
        button_1.disabled = get(loading);
        classes = set_class(svg, 0, "svelte-61dviv", null, classes, { spinning: get(loading) });
        set_attribute(use, "href", $0);
      },
      [() => iconHref("refresh")]
    );
    bind_select_value(select, () => get(range), ($$value) => set(range, $$value));
    bind_select_value(select_1, () => get(tagFilter), ($$value) => set(tagFilter, $$value));
    delegated("click", button_1, refresh);
    append($$anchor, fragment);
    pop();
  }
  delegate(["click"]);
  var root$4 = /* @__PURE__ */ from_html(`<div class="muted">Loading…</div>`);
  var root_1$4 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_2$3 = /* @__PURE__ */ from_html(`<div class="banner">No contact requests yet. When a visitor sends the contact form in the chat,
    it shows up here and is emailed to the address on the System prompt tab.</div>`);
  var root_3$3 = /* @__PURE__ */ from_html(`<span class="failed svelte-koi4zy" title="The notification email didn't send. The details are still saved here.">Email failed</span>`);
  var root_4$2 = /* @__PURE__ */ from_html(`<a> </a>`);
  var root_5$2 = /* @__PURE__ */ from_html(`<a target="_blank" rel="noopener noreferrer"> </a>`);
  var root_6$2 = /* @__PURE__ */ from_html(`<div class="drow svelte-koi4zy"><div class="dcell stack svelte-koi4zy" data-label="Date"><span> </span> <!></div> <div class="dcell stack svelte-koi4zy" data-label="Contact"><span class="name svelte-koi4zy"> </span> <!> <!></div> <div class="dcell message svelte-koi4zy" data-label="Message"> </div> <div class="dcell svelte-koi4zy" data-label="Page"><!></div> <div class="dcell action svelte-koi4zy"><button type="button" class="link">View chat</button></div></div>`);
  var root_7$2 = /* @__PURE__ */ from_html(`<div class="dtable leads svelte-koi4zy"><div class="drow head svelte-koi4zy"><div class="dcell svelte-koi4zy">Date</div> <div class="dcell svelte-koi4zy">Contact</div> <div class="dcell svelte-koi4zy">Message</div> <div class="dcell svelte-koi4zy">Page</div> <div class="dcell svelte-koi4zy"></div></div> <!></div>`);
  const $$css$4 = {
    hash: "svelte-koi4zy",
    code: "\n  /* Column total C ≈ 50rem → cards below 900px. */.dtable.leads.svelte-koi4zy {display:grid;grid-template-columns:8rem minmax(12rem, 1fr) minmax(16rem, 2fr) minmax(8rem, 0.8fr) 6rem;row-gap:0.625rem;.drow:where(.svelte-koi4zy) {display:grid;grid-column:1 / -1;grid-template-columns:subgrid;background:var(--clr-base-2);border-radius:0.5rem;padding:0.25rem;&.head {position:sticky;top:3rem; /* under the sticky app header */z-index:1;background:var(--clr-base-3);}&.head .dcell:where(.svelte-koi4zy) {font-weight:600;font-size:0.8rem;color:var(--clr-contrast-3);}}.dcell:where(.svelte-koi4zy) {padding:0.5rem 0.75rem;overflow-wrap:anywhere;font-size:0.875rem;&.stack {display:flex;flex-direction:column;gap:0.25rem;align-items:flex-start;}&.message {white-space:pre-wrap;}&.action {display:flex;align-items:start;justify-content:flex-end;}}\n\n    @media (max-width: 899px) {grid-template-columns:repeat(auto-fit, minmax(min(20rem, 100%), 1fr));gap:1rem;.drow:where(.svelte-koi4zy) {display:flex;flex-flow:row wrap;grid-column:auto;gap:0.5rem;padding:0.875rem;&.head {display:none;}}.dcell:where(.svelte-koi4zy) {flex:1 1 100%;padding:0 0 0.5rem;border-block-end:1px solid var(--clr-base-3);&:last-child {border-block-end:none;padding-block-end:0;justify-content:flex-start;}&[data-label]::before {content:attr(data-label);display:block;font-weight:600;color:var(--clr-contrast-3);font-size:0.75rem;margin-block-end:0.125rem;}}\n    }}.name.svelte-koi4zy {font-weight:500;}.failed.svelte-koi4zy {font-size:0.75rem;font-weight:600;color:var(--clr-danger-contrast);}"
  };
  function Leads($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$4);
    const api = useApi();
    let leads = /* @__PURE__ */ state(proxy([]));
    let loading = /* @__PURE__ */ state(true);
    let error = /* @__PURE__ */ state(null);
    user_effect(() => {
      $$props.agentKey;
      void load();
    });
    async function load() {
      set(loading, true);
      set(error, null);
      try {
        const res = await api.fetch(agentPath($$props.agentKey, "/leads"));
        if (!res.ok) {
          set(error, (await readError(res)).error, true);
          return;
        }
        set(leads, (await res.json()).items, true);
      } catch (e) {
        set(error, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(loading, false);
      }
    }
    function fmtDate(ms) {
      return new Date(ms).toLocaleString(void 0, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });
    }
    function pagePath(url) {
      try {
        return new URL(url).pathname;
      } catch {
        return url;
      }
    }
    var fragment = comment();
    var node = first_child(fragment);
    {
      var consequent = ($$anchor2) => {
        var div = root$4();
        append($$anchor2, div);
      };
      var consequent_1 = ($$anchor2) => {
        var div_1 = root_1$4();
        var text2 = child(div_1);
        template_effect(() => set_text(text2, get(error)));
        append($$anchor2, div_1);
      };
      var consequent_2 = ($$anchor2) => {
        var div_2 = root_2$3();
        append($$anchor2, div_2);
      };
      var alternate = ($$anchor2) => {
        var div_3 = root_7$2();
        var node_1 = sibling(child(div_3), 2);
        each(node_1, 17, () => get(leads), (l) => l.id, ($$anchor3, l) => {
          var div_4 = root_6$2();
          var div_5 = child(div_4);
          var span = child(div_5);
          var text_1 = child(span);
          var node_2 = sibling(span, 2);
          {
            var consequent_3 = ($$anchor4) => {
              var span_1 = root_3$3();
              append($$anchor4, span_1);
            };
            if_block(node_2, ($$render) => {
              if (!get(l).notified) $$render(consequent_3);
            });
          }
          var div_6 = sibling(div_5, 2);
          var span_2 = child(div_6);
          var text_2 = child(span_2);
          var node_3 = sibling(span_2, 2);
          {
            var consequent_4 = ($$anchor4) => {
              var a = root_4$2();
              var text_3 = child(a);
              template_effect(() => {
                set_attribute(a, "href", `mailto:${get(l).email ?? ""}`);
                set_text(text_3, get(l).email);
              });
              append($$anchor4, a);
            };
            if_block(node_3, ($$render) => {
              if (get(l).email) $$render(consequent_4);
            });
          }
          var node_4 = sibling(node_3, 2);
          {
            var consequent_5 = ($$anchor4) => {
              var a_1 = root_4$2();
              var text_4 = child(a_1);
              template_effect(
                ($0) => {
                  set_attribute(a_1, "href", `tel:${$0 ?? ""}`);
                  set_text(text_4, get(l).phone);
                },
                [() => get(l).phone.replace(/[^\d+]/g, "")]
              );
              append($$anchor4, a_1);
            };
            if_block(node_4, ($$render) => {
              if (get(l).phone) $$render(consequent_5);
            });
          }
          var div_7 = sibling(div_6, 2);
          var text_5 = child(div_7);
          var div_8 = sibling(div_7, 2);
          var node_5 = child(div_8);
          {
            var consequent_6 = ($$anchor4) => {
              var a_2 = root_5$2();
              var text_6 = child(a_2);
              template_effect(
                ($0) => {
                  set_attribute(a_2, "href", get(l).pageUrl);
                  set_attribute(a_2, "title", get(l).pageUrl);
                  set_text(text_6, $0);
                },
                [() => pagePath(get(l).pageUrl)]
              );
              append($$anchor4, a_2);
            };
            if_block(node_5, ($$render) => {
              if (get(l).pageUrl) $$render(consequent_6);
            });
          }
          var div_9 = sibling(div_8, 2);
          var button = child(div_9);
          template_effect(
            ($0) => {
              set_text(text_1, $0);
              set_text(text_2, get(l).name);
              set_text(text_5, get(l).message ?? "");
            },
            [() => fmtDate(get(l).createdAt)]
          );
          delegated("click", button, () => $$props.onOpenConversation(get(l).conversationId));
          append($$anchor3, div_4);
        });
        append($$anchor2, div_3);
      };
      if_block(node, ($$render) => {
        if (get(loading)) $$render(consequent);
        else if (get(error)) $$render(consequent_1, 1);
        else if (get(leads).length === 0) $$render(consequent_2, 2);
        else $$render(alternate, -1);
      });
    }
    append($$anchor, fragment);
    pop();
  }
  delegate(["click"]);
  enable_legacy_mode_flag();
  function cubic_out(t) {
    const f = t - 1;
    return f * f * f + 1;
  }
  function split_css_unit(value) {
    const split = typeof value === "string" && value.match(/^\s*(-?[\d.]+)([^\s]*)\s*$/);
    return split ? [parseFloat(split[1]), split[2] || "px"] : [
      /** @type {number} */
      value,
      "px"
    ];
  }
  function fly(node, { delay = 0, duration = 400, easing = cubic_out, x = 0, y = 0, opacity = 0 } = {}) {
    const style = getComputedStyle(node);
    const target_opacity = +style.opacity;
    const transform = style.transform === "none" ? "" : style.transform;
    const od = target_opacity * (1 - opacity);
    const [x_value, x_unit] = split_css_unit(x);
    const [y_value, y_unit] = split_css_unit(y);
    return {
      delay,
      duration,
      easing,
      css: (t, u) => `
			transform: ${transform} translate(${(1 - t) * x_value}${x_unit}, ${(1 - t) * y_value}${y_unit});
			opacity: ${target_opacity - od * u}`
    };
  }
  var root$3 = /* @__PURE__ */ from_html(`<div><span> </span> <button type="button" aria-label="Dismiss" class="svelte-1pbye4v">×</button></div>`);
  var root_1$3 = /* @__PURE__ */ from_html(`<div class="toasts svelte-1pbye4v" aria-live="polite" aria-label="Notifications"></div>`);
  const $$css$3 = {
    hash: "svelte-1pbye4v",
    code: ".toasts.svelte-1pbye4v {position:fixed;inset-block-end:1.5rem;inset-inline:0;display:flex;flex-direction:column;align-items:center;gap:0.5rem;z-index:100;pointer-events:none;}.toast.svelte-1pbye4v {display:flex;align-items:center;gap:0.5rem;max-width:min(28rem, calc(100vw - 2rem));padding:0.6rem 0.75rem 0.6rem 1rem;border-radius:0.375rem;background:var(--clr-success-base);color:var(--clr-success-contrast);border:1px solid var(--clr-success-contrast);box-shadow:0 4px 12px rgb(0 0 0 / 0.15);font-size:0.9rem;text-wrap:balance;pointer-events:auto;&.error {background:var(--clr-danger-base);color:var(--clr-danger-contrast);border-color:color-mix(in srgb, var(--clr-danger-contrast) 30%, var(--clr-danger-base));}button:where(.svelte-1pbye4v) {padding:0 0.25rem;background:none;border:none;color:inherit;font-size:1.1rem;line-height:1;cursor:pointer;opacity:0.7;&:hover {opacity:1;}}}"
  };
  function Toasts($$anchor, $$props) {
    push($$props, false);
    append_styles($$anchor, $$css$3);
    init();
    var div = root_1$3();
    each(div, 5, () => toasts, (t) => t.id, ($$anchor2, t) => {
      var div_1 = root$3();
      let classes;
      var span = child(div_1);
      var text2 = child(span);
      var button = sibling(span, 2);
      template_effect(() => {
        classes = set_class(div_1, 1, "toast svelte-1pbye4v", null, classes, { error: get(t).kind === "error" });
        set_text(text2, get(t).message);
      });
      delegated("click", button, () => dismissToast(get(t).id));
      transition(3, div_1, () => fly, () => ({ y: 8, duration: 150 }));
      append($$anchor2, div_1);
    });
    append($$anchor, div);
    pop();
  }
  delegate(["click"]);
  var root$2 = /* @__PURE__ */ from_html(`<span class="muted"> </span>`);
  var root_1$2 = /* @__PURE__ */ from_html(`<h2 id="cp-plan-title" class="svelte-1b4pri0"> </h2> <p class="svelte-1b4pri0"><strong> </strong> <!> messages left this month<!>. <!></p>`, 1);
  var root_2$2 = /* @__PURE__ */ from_html(`<p class="muted svelte-1b4pri0"> </p>`);
  var root_3$2 = /* @__PURE__ */ from_html(`<p class="muted svelte-1b4pri0">Loading…</p>`);
  var root_4$1 = /* @__PURE__ */ from_html(`<h2 id="cp-plan-title" class="svelte-1b4pri0">Your plan</h2> <!>`, 1);
  var root_5$1 = /* @__PURE__ */ from_html(`<p class="error svelte-1b4pri0"> </p>`);
  var root_6$1 = /* @__PURE__ */ from_html(`<p class="muted svelte-1b4pri0">Scalebloom manages your plan.</p>`);
  var root_7$1 = /* @__PURE__ */ from_html(`<button type="button">Upgrade</button>`);
  var root_8$1 = /* @__PURE__ */ from_html(`<a target="_blank" rel="noopener noreferrer">Manage billing in the dashboard</a>`);
  var root_9 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_10 = /* @__PURE__ */ from_html(`<li> </li>`);
  var root_11 = /* @__PURE__ */ from_html(`<li>No Chatporch branding</li>`);
  var root_12 = /* @__PURE__ */ from_html(`<div class="plan svelte-1b4pri0"><h3 class="svelte-1b4pri0"> </h3> <p class="price svelte-1b4pri0"> <span class="svelte-1b4pri0">/mo</span></p> <ul class="svelte-1b4pri0"><li> </li> <!> <!> <!></ul> <button type="button" class="svelte-1b4pri0"> </button></div>`);
  var root_13 = /* @__PURE__ */ from_html(`<dialog class="dialog svelte-1b4pri0" closedby="any" aria-labelledby="cp-upgrade-title"><div class="dialog-content svelte-1b4pri0"><h2 id="cp-upgrade-title" class="svelte-1b4pri0">Pick a plan</h2> <!> <div class="plans svelte-1b4pri0"></div> <p class="hint svelte-1b4pri0">You'll pay on a secure Stripe page, then come back here.</p></div> <button type="button" class="dialog-close svelte-1b4pri0" aria-label="Close">&times;</button></dialog>`);
  var root_14 = /* @__PURE__ */ from_html(`<section class="plan-card svelte-1b4pri0" aria-labelledby="cp-plan-title"><div class="summary svelte-1b4pri0"><!> <!></div> <div class="actions svelte-1b4pri0"><!></div></section> <!>`, 1);
  const $$css$2 = {
    hash: "svelte-1b4pri0",
    code: ".plan-card.svelte-1b4pri0 {display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem 1.5rem;padding:1rem 1.25rem;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base);h2:where(.svelte-1b4pri0) {margin:0 0 0.25rem;color:var(--clr-contrast);}p:where(.svelte-1b4pri0) {margin:0;font-size:0.875rem;}.error:where(.svelte-1b4pri0) {color:var(--clr-danger-contrast);margin-block-start:0.25rem;}}.summary.svelte-1b4pri0 {flex:1 1 18rem;}.actions.svelte-1b4pri0 {display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;font-size:0.875rem;}.dialog.svelte-1b4pri0 {width:min(40rem, 90vw);max-height:calc(100dvh - 2rem);margin:auto;position:fixed;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base);color:var(--clr-contrast);padding:0;outline:none;overflow:hidden;&[open] {display:flex;flex-direction:column;}&::backdrop {background:rgb(0 0 0 / 0.4);}}.dialog-content.svelte-1b4pri0 {flex:1 1 auto;min-height:0;overflow:auto;padding:1.25rem;h2:where(.svelte-1b4pri0) {margin:0 0 1rem;font-size:1.125rem;color:var(--clr-contrast);}.hint:where(.svelte-1b4pri0) {margin-block:1rem 0;}}.plans.svelte-1b4pri0 {display:grid;grid-template-columns:repeat(auto-fit, minmax(min(14rem, 100%), 1fr));gap:0.75rem;}.plan.svelte-1b4pri0 {display:flex;flex-direction:column;gap:0.5rem;padding:1rem;border:1px solid var(--clr-base-3);border-radius:0.5rem;background:var(--clr-base-2);h3:where(.svelte-1b4pri0) {margin:0;font-size:1rem;}ul:where(.svelte-1b4pri0) {flex:1;margin:0;padding-inline-start:1.125rem;font-size:0.875rem;}button:where(.svelte-1b4pri0) {align-self:flex-start;}}.price.svelte-1b4pri0 {margin:0;font-size:1.5rem;font-weight:600;span:where(.svelte-1b4pri0) {font-size:0.875rem;font-weight:400;color:var(--clr-contrast-3);}}.dialog-close.svelte-1b4pri0 {position:absolute;inset-block-start:0.5rem;inset-inline-end:0.5rem;width:2rem;height:2rem;padding:0;background:none;border:none;border-radius:0.25rem;color:var(--clr-contrast-3);font-size:1.5rem;line-height:1;&:hover {background:var(--clr-base-2);color:var(--clr-contrast);}}"
  };
  function PlanCard($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$2);
    const api = useApi();
    function planLabel(id) {
      const words = id.replace(/[_-]+/g, " ");
      return words.charAt(0).toUpperCase() + words.slice(1);
    }
    let billing = /* @__PURE__ */ state(null);
    let loadError = /* @__PURE__ */ state(null);
    let actionError = /* @__PURE__ */ state(null);
    let busy = /* @__PURE__ */ state(null);
    let needsDashboard = /* @__PURE__ */ state(false);
    let dialogEl = /* @__PURE__ */ state(void 0);
    let currentKnobs = /* @__PURE__ */ user_derived(() => get(billing) ? get(billing).plans[get(billing).plan] : void 0);
    let canCheckout = /* @__PURE__ */ user_derived(() => !!get(billing) && !get(needsDashboard) && !get(billing).hasStripeCustomer && get(billing).billingChannel === "self_serve");
    let upgrades = /* @__PURE__ */ user_derived(() => {
      if (!get(billing)) return [];
      const floor = get(currentKnobs)?.priceUsd ?? 0;
      return Object.entries(get(billing).plans).filter((e) => !!e[1] && e[1].priceUsd > floor).sort((a, b) => a[1].priceUsd - b[1].priceUsd);
    });
    onMount(() => void load());
    async function load() {
      try {
        const res = await api.fetch("/billing");
        if (!res.ok) {
          const err = await readError(res);
          if (err.code === "billing_needs_dashboard") set(needsDashboard, true);
          else set(loadError, err.error, true);
          return;
        }
        set(billing, await res.json(), true);
        set(loadError, null);
      } catch (e) {
        set(loadError, e instanceof Error ? e.message : String(e), true);
      }
    }
    async function choosePlan(plan) {
      if (get(busy)) return;
      set(busy, plan, true);
      set(actionError, null);
      try {
        const res = await api.fetch("/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan, returnUrl: $$props.returnUrl })
        });
        if (!res.ok) {
          const err = await readError(res);
          if (err.code === "billing_needs_dashboard") {
            set(needsDashboard, true);
            get(dialogEl)?.close();
          } else {
            set(actionError, err.error, true);
          }
          return;
        }
        const json = await res.json().catch(() => ({}));
        if (typeof json.url === "string") (window.top ?? window).location.href = json.url;
      } catch (e) {
        set(actionError, e instanceof Error ? e.message : String(e), true);
      } finally {
        set(busy, null);
      }
    }
    function openUpgrade() {
      set(actionError, null);
      get(dialogEl)?.showModal();
    }
    function onDialogClick(e) {
      if (e.target === get(dialogEl)) get(dialogEl)?.close();
    }
    let resetCopy = /* @__PURE__ */ user_derived(() => {
      if (!get(billing)) return null;
      const paid = get(billing).billingChannel === "self_serve" && (get(currentKnobs)?.priceUsd ?? 0) > 0 && get(billing).subscriptionStatus === "active";
      const iso = paid ? get(billing).currentPeriodEnd : get(billing).creditsResetAt;
      if (!iso) return null;
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return null;
      return `Resets ${d.toLocaleDateString(void 0, {
        month: "short",
        day: "numeric",
        ...paid ? {} : { timeZone: "UTC" }
      })}.`;
    });
    var fragment = root_14();
    var section = first_child(fragment);
    var div = child(section);
    var node = child(div);
    {
      var consequent_3 = ($$anchor2) => {
        var fragment_1 = root_1$2();
        var h2 = first_child(fragment_1);
        var text$1 = child(h2);
        var p = sibling(h2, 2);
        var strong = child(p);
        var text_1 = child(strong);
        var node_1 = sibling(strong, 2);
        {
          var consequent = ($$anchor3) => {
            var text_2 = text();
            template_effect(($0) => set_text(text_2, `of ${$0 ?? ""}`), [() => get(currentKnobs).msgs.toLocaleString()]);
            append($$anchor3, text_2);
          };
          if_block(node_1, ($$render) => {
            if (get(currentKnobs)) $$render(consequent);
          });
        }
        var node_2 = sibling(node_1, 2);
        {
          var consequent_1 = ($$anchor3) => {
            var text_3 = text();
            template_effect(
              ($0) => set_text(text_3, `,
          plus ${$0 ?? ""} top-up messages`),
              [() => get(billing).topUpCreditsRemaining.toLocaleString()]
            );
            append($$anchor3, text_3);
          };
          if_block(node_2, ($$render) => {
            if (get(billing).topUpCreditsRemaining > 0) $$render(consequent_1);
          });
        }
        var node_3 = sibling(node_2, 2);
        {
          var consequent_2 = ($$anchor3) => {
            var span = root$2();
            var text_4 = child(span);
            template_effect(() => set_text(text_4, get(resetCopy)));
            append($$anchor3, span);
          };
          if_block(node_3, ($$render) => {
            if (get(resetCopy)) $$render(consequent_2);
          });
        }
        template_effect(
          ($0, $1) => {
            set_text(text$1, `${$0 ?? ""} plan`);
            set_text(text_1, $1);
          },
          [
            () => planLabel(get(billing).plan),
            () => get(billing).messageCreditsRemaining.toLocaleString()
          ]
        );
        append($$anchor2, fragment_1);
      };
      var alternate = ($$anchor2) => {
        var fragment_4 = root_4$1();
        var node_4 = sibling(first_child(fragment_4), 2);
        {
          var consequent_4 = ($$anchor3) => {
            var p_1 = root_2$2();
            var text_5 = child(p_1);
            template_effect(() => set_text(text_5, `We couldn't load your plan (${get(loadError) ?? ""}).`));
            append($$anchor3, p_1);
          };
          var consequent_5 = ($$anchor3) => {
            var p_2 = root_3$2();
            append($$anchor3, p_2);
          };
          if_block(node_4, ($$render) => {
            if (get(loadError)) $$render(consequent_4);
            else if (!get(needsDashboard)) $$render(consequent_5, 1);
          });
        }
        append($$anchor2, fragment_4);
      };
      if_block(node, ($$render) => {
        if (get(billing)) $$render(consequent_3);
        else $$render(alternate, -1);
      });
    }
    var node_5 = sibling(node, 2);
    {
      var consequent_6 = ($$anchor2) => {
        var p_3 = root_5$1();
        var text_6 = child(p_3);
        template_effect(() => set_text(text_6, get(actionError)));
        append($$anchor2, p_3);
      };
      if_block(node_5, ($$render) => {
        if (get(actionError)) $$render(consequent_6);
      });
    }
    var div_1 = sibling(div, 2);
    var node_6 = child(div_1);
    {
      var consequent_7 = ($$anchor2) => {
        var p_4 = root_6$1();
        append($$anchor2, p_4);
      };
      var consequent_9 = ($$anchor2) => {
        var fragment_5 = comment();
        var node_7 = first_child(fragment_5);
        {
          var consequent_8 = ($$anchor3) => {
            var button = root_7$1();
            template_effect(() => button.disabled = get(busy) !== null);
            delegated("click", button, openUpgrade);
            append($$anchor3, button);
          };
          if_block(node_7, ($$render) => {
            if (get(upgrades).length > 0) $$render(consequent_8);
          });
        }
        append($$anchor2, fragment_5);
      };
      var consequent_10 = ($$anchor2) => {
        var a_1 = root_8$1();
        template_effect(() => set_attribute(a_1, "href", $$props.site.dashboardUrl));
        append($$anchor2, a_1);
      };
      if_block(node_6, ($$render) => {
        if (get(billing)?.billingChannel === "agency") $$render(consequent_7);
        else if (get(canCheckout)) $$render(consequent_9, 1);
        else if (get(billing) || get(needsDashboard)) $$render(consequent_10, 2);
      });
    }
    var node_8 = sibling(section, 2);
    {
      var consequent_15 = ($$anchor2) => {
        var dialog = root_13();
        var div_2 = child(dialog);
        var node_9 = sibling(child(div_2), 2);
        {
          var consequent_11 = ($$anchor3) => {
            var div_3 = root_9();
            var text_7 = child(div_3);
            template_effect(() => set_text(text_7, get(actionError)));
            append($$anchor3, div_3);
          };
          if_block(node_9, ($$render) => {
            if (get(actionError)) $$render(consequent_11);
          });
        }
        var div_4 = sibling(node_9, 2);
        each(div_4, 21, () => get(upgrades), ([plan, knobs]) => plan, ($$anchor3, $$item) => {
          var $$array = /* @__PURE__ */ user_derived(() => to_array(get($$item), 2));
          let plan = () => get($$array)[0];
          let knobs = () => get($$array)[1];
          var div_5 = root_12();
          var h3 = child(div_5);
          var text_8 = child(h3);
          var p_5 = sibling(h3, 2);
          var text_9 = child(p_5);
          var ul = sibling(p_5, 2);
          var li = child(ul);
          var text_10 = child(li);
          var node_10 = sibling(li, 2);
          {
            var consequent_12 = ($$anchor4) => {
              var li_1 = root_10();
              var text_11 = child(li_1);
              template_effect(() => set_text(text_11, `${knobs().knowledgeKB ?? ""} KB of knowledge`));
              append($$anchor4, li_1);
            };
            if_block(node_10, ($$render) => {
              if (knobs().knowledgeKB) $$render(consequent_12);
            });
          }
          var node_11 = sibling(node_10, 2);
          {
            var consequent_13 = ($$anchor4) => {
              var li_2 = root_10();
              var text_12 = child(li_2);
              template_effect(() => set_text(text_12, `${knobs().retentionDays ?? ""}-day conversation history`));
              append($$anchor4, li_2);
            };
            if_block(node_11, ($$render) => {
              if (knobs().retentionDays) $$render(consequent_13);
            });
          }
          var node_12 = sibling(node_11, 2);
          {
            var consequent_14 = ($$anchor4) => {
              var li_3 = root_11();
              append($$anchor4, li_3);
            };
            if_block(node_12, ($$render) => {
              if (knobs().removeBranding) $$render(consequent_14);
            });
          }
          var button_1 = sibling(ul, 2);
          var text_13 = child(button_1);
          template_effect(
            ($0, $1, $2) => {
              set_text(text_8, $0);
              set_text(text_9, `$${knobs().priceUsd ?? ""}`);
              set_text(text_10, `${$1 ?? ""} messages a month`);
              button_1.disabled = get(busy) !== null;
              set_text(text_13, $2);
            },
            [
              () => planLabel(plan()),
              () => knobs().msgs.toLocaleString(),
              () => get(busy) === plan() ? "One moment…" : `Upgrade to ${planLabel(plan())}`
            ]
          );
          delegated("click", button_1, () => void choosePlan(plan()));
          append($$anchor3, div_5);
        });
        var button_2 = sibling(div_2, 2);
        bind_this(dialog, ($$value) => set(dialogEl, $$value), () => get(dialogEl));
        delegated("click", dialog, onDialogClick);
        delegated("click", button_2, () => get(dialogEl)?.close());
        append($$anchor2, dialog);
      };
      if_block(node_8, ($$render) => {
        if (get(billing) && get(canCheckout) && get(upgrades).length > 0) $$render(consequent_15);
      });
    }
    append($$anchor, fragment);
    pop();
  }
  delegate(["click"]);
  var root$1 = /* @__PURE__ */ from_html(`<p class="error svelte-1e6qpeo"> </p>`);
  var root_1$1 = /* @__PURE__ */ from_html(`<form class="account-email svelte-1e6qpeo"><label>Account email <input type="email" autocomplete="email" required=""/></label> <div class="row svelte-1e6qpeo"><button type="submit"> </button> <button type="button" class="secondary">Cancel</button></div> <!></form>`);
  var root_2$1 = /* @__PURE__ */ from_html(`<button type="button" class="link svelte-1e6qpeo">Change</button>`);
  var root_3$1 = /* @__PURE__ */ from_html(`<p class="account-email muted svelte-1e6qpeo">Chatporch account: <strong class="svelte-1e6qpeo"> </strong> <!></p> <!>`, 1);
  const $$css$1 = {
    hash: "svelte-1e6qpeo",
    code: ".account-email.svelte-1e6qpeo {margin:0;strong:where(.svelte-1e6qpeo) {color:var(--clr-contrast);font-weight:500;}.link:where(.svelte-1e6qpeo) {margin-inline-start:0.375rem;}}form.account-email.svelte-1e6qpeo {max-inline-size:28rem;}.row.svelte-1e6qpeo {display:flex;gap:0.5rem;}.error.svelte-1e6qpeo {margin:0.25rem 0 0;font-size:0.875rem;color:var(--clr-danger-contrast);}"
  };
  function AccountEmail($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css$1);
    const api = useApi();
    let editing = /* @__PURE__ */ state(false);
    let draft = /* @__PURE__ */ state("");
    let saving = /* @__PURE__ */ state(false);
    let error = /* @__PURE__ */ state(null);
    function startEdit() {
      set(draft, $$props.email, true);
      set(error, null);
      set(editing, true);
    }
    async function save(e) {
      e.preventDefault();
      const next = get(draft).trim();
      if (get(saving) || !next || next === $$props.email) {
        set(editing, false);
        return;
      }
      set(saving, true);
      set(error, null);
      try {
        const res = await api.fetch("/site/owner-email", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: next })
        });
        if (!res.ok) {
          const err = await readError(res);
          set(error, err.error, true);
          if (err.code === "owner_email_locked") $$props.onChanged();
          return;
        }
        set(editing, false);
        toast("Email updated.");
        $$props.onChanged();
      } catch (e2) {
        set(error, e2 instanceof Error ? e2.message : String(e2), true);
      } finally {
        set(saving, false);
      }
    }
    var fragment = comment();
    var node = first_child(fragment);
    {
      var consequent_1 = ($$anchor2) => {
        var form = root_1$1();
        var label = child(form);
        var input = sibling(child(label));
        var div = sibling(label, 2);
        var button = child(div);
        var text2 = child(button);
        var button_1 = sibling(button, 2);
        var node_1 = sibling(div, 2);
        {
          var consequent = ($$anchor3) => {
            var p = root$1();
            var text_1 = child(p);
            template_effect(() => set_text(text_1, get(error)));
            append($$anchor3, p);
          };
          if_block(node_1, ($$render) => {
            if (get(error)) $$render(consequent);
          });
        }
        template_effect(() => {
          input.disabled = get(saving);
          button.disabled = get(saving);
          set_text(text2, get(saving) ? "Saving…" : "Save");
          button_1.disabled = get(saving);
        });
        event("submit", form, save);
        bind_value(input, () => get(draft), ($$value) => set(draft, $$value));
        delegated("click", button_1, () => set(editing, false));
        append($$anchor2, form);
      };
      var alternate = ($$anchor2) => {
        var fragment_1 = root_3$1();
        var p_1 = first_child(fragment_1);
        var strong = sibling(child(p_1));
        var text_2 = child(strong);
        var node_2 = sibling(strong, 2);
        {
          var consequent_2 = ($$anchor3) => {
            var button_2 = root_2$1();
            delegated("click", button_2, startEdit);
            append($$anchor3, button_2);
          };
          if_block(node_2, ($$render) => {
            if ($$props.changeable) $$render(consequent_2);
          });
        }
        var node_3 = sibling(p_1, 2);
        {
          var consequent_3 = ($$anchor3) => {
            var p_2 = root$1();
            var text_3 = child(p_2);
            template_effect(() => set_text(text_3, get(error)));
            append($$anchor3, p_2);
          };
          if_block(node_3, ($$render) => {
            if (get(error)) $$render(consequent_3);
          });
        }
        template_effect(() => set_text(text_2, $$props.email));
        append($$anchor2, fragment_1);
      };
      if_block(node, ($$render) => {
        if (get(editing)) $$render(consequent_1);
        else $$render(alternate, -1);
      });
    }
    append($$anchor, fragment);
    pop();
  }
  delegate(["click"]);
  var root = /* @__PURE__ */ from_html(`<div class="banner error"><strong>Please update the Chatporch plugin.</strong> </div>`);
  var root_1 = /* @__PURE__ */ from_html(`<div class="banner error"> </div>`);
  var root_2 = /* @__PURE__ */ from_html(`<div> </div>`);
  var root_3 = /* @__PURE__ */ from_html(`<p class="hint svelte-65jlhp">Not seeing it on your site? Your caching plugin or CDN (such as
          Cloudflare) may be serving an older copy of your pages. Clear its
          cache, then reload your site.</p>`);
  var root_4 = /* @__PURE__ */ from_html(`<div class="banner"><strong>Preview mode.</strong> We couldn't reach this site at a public
          address, so we can't read its pages. Your bot only knows the site name
          and tagline. Once the site is online at its real address, reconnect
          the plugin there. We'll read your pages and keep the settings you made
          here.</div>`);
  var root_5 = /* @__PURE__ */ from_html(`<div class="overview svelte-65jlhp"><p><span class="dot svelte-65jlhp" aria-hidden="true"></span> <!></p> <!> <!> <!></div>`);
  var root_6 = /* @__PURE__ */ from_html(`<button type="button"> </button>`);
  var root_7 = /* @__PURE__ */ from_html(`<!> <!> <!> <nav class="tabs" aria-label="Chatbot settings"></nav> <!>`, 1);
  var root_8 = /* @__PURE__ */ from_html(`<div class="cp-admin svelte-65jlhp"><!></div> <!>`, 1);
  const $$css = {
    hash: "svelte-65jlhp",
    code: ".cp-admin.svelte-65jlhp {padding:clamp(1rem, 0.5rem + 1.5vw, 2rem);}.overview.svelte-65jlhp {display:flex;flex-direction:column;gap:0.75rem;margin-block-end:1.5rem;}.status.svelte-65jlhp {display:flex;align-items:baseline;gap:0.5rem;margin:0;font-weight:500;.dot:where(.svelte-65jlhp) {flex-shrink:0;inline-size:0.625rem;block-size:0.625rem;border-radius:50%;background:var(--clr-contrast-3);}&.live .dot:where(.svelte-65jlhp) {background:var(--clr-success-contrast);}}.hint.svelte-65jlhp {margin:0;}"
  };
  function AdminApp($$anchor, $$props) {
    push($$props, true);
    append_styles($$anchor, $$css);
    let host = /* @__PURE__ */ user_derived(() => {
      try {
        return new URL($$props.siteUrl).host;
      } catch {
        return $$props.agentKey;
      }
    });
    let upgradeMessage = /* @__PURE__ */ state(null);
    let disconnected = /* @__PURE__ */ state(null);
    const api = createTokenClient({
      apiBase: $$props.apiBase,
      token: $$props.token,
      clientVersion: $$props.clientVersion,
      siteHost: get(host),
      onUnauthorized: (reason) => {
        set(disconnected, get(disconnected) ?? reason, true);
        $$props.onUnauthorized?.(reason);
      },
      onUpgradeRequired: (message) => set(upgradeMessage, message, true)
    });
    provideApi(api);
    const TABS = [
      { id: "systemPrompt", label: "System prompt" },
      { id: "appearance", label: "Appearance" },
      { id: "chatlog", label: "Conversations" },
      { id: "leads", label: "Leads" }
    ];
    let tab = /* @__PURE__ */ state("systemPrompt");
    let conversationId = /* @__PURE__ */ state(null);
    let site = /* @__PURE__ */ state(null);
    let siteError = /* @__PURE__ */ state(null);
    onMount(() => void loadSite());
    async function loadSite() {
      try {
        const res = await api.fetch("/site");
        if (!res.ok) {
          set(siteError, (await readError(res)).error, true);
          return;
        }
        set(site, await res.json(), true);
        set(siteError, null);
      } catch (e) {
        set(siteError, e instanceof Error ? e.message : String(e), true);
      }
    }
    function setTab(t) {
      set(tab, t, true);
      set(conversationId, null);
    }
    function openConversation(id) {
      set(conversationId, id, true);
      set(tab, "chatlog");
    }
    let preview = /* @__PURE__ */ user_derived(() => get(site)?.mode === "preview");
    function noticeClass(level) {
      if (/error|critical|danger|block/i.test(level)) return "error";
      if (/success|ok/i.test(level)) return "success";
      return "";
    }
    var fragment = root_8();
    var div = first_child(fragment);
    var node = child(div);
    {
      var consequent = ($$anchor2) => {
        var div_1 = root();
        var text2 = sibling(child(div_1));
        template_effect(() => set_text(text2, ` ${get(upgradeMessage) ?? ""} Go to Plugins in your WordPress admin and update Chatporch
      AI Chatbot to keep editing your chatbot.`));
        append($$anchor2, div_1);
      };
      var consequent_1 = ($$anchor2) => {
        var div_2 = root_1();
        var text_1 = child(div_2);
        template_effect(() => set_text(text_1, get(disconnected) === "site_mismatch" ? "This connection belongs to a different site address, so it's paused here. Reconnect to link this site to your chatbot." : "This site is no longer connected to Chatporch. Reconnect to keep editing your chatbot."));
        append($$anchor2, div_2);
      };
      var alternate_2 = ($$anchor2) => {
        var fragment_1 = root_7();
        var node_1 = first_child(fragment_1);
        {
          var consequent_2 = ($$anchor3) => {
            var div_3 = root_1();
            var text_2 = child(div_3);
            template_effect(() => set_text(text_2, get(siteError)));
            append($$anchor3, div_3);
          };
          if_block(node_1, ($$render) => {
            if (get(siteError)) $$render(consequent_2);
          });
        }
        var node_2 = sibling(node_1, 2);
        {
          var consequent_3 = ($$anchor3) => {
            var div_4 = root_2();
            var text_3 = child(div_4);
            template_effect(
              ($0) => {
                set_class(div_4, 1, `banner ${$0 ?? ""}`, "svelte-65jlhp");
                set_text(text_3, get(site).notice.message);
              },
              [() => noticeClass(get(site).notice.level)]
            );
            append($$anchor3, div_4);
          };
          if_block(node_2, ($$render) => {
            if (get(site)?.notice) $$render(consequent_3);
          });
        }
        var node_3 = sibling(node_2, 2);
        {
          var consequent_8 = ($$anchor3) => {
            var div_5 = root_5();
            var p = child(div_5);
            let classes;
            var node_4 = sibling(child(p), 2);
            {
              var consequent_4 = ($$anchor4) => {
                var text_4 = text();
                template_effect(() => set_text(text_4, `Your chatbot is live on ${get(host) ?? ""}${get(preview) ? " as a preview" : ""}.`));
                append($$anchor4, text_4);
              };
              var alternate = ($$anchor4) => {
                var text_5 = text("Your chatbot isn't live yet. Fill in the required fields on the\n          System prompt tab to turn it on.");
                append($$anchor4, text_5);
              };
              if_block(node_4, ($$render) => {
                if (get(site).live) $$render(consequent_4);
                else $$render(alternate, -1);
              });
            }
            var node_5 = sibling(p, 2);
            {
              var consequent_5 = ($$anchor4) => {
                var p_1 = root_3();
                append($$anchor4, p_1);
              };
              if_block(node_5, ($$render) => {
                if (get(site).live) $$render(consequent_5);
              });
            }
            var node_6 = sibling(node_5, 2);
            {
              var consequent_6 = ($$anchor4) => {
                AccountEmail($$anchor4, {
                  get email() {
                    return get(site).ownerEmail;
                  },
                  get changeable() {
                    return get(site).ownerEmailChangeable;
                  },
                  onChanged: () => void loadSite()
                });
              };
              if_block(node_6, ($$render) => {
                if (get(site).ownerEmail) $$render(consequent_6);
              });
            }
            var node_7 = sibling(node_6, 2);
            {
              var consequent_7 = ($$anchor4) => {
                var div_6 = root_4();
                append($$anchor4, div_6);
              };
              var alternate_1 = ($$anchor4) => {
                PlanCard($$anchor4, {
                  get site() {
                    return get(site);
                  },
                  get returnUrl() {
                    return $$props.returnUrl;
                  }
                });
              };
              if_block(node_7, ($$render) => {
                if (get(preview)) $$render(consequent_7);
                else $$render(alternate_1, -1);
              });
            }
            template_effect(() => classes = set_class(p, 1, "status svelte-65jlhp", null, classes, { live: get(site).live }));
            append($$anchor3, div_5);
          };
          if_block(node_3, ($$render) => {
            if (get(site)) $$render(consequent_8);
          });
        }
        var nav = sibling(node_3, 2);
        each(nav, 21, () => TABS, (t) => t.id, ($$anchor3, t) => {
          var button = root_6();
          let classes_1;
          var text_6 = child(button);
          template_effect(() => {
            classes_1 = set_class(button, 1, "tab", null, classes_1, { active: get(tab) === get(t).id });
            set_attribute(button, "aria-current", get(tab) === get(t).id ? "page" : void 0);
            set_text(text_6, get(t).label);
          });
          delegated("click", button, () => setTab(get(t).id));
          append($$anchor3, button);
        });
        var node_8 = sibling(nav, 2);
        {
          var consequent_9 = ($$anchor3) => {
            SystemPrompt($$anchor3, {
              get agentKey() {
                return $$props.agentKey;
              },
              get siteUrl() {
                return $$props.siteUrl;
              },
              get preview() {
                return get(preview);
              },
              onChanged: () => void loadSite()
            });
          };
          var consequent_10 = ($$anchor3) => {
            Appearance($$anchor3, {
              get agentKey() {
                return $$props.agentKey;
              }
            });
          };
          var consequent_11 = ($$anchor3) => {
            ChatLog($$anchor3, {
              get agentKey() {
                return $$props.agentKey;
              },
              get agentName() {
                return $$props.agentKey;
              },
              onBack: () => {
              },
              hideHeader: true,
              get openId() {
                return get(conversationId);
              },
              onSelect: (id) => set(conversationId, id, true)
            });
          };
          var consequent_12 = ($$anchor3) => {
            Leads($$anchor3, {
              get agentKey() {
                return $$props.agentKey;
              },
              onOpenConversation: openConversation
            });
          };
          if_block(node_8, ($$render) => {
            if (get(tab) === "systemPrompt") $$render(consequent_9);
            else if (get(tab) === "appearance") $$render(consequent_10, 1);
            else if (get(tab) === "chatlog") $$render(consequent_11, 2);
            else if (get(tab) === "leads") $$render(consequent_12, 3);
          });
        }
        append($$anchor2, fragment_1);
      };
      if_block(node, ($$render) => {
        if (get(upgradeMessage)) $$render(consequent);
        else if (get(disconnected)) $$render(consequent_1, 1);
        else $$render(alternate_2, -1);
      });
    }
    var node_9 = sibling(div, 2);
    Toasts(node_9, {});
    append($$anchor, fragment);
    pop();
  }
  delegate(["click"]);
  const hostCss = "/* Loaded into the shadow root ahead of app.css. `all: initial` stops the WP\n   admin page's inherited text styles (13px body font, letter-spacing…)\n   reaching in; app.css's .cp-root rules then set ours. */\n:host {\n  all: initial;\n  display: block;\n}\n\n/* The inlined sprite. Not display:none: gradients inside a display:none\n   <svg> don't paint in Firefox, which blanks the brand mark. */\n.cp-sprite {\n  position: absolute;\n  inline-size: 0;\n  block-size: 0;\n  overflow: hidden;\n}\n";
  const appCss = `/* root holds theme state.
The triggers below update this state.*/
.cp-root {
  --theme-mode: 'light'; /* Default state */
}
/* Trigger 1: Manual toggle by user (via JS) */
/* Trigger 2: User OS is dark
AND they haven't manually chosen other modes.*/
.cp-root {
  /* Defaults (Light Theme) */
  color-scheme: light;
  --clr-accent-1:         hwb(11 17% 12%);
  --clr-accent-2:         hwb(41 24% 4%);
  --clr-base:             hwb(45 94% 5%);
  --clr-base-2:           hwb(45 88% 10%);
  --clr-base-3:           hwb(40 75% 19%);
  --clr-field:            hwb(0 100% 0%);
  --clr-contrast:         hwb(24 11% 87%);
  --clr-contrast-2:       hwb(12 19% 71%);
  --clr-contrast-3:       hwb(11 20% 65%);
  --clr-success-base:     #b6ffaa;
  --clr-success-contrast: #0f6500;
  --clr-danger-base:      #ffc0ca;
  --clr-danger-contrast:  #8f0015;
  --gradient-base:
    linear-gradient(200deg,
      color-mix(in srgb, var(--clr-accent-2), var(--clr-base) 33%),
      color-mix(in srgb, var(--clr-accent-2), var(--clr-base) 90%),
      color-mix(in srgb, var(--clr-accent-1), var(--clr-base) 66%)
      );
  --shadow-natural: 0 .5rem 1rem rgba(0, 0, 0, 0.07);
  --shadow-neomorphism: .75rem .75rem 1rem 0 rgba(0,0,0,0.05),
                    -.5rem -.5rem .75rem 0 rgba(255,255,255,0.66);

  /* Overrides: Queries :root's computed style for \`--theme-mode\`.*/
}
/* Theme transition */
header,.cp-root,button,img,select,input,option,textarea,span,path {
  transition:
    background-color .5s ease,
    border-color .5s ease,
    fill .5s ease;
}
* {box-sizing: border-box;}
.cp-root{\r
  -moz-text-size-adjust:none;-webkit-text-size-adjust:none;text-size-adjust:none;\r
  scrollbar-gutter:stable;\r
  scroll-behavior: smooth;}
@media (prefers-reduced-motion: reduce) {\r
  *, *::before, *::after {\r
    transition: none !important;animation: none !important;\r
  }\r
  .cp-root {scroll-behavior: auto;}\r
}
.cp-root {\r
  margin: 0;\r
  background: var(--clr-base-2);\r
  color: var(--clr-contrast);\r
  font-size: 1rem;\r
  line-height: 1.5;\r
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif\r
}
/*Global utilities*/
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}
.no-break{white-space:nowrap;}
/*Assetgs*/
svg { display: block; }
img { max-width: 100%; height: auto; }
/*Buttons*/
button{cursor:pointer;background:none;border:none}
button:disabled {opacity: 0.6;cursor: not-allowed;}
/*Forms*/
::placeholder {\r
  color: var(--clr-contrast-2);\r
  opacity: .66;\r
}
/*Reset - Typography - Links*/
p a, div a {font-weight:500;color:var(--clr-accent-1);}
main {
  max-width: 53.75rem;
  margin: 0 auto;
  padding: clamp(1rem, -0.429rem + 3.81vw, 3rem);
}
h1 {
  font-size: 1.5rem;
  margin: 0 0 1.5rem;
}
h2 {
  font-size: 1rem;
  font-weight: 600;
  margin: 1.75rem 0 0.5rem;
  color: var(--clr-contrast-3);
  letter-spacing: 0.04em;
}
.banner {
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
  background: color-mix(in srgb, var(--clr-accent-2) 20%, var(--clr-base));
  color: var(--clr-contrast);
  border: 1px solid var(--clr-accent-2);
  text-wrap: balance;

  &.error {
    background: var(--clr-danger-base);
    color: var(--clr-danger-contrast);
    border-color: color-mix(in srgb, var(--clr-danger-contrast) 30%, var(--clr-danger-base));
  }

  &.success {
    background: var(--clr-success-base);
    color: var(--clr-success-contrast);
    border-color: var(--clr-success-contrast);
  }
}
.topbar {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: var(--clr-contrast-3);
}
button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--clr-accent-1);
  border-radius: 0.375rem;
  background: var(--clr-accent-1);
  color: var(--clr-base);
  font: inherit;
  font-weight: 500;
}
button.link {
  background: none;
  border: none;
  color: var(--clr-contrast-3);
  padding: 0;
  text-decoration: underline;
  font-size: 0.875rem;
}
.agent-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
  margin: 0;

  .agent-key {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.75rem;
    color: var(--clr-contrast-3);
    font-weight: 400;
  }
}
.muted {
  color: var(--clr-contrast-3);
  font-size: 0.875rem;
}
.hint {
  color: var(--clr-contrast-3);
  font-size: 0.75rem;

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.625rem;
    background: var(--clr-base);
    padding: 0 0.25rem;
    border-radius: 0.25rem;
  }
}
input[type="text"],
input[type="number"],
input[type="url"],
input[type="email"],
input[type="search"],
select,
textarea {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--clr-base-3);
  border-radius: 0.375rem;
  font: inherit;
  background: var(--clr-field);
  color: var(--clr-contrast);
  width: 100%;

  &:focus {
    outline: 2px solid var(--clr-accent-1);
    outline-offset: -1px;
  }
}
input[disabled],
select[disabled],
textarea[disabled] {
  background: var(--clr-base);
  color: var(--clr-contrast-3);
  cursor: not-allowed;
}
textarea {
  resize: vertical;
  font-family: inherit;
}
button.secondary {
  background: var(--clr-base-2);
  color: var(--clr-contrast);
  border: 1px solid var(--clr-base-3);
  align-self: flex-start;

  &:hover { background: var(--clr-base); }
}
.save-bar {
  position: sticky;
  bottom: 0;
  background: var(--clr-base-2);
  border-top: 1px solid var(--clr-base-3);
  padding: 0.75rem 1rem;
  margin: 2rem 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.dirty {
  font-size: 0.875rem;
  color: var(--clr-contrast-3);

  &.active {
    color: var(--clr-accent-1);
    font-weight: 500;
  }
}
.save-actions {
  display: flex;
  gap: 0.5rem;
}
/* Tab strip between agent selection and the per-tab view. Scrolls
   horizontally when the labels don't fit (e.g. on phones). The rule line is
   drawn as an inset box-shadow rather than a border-bottom so it lives inside
   the padding box — that way the active tab's accent line can still cleanly
   replace it without needing a negative margin that overflow-x would clip. */
.tabs {
  display: flex;
  gap: 0;
  box-shadow: inset 0 -1px 0 var(--clr-base-3);
  margin-bottom: 1.5rem;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }
}
button.tab {
  flex-shrink: 0;
  background: none;
  border: 0;
  border-bottom: 2px solid transparent;
  color: var(--clr-contrast-3);
  padding: 0.5rem 1rem;
  font: inherit;
  font-size: 0.875rem;
  border-radius: 0;
  white-space: nowrap;

  &:hover { color: var(--clr-contrast); }

  &.active {
    color: var(--clr-accent-1);
    border-bottom-color: var(--clr-accent-1);
  }
}
`;
  const spriteSvg = '<svg xmlns="http://www.w3.org/2000/svg" style="display: none;">\n\n  <!-- Brand -->\n\n  <symbol viewBox="0 0 368 368" id="icon-chatporch">\n    <g clip-path="url(#chatporch-clip)">\n      <path fill="url(#chatporch-grad)" d="M89.8 119.9h188.8a37 37 0 0 1 37 37v114.9a37 37 0 0 1-37 37H151.4L110.3 358l4.1-49.3H89.8a37 37 0 0 1-37-37V156.9a37 37 0 0 1 37-37"/>\n      <path fill="#e14e2c" d="M184.2 9a14 14 0 0 1 11.3 6.2L344.3 126a8.2 8.2 0 0 1-4 14.4H28.1A8.2 8.2 0 0 1 24 126L172.9 15.2A14 14 0 0 1 184.2 9"/>\n      <path fill="#ffddd5" d="M122.6 243a20.5 20.5 0 1 0 0-41 20.5 20.5 0 0 0 0 41M184.2 243a20.5 20.5 0 1 0 0-41 20.5 20.5 0 0 0 0 41M245.8 243a20.5 20.5 0 1 0 0-41 20.5 20.5 0 0 0 0 41"/>\n    </g>\n    <defs>\n      <linearGradient id="chatporch-grad" x1="52.8" x2="52.8" y1="119.9" y2="358" gradientUnits="userSpaceOnUse">\n        <stop stop-color="#ff8a5b"/>\n        <stop offset="1" stop-color="#f4603e"/>\n      </linearGradient>\n      <clipPath id="chatporch-clip">\n        <path fill="#fff" d="M21 9h326.4v349H21z"/>\n      </clipPath>\n    </defs>\n  </symbol>\n\n  <!-- Social / OAuth providers -->\n\n  <symbol viewBox="0 0 18 18" id="icon-google">\n    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>\n    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>\n    <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"/>\n    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.167 6.656 3.58 9 3.58z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-dark_mode">\n    <path fill="currentColor" d="M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Zm0-80q88 0 158-48.5T740-375q-20 5-40 8t-40 3q-123 0-209.5-86.5T364-660q0-20 3-40t8-40q-78 32-126.5 102T200-480q0 116 82 198t198 82Zm-10-270Z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-light_mode">\n    <path fill="currentColor" d="M480-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 80q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480q0 83-58.5 141.5T480-280ZM80-440q-17 0-28.5-11.5T40-480q0-17 11.5-28.5T80-520h80q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440H80Zm720 0q-17 0-28.5-11.5T760-480q0-17 11.5-28.5T800-520h80q17 0 28.5 11.5T920-480q0 17-11.5 28.5T880-440h-80ZM480-760q-17 0-28.5-11.5T440-800v-80q0-17 11.5-28.5T480-920q17 0 28.5 11.5T520-880v80q0 17-11.5 28.5T480-760Zm0 720q-17 0-28.5-11.5T440-80v-80q0-17 11.5-28.5T480-200q17 0 28.5 11.5T520-160v80q0 17-11.5 28.5T480-40ZM226-678l-43-42q-12-11-11.5-28t11.5-29q12-12 29-12t28 12l42 43q11 12 11 28t-11 28q-11 12-27.5 11.5T226-678Zm494 495-42-43q-11-12-11-28.5t11-27.5q11-12 27.5-11.5T734-282l43 42q12 11 11.5 28T777-183q-12 12-29 12t-28-12Zm-42-495q-12-11-11.5-27.5T678-734l42-43q11-12 28-11.5t29 11.5q12 12 12 29t-12 28l-43 42q-12 11-28 11t-28-11ZM183-183q-12-12-12-29t12-28l43-42q12-11 28.5-11t27.5 11q12 11 11.5 27.5T282-226l-42 43q-11 12-28 11.5T183-183Zm297-297Z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-help">\n    <path fill="currentColor" d="M478-240q21 0 35.5-14.5T528-290q0-21-14.5-35.5T478-340q-21 0-35.5 14.5T428-290q0 21 14.5 35.5T478-240Zm2 160q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Zm4-172q25 0 43.5 16t18.5 40q0 22-13.5 39T502-525q-23 20-40.5 44T444-427q0 14 10.5 23.5T479-394q15 0 25.5-10t13.5-25q4-21 18-37.5t30-31.5q23-22 39.5-48t16.5-58q0-51-41.5-83.5T484-720q-38 0-72.5 16T359-655q-7 12-4.5 25.5T368-609q14 8 29 5t25-17q11-15 27.5-23t34.5-8Z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-content_copy">\n    <path fill="currentColor" d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-520q0-17 11.5-28.5T160-720q17 0 28.5 11.5T200-680v520h400q17 0 28.5 11.5T640-120q0 17-11.5 28.5T600-80H200Zm160-240v-480 480Z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-refresh">\n    <path fill="currentColor" d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-70q0-17 11.5-28.5T760-800q17 0 28.5 11.5T800-760v200q0 17-11.5 28.5T760-520H560q-17 0-28.5-11.5T520-560q0-17 11.5-28.5T560-600h128q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q68 0 124.5-34.5T692-367q8-14 22.5-19.5t29.5-.5q16 5 23 21t-1 30q-41 80-117 128t-169 48Z"/>\n  </symbol>\n\n  <symbol viewBox="0 -960 960 960" id="icon-download">\n    <path fill="currentColor" d="M480-337q-8 0-15-2.5t-13-8.5L308-492q-12-12-11.5-28t11.5-28q12-12 28.5-12.5T365-549l75 75v-286q0-17 11.5-28.5T480-800q17 0 28.5 11.5T520-760v286l75-75q12-12 28.5-11.5T652-548q11 12 11.5 28T652-492L508-348q-6 6-13 8.5t-15 2.5ZM240-160q-33 0-56.5-23.5T160-240v-80q0-17 11.5-28.5T200-360q17 0 28.5 11.5T240-320v80h480v-80q0-17 11.5-28.5T760-360q17 0 28.5 11.5T800-320v80q0 33-23.5 56.5T720-160H240Z"/>\n  </symbol>\n\n</svg>\n';
  function mount(el, opts) {
    const root2 = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    root2.replaceChildren();
    const style = document.createElement("style");
    style.textContent = `${hostCss}
${appCss}`;
    const tpl = document.createElement("template");
    tpl.innerHTML = spriteSvg;
    const sprite = tpl.content.querySelector("svg");
    if (sprite) {
      sprite.removeAttribute("style");
      sprite.setAttribute("aria-hidden", "true");
      sprite.setAttribute("class", "cp-sprite");
    }
    const target = document.createElement("div");
    target.className = "cp-root";
    root2.append(style, ...sprite ? [sprite] : [], target);
    const app = mount$1(AdminApp, { target, props: opts });
    return {
      destroy() {
        void unmount(app);
        root2.replaceChildren();
      }
    };
  }
  window.ChatporchAdmin = { mount };
})();
