var Qr = /(%?)(%([sdijo]))/g;
function Xr(t, e) {
  switch (e) {
    case "s":
      return t;
    case "d":
    case "i":
      return Number(t);
    case "j":
      return JSON.stringify(t);
    case "o": {
      if (typeof t == "string")
        return t;
      const a = JSON.stringify(t);
      return a === "{}" || a === "[]" || /^\[object .+?\]$/.test(a) ? t : a;
    }
  }
}
function ft(t, ...e) {
  if (e.length === 0)
    return t;
  let a = 0, s = t.replace(
    Qr,
    (n, o, r, i) => {
      const l = e[a], c = Xr(l, i);
      return o ? n : (a++, c);
    }
  );
  return a < e.length && (s += ` ${e.slice(a).join(" ")}`), s = s.replace(/%{2,2}/g, "%"), s;
}
var Zr = 2;
function ei(t) {
  if (!t.stack)
    return;
  const e = t.stack.split(`
`);
  e.splice(1, Zr), t.stack = e.join(`
`);
}
var ti = class extends Error {
  constructor(e, ...a) {
    super(e), this.message = e, this.name = "Invariant Violation", this.message = ft(e, ...a), ei(this);
  }
}, ae = (t, e, ...a) => {
  if (!t)
    throw new ti(e, ...a);
};
ae.as = (t, e, a, ...s) => {
  if (!e) {
    const n = s.length === 0 ? a : ft(a, ...s);
    let o;
    try {
      o = Reflect.construct(t, [
        n
      ]);
    } catch {
      o = t(n);
    }
    throw o;
  }
};
var Hs = class {
  #e;
  #t;
  constructor() {
    this.#e = [], this.#t = /* @__PURE__ */ new Map();
  }
  get [Symbol.iterator]() {
    return this.#e[Symbol.iterator].bind(this.#e);
  }
  entries() {
    return this.#t.entries();
  }
  /**
  * Return an order-sensitive list of values by the given key.
  */
  get(e) {
    return this.#t.get(e) || [];
  }
  /**
  * Return an order-sensitive list of all values.
  */
  getAll() {
    return this.#e.map(([, e]) => e);
  }
  /**
  * Append a new value to the given key.
  */
  append(e, a) {
    this.#e.push([e, a]), this.#a(e, (s) => s.push(a));
  }
  /**
  * Prepend a new value to the given key.
  */
  prepend(e, a) {
    this.#e.unshift([e, a]), this.#a(e, (s) => s.unshift(a));
  }
  /**
  * Delete the value belonging to the given key.
  * Returns `true` if the value was present and removed, `false` otherwise.
  */
  delete(e, a) {
    if (this.size === 0) return !1;
    const s = this.#t.get(e);
    if (!s) return !1;
    const n = s.indexOf(a);
    return n === -1 ? !1 : (s.splice(n, 1), this.#e.splice(this.#e.findIndex((o) => o[0] === e && o[1] === a), 1), !0);
  }
  /**
  * Delete all values belogning to the given key.
  */
  deleteAll(e) {
    this.size !== 0 && (this.#e = this.#e.filter((a) => a[0] !== e), this.#t.delete(e));
  }
  get size() {
    return this.#e.length;
  }
  clear() {
    this.size !== 0 && (this.#e.length = 0, this.#t.clear());
  }
  #a(e, a) {
    a(this.#t.get(e) || this.#t.set(e, []).get(e));
  }
};
const Gt = Symbol("kDefaultPrevented"), Ue = Symbol("kPropagationStopped"), jt = Symbol("kImmediatePropagationStopped");
var gt = class extends MessageEvent {
  /**
  * @note Keep a placeholder property with the return type
  * because the type must be set somewhere in order to be
  * correctly associated and inferred from the event.
  */
  #e;
  [Gt];
  [Ue];
  [jt];
  constructor(...e) {
    super(e[0], e[1] ?? {}), this[Gt] = !1;
  }
  get defaultPrevented() {
    return this[Gt];
  }
  preventDefault() {
    super.preventDefault(), this[Gt] = !0;
  }
  stopImmediatePropagation() {
    super.stopImmediatePropagation(), this[jt] = !0;
  }
}, _s = class {
  #e;
  #t;
  #a;
  #n;
  #s;
  #i;
  #o;
  hooks;
  constructor() {
    this.#e = new Hs(), this.#t = /* @__PURE__ */ new WeakMap(), this.#a = /* @__PURE__ */ new WeakMap(), this.#n = /* @__PURE__ */ new WeakSet(), this.#s = new Hs(), this.#i = /* @__PURE__ */ new WeakMap(), this.#o = /* @__PURE__ */ new WeakMap(), this.hooks = {
      on: (e, a, s) => {
        if (!s?.signal?.aborted) {
          if (s?.once) {
            const n = a, o = ((...r) => (this.#r(e, o), n(...r)));
            a = o;
          }
          if (this.#s.append(e, a), s && this.#i.set(a, s), s?.signal) {
            const { signal: n } = s, o = () => {
              this.#r(e, a);
            };
            n.addEventListener("abort", o, { once: !0 }), this.#o.set(a, () => {
              n.removeEventListener("abort", o);
            });
          }
        }
      },
      removeListener: (e, a) => {
        this.#r(e, a);
      }
    };
  }
  #r(e, a) {
    this.#s.delete(e, a);
    const s = this.#o.get(a);
    s && (s(), this.#o.delete(a));
  }
  #h(e, a) {
    const s = this.#e.delete(e, a), n = this.#a.get(a);
    return n && (n(), this.#a.delete(a)), s;
  }
  /**
  * Adds a listener for the given event type.
  */
  on(e, a, s) {
    return this.#p(e, a, s), this;
  }
  /**
  * Adds a one-time listener for the given event type.
  */
  once(e, a, s) {
    return this.on(e, a, {
      ...s || {},
      once: !0
    });
  }
  /**
  * Prepends a listener for the given event type.
  */
  earlyOn(e, a, s) {
    return this.#p(e, a, s, "prepend"), this;
  }
  /**
  * Prepends a one-time listener for the given event type.
  */
  earlyOnce(e, a, s) {
    return this.earlyOn(e, a, {
      ...s || {},
      once: !0
    });
  }
  /**
  * Emits the given typed event.
  *
  * @returns {boolean} Returns `true` if the event had any listeners, `false` otherwise.
  */
  emit(e) {
    if (this.#e.size === 0) return !1;
    const a = this.listenerCount(e.type) > 0, s = this.#c(e);
    for (const n of this.#u(e.type)) {
      if (s.event[Ue] != null && s.event[Ue] !== this)
        return s.revoke(), !1;
      if (s.event[jt]) break;
      this.#l(s.event, n);
    }
    return s.revoke(), a;
  }
  /**
  * Emits the given typed event and returns a promise that resolves
  * when all the listeners for that event have settled.
  *
  * @returns {Promise<Array<Emitter.ListenerReturnType>>} A promise that resolves
  * with the return values of all listeners.
  */
  async emitAsPromise(e) {
    if (this.#e.size === 0) return [];
    const a = [], s = this.#c(e);
    for (const n of this.#u(e.type)) {
      if (s.event[Ue] != null && s.event[Ue] !== this)
        return s.revoke(), [];
      if (s.event[jt]) break;
      const o = await Promise.resolve(this.#l(s.event, n));
      this.#d(n) || a.push(o);
    }
    return s.revoke(), Promise.allSettled(a).then((n) => n.map((o) => o.status === "fulfilled" ? o.value : o.reason));
  }
  /**
  * Emits the given event and returns a generator that yields
  * the result of each listener in the order of their registration.
  * This way, you stop exhausting the listeners once you get the expected value.
  */
  *emitAsGenerator(e) {
    if (this.#e.size === 0) return;
    const a = this.#c(e);
    for (const s of this.#u(e.type)) {
      if (a.event[Ue] != null && a.event[Ue] !== this) {
        a.revoke();
        return;
      }
      if (a.event[jt]) break;
      const n = this.#l(a.event, s);
      this.#d(s) || (yield n);
    }
    a.revoke();
  }
  /**
  * Removes a listener for the given event type.
  */
  removeListener(e, a) {
    const s = this.#t.get(a);
    if (this.#h(e, a))
      for (const n of this.#s.get("removeListener").slice()) n(e, a, s);
  }
  /**
  * Removes all listeners for the given event type.
  * If no event type is provided, removes all existing listeners.
  */
  removeAllListeners(e) {
    if (e == null) {
      for (const [s, n] of this.#e.entries()) for (; n.length > 0; ) this.removeListener(s, n[0]);
      for (const [s, n] of [...this.#s]) this.#i.get(n)?.persist || this.#r(s, n);
      return;
    }
    const a = this.listeners(e);
    for (; a.length > 0; ) this.removeListener(e, a[0]);
  }
  /**
  * Returns the list of listeners for the given event type.
  * If no even type is provided, returns all listeners.
  */
  listeners(e) {
    return e == null ? this.#e.getAll() : this.#e.get(e);
  }
  /**
  * Returns the number of listeners for the given event type.
  * If no even type is provided, returns the total number of listeners.
  */
  listenerCount(e) {
    return e == null ? this.#e.size : this.listeners(e).length;
  }
  #p(e, a, s, n = "append") {
    if (!s?.signal?.aborted) {
      for (const o of this.#s.get("newListener").slice()) o(e, a, s);
      if (e === "*" && this.#n.add(a), n === "prepend" ? this.#e.prepend(e, a) : this.#e.append(e, a), s && (this.#t.set(a, s), s.signal)) {
        const { signal: o } = s, r = () => {
          this.removeListener(e, a);
        };
        o.addEventListener("abort", r, { once: !0 }), this.#a.set(a, () => {
          o.removeEventListener("abort", r);
        });
      }
    }
  }
  #c(e) {
    const { stopPropagation: a } = e;
    return e.stopPropagation = () => {
      e[Ue] = this, a.call(e);
    }, {
      event: e,
      revoke() {
        e.stopPropagation = a;
      }
    };
  }
  #l(e, a) {
    for (const n of this.#s.get("beforeEmit").slice()) if (n(e) === !1) return;
    const s = this.#t.get(a);
    if (s?.once) {
      const n = this.#d(a) ? "*" : e.type;
      if (this.#h(n, a)) for (const o of this.#s.get("removeListener").slice()) o(n, a, s);
    }
    return a.call(this, e);
  }
  /**
  * Return a list of all event listeners relevant for the given event type.
  * This includes the explicit event listeners and also typeless event listeners.
  *
  * @note Snapshot the matching listeners before yielding. Listeners can add or
  * remove other listeners during emission (e.g. `earlyOn` unshifts `#list`),
  * which would otherwise shift the live iterator and re-yield prior entries.
  */
  *#u(e) {
    const a = [];
    for (const [s, n] of this.#e) (s === "*" || s === e) && a.push(n);
    yield* a;
  }
  #d(e) {
    return this.#n.has(e);
  }
};
class po {
  constructor(e, a) {
    this.protocol = e, this.data = a, this.events = new _s();
  }
  protocol;
  data;
  events;
}
class ai extends gt {
  frame;
  constructor(e, a) {
    super(e, {}), this.frame = a;
  }
}
class ks {
  emitter;
  constructor() {
    this.emitter = new _s();
  }
  async queue(e) {
    await this.emitter.emitAsPromise(
      // @ts-expect-error Trouble handling a conditional type parameter.
      new ai("frame", e)
    );
  }
  on(e, a, s) {
    this.emitter.on(e, a, s);
  }
  disable() {
    this.emitter.removeAllListeners();
  }
}
function si(t) {
  const e = new URL(t.url);
  return e.protocol === "file:" || /(fonts\.googleapis\.com)/.test(e.hostname) || /node_modules/.test(e.pathname) || e.pathname.includes("@vite") ? !0 : /\.(s?css|less|m?jsx?|m?tsx?|html|ttf|otf|woff|woff2|eot|gif|jpe?g|png|avif|webp|svg|mp4|webm|ogg|mov|mp3|wav|ogg|flac|aac|pdf|txt|csv|json|xml|md|zip|tar|gz|rar|7z)$/i.test(
    e.pathname
  );
}
const ni = "[MSW]";
function bs(t, ...e) {
  const a = ft(t, ...e);
  return `${ni} ${a}`;
}
function oi(t, ...e) {
  console.warn(bs(t, ...e));
}
function ri(t, ...e) {
  console.error(bs(t, ...e));
}
const Q = {
  formatMessage: bs,
  warn: oi,
  error: ri
};
class Ka extends Error {
  constructor(e) {
    super(e), this.name = "InternalError";
  }
}
async function ii(t) {
  try {
    return [null, await t().catch((e) => {
      throw e;
    })];
  } catch (e) {
    return [e, null];
  }
}
function mo() {
  if (typeof navigator < "u" && navigator.product === "ReactNative")
    return !0;
  if (typeof process < "u") {
    const t = process.type;
    return t === "renderer" || t === "worker" ? !1 : !!(process.versions && process.versions.node);
  }
  return !1;
}
var ci = Object.defineProperty, li = (t, e) => {
  for (var a in e)
    ci(t, a, { get: e[a], enumerable: !0 });
}, Va = {};
li(Va, {
  blue: () => di,
  gray: () => Ya,
  green: () => pi,
  red: () => hi,
  yellow: () => ui
});
function ui(t) {
  return `\x1B[33m${t}\x1B[0m`;
}
function di(t) {
  return `\x1B[34m${t}\x1B[0m`;
}
function Ya(t) {
  return `\x1B[90m${t}\x1B[0m`;
}
function hi(t) {
  return `\x1B[31m${t}\x1B[0m`;
}
function pi(t) {
  return `\x1B[32m${t}\x1B[0m`;
}
var va = mo(), fo = class {
  constructor(e) {
    this.name = e, this.prefix = `[${this.name}]`;
    const a = Bs("DEBUG"), s = Bs("LOG_LEVEL");
    a === "1" || a === "true" || typeof a < "u" && this.name.startsWith(a) ? (this.debug = _t(s, "debug") ? be : this.debug, this.info = _t(s, "info") ? be : this.info, this.success = _t(s, "success") ? be : this.success, this.warning = _t(s, "warning") ? be : this.warning, this.error = _t(s, "error") ? be : this.error) : (this.info = be, this.success = be, this.warning = be, this.error = be, this.only = be);
  }
  prefix;
  extend(e) {
    return new fo(`${this.name}:${e}`);
  }
  /**
   * Print a debug message.
   * @example
   * logger.debug('no duplicates found, creating a document...')
   */
  debug(e, ...a) {
    this.logEntry({
      level: "debug",
      message: Ya(e),
      positionals: a,
      prefix: this.prefix,
      colors: {
        prefix: "gray"
      }
    });
  }
  /**
   * Print an info message.
   * @example
   * logger.info('start parsing...')
   */
  info(e, ...a) {
    this.logEntry({
      level: "info",
      message: e,
      positionals: a,
      prefix: this.prefix,
      colors: {
        prefix: "blue"
      }
    });
    const s = new mi();
    return (n, ...o) => {
      s.measure(), this.logEntry({
        level: "info",
        message: `${n} ${Ya(`${s.deltaTime}ms`)}`,
        positionals: o,
        prefix: this.prefix,
        colors: {
          prefix: "blue"
        }
      });
    };
  }
  /**
   * Print a success message.
   * @example
   * logger.success('successfully created document')
   */
  success(e, ...a) {
    this.logEntry({
      level: "info",
      message: e,
      positionals: a,
      prefix: `✔ ${this.prefix}`,
      colors: {
        timestamp: "green",
        prefix: "green"
      }
    });
  }
  /**
   * Print a warning.
   * @example
   * logger.warning('found legacy document format')
   */
  warning(e, ...a) {
    this.logEntry({
      level: "warning",
      message: e,
      positionals: a,
      prefix: `⚠ ${this.prefix}`,
      colors: {
        timestamp: "yellow",
        prefix: "yellow"
      }
    });
  }
  /**
   * Print an error message.
   * @example
   * logger.error('something went wrong')
   */
  error(e, ...a) {
    this.logEntry({
      level: "error",
      message: e,
      positionals: a,
      prefix: `✖ ${this.prefix}`,
      colors: {
        timestamp: "red",
        prefix: "red"
      }
    });
  }
  /**
   * Execute the given callback only when the logging is enabled.
   * This is skipped in its entirety and has no runtime cost otherwise.
   * This executes regardless of the log level.
   * @example
   * logger.only(() => {
   *   logger.info('additional info')
   * })
   */
  only(e) {
    e();
  }
  createEntry(e, a) {
    return {
      timestamp: /* @__PURE__ */ new Date(),
      level: e,
      message: a
    };
  }
  logEntry(e) {
    const {
      level: a,
      message: s,
      prefix: n,
      colors: o,
      positionals: r = []
    } = e, i = this.createEntry(a, s), l = o?.timestamp || "gray", c = o?.prefix || "gray", u = {
      timestamp: Va[l],
      prefix: Va[c]
    };
    this.getWriter(a)(
      [u.timestamp(this.formatTimestamp(i.timestamp))].concat(n != null ? u.prefix(n) : []).concat(Gs(s)).join(" "),
      ...r.map(Gs)
    );
  }
  formatTimestamp(e) {
    return `${e.toLocaleTimeString(
      "en-GB"
    )}:${e.getMilliseconds()}`;
  }
  getWriter(e) {
    switch (e) {
      case "debug":
      case "success":
      case "info":
        return fi;
      case "warning":
        return gi;
      case "error":
        return yi;
    }
  }
}, mi = class {
  startTime;
  endTime;
  deltaTime;
  constructor() {
    this.startTime = performance.now();
  }
  measure() {
    this.endTime = performance.now();
    const e = this.endTime - this.startTime;
    this.deltaTime = e.toFixed(2);
  }
}, be = () => {
};
function fi(t, ...e) {
  if (va) {
    process.stdout.write(ft(t, ...e) + `
`);
    return;
  }
  console.log(t, ...e);
}
function gi(t, ...e) {
  if (va) {
    process.stderr.write(ft(t, ...e) + `
`);
    return;
  }
  console.warn(t, ...e);
}
function yi(t, ...e) {
  if (va) {
    process.stderr.write(ft(t, ...e) + `
`);
    return;
  }
  console.error(t, ...e);
}
function Bs(t) {
  return va ? process.env[t] : globalThis[t]?.toString();
}
function _t(t, e) {
  return t !== void 0 && t !== e;
}
function Gs(t) {
  return typeof t > "u" ? "undefined" : t === null ? "null" : typeof t == "string" ? t : typeof t == "object" ? JSON.stringify(t) : t.toString();
}
var _i = class extends Error {
  constructor(e, a, s) {
    super(
      `Possible EventEmitter memory leak detected. ${s} ${a.toString()} listeners added. Use emitter.setMaxListeners() to increase limit`
    ), this.emitter = e, this.type = a, this.count = s, this.name = "MaxListenersExceededWarning";
  }
}, go = class {
  static listenerCount(e, a) {
    return e.listenerCount(a);
  }
  constructor() {
    this.events = /* @__PURE__ */ new Map(), this.maxListeners = go.defaultMaxListeners, this.hasWarnedAboutPotentialMemoryLeak = !1;
  }
  _emitInternalEvent(e, a, s) {
    this.emit(
      e,
      a,
      s
    );
  }
  _getListeners(e) {
    return Array.prototype.concat.apply([], this.events.get(e)) || [];
  }
  _removeListener(e, a) {
    const s = e.indexOf(a);
    return s > -1 && e.splice(s, 1), [];
  }
  _wrapOnceListener(e, a) {
    const s = (...n) => (this.removeListener(e, s), a.apply(this, n));
    return Object.defineProperty(s, "name", { value: a.name }), s;
  }
  setMaxListeners(e) {
    return this.maxListeners = e, this;
  }
  /**
   * Returns the current max listener value for the `Emitter` which is
   * either set by `emitter.setMaxListeners(n)` or defaults to
   * `Emitter.defaultMaxListeners`.
   */
  getMaxListeners() {
    return this.maxListeners;
  }
  /**
   * Returns an array listing the events for which the emitter has registered listeners.
   * The values in the array will be strings or Symbols.
   */
  eventNames() {
    return Array.from(this.events.keys());
  }
  /**
   * Synchronously calls each of the listeners registered for the event named `eventName`,
   * in the order they were registered, passing the supplied arguments to each.
   * Returns `true` if the event has listeners, `false` otherwise.
   *
   * @example
   * const emitter = new Emitter<{ hello: [string] }>()
   * emitter.emit('hello', 'John')
   */
  emit(e, ...a) {
    const s = this._getListeners(e);
    return s.forEach((n) => {
      n.apply(this, a);
    }), s.length > 0;
  }
  addListener(e, a) {
    this._emitInternalEvent("newListener", e, a);
    const s = this._getListeners(e).concat(a);
    if (this.events.set(e, s), this.maxListeners > 0 && this.listenerCount(e) > this.maxListeners && !this.hasWarnedAboutPotentialMemoryLeak) {
      this.hasWarnedAboutPotentialMemoryLeak = !0;
      const n = new _i(
        this,
        e,
        this.listenerCount(e)
      );
      console.warn(n);
    }
    return this;
  }
  on(e, a) {
    return this.addListener(e, a);
  }
  once(e, a) {
    return this.addListener(
      e,
      this._wrapOnceListener(e, a)
    );
  }
  prependListener(e, a) {
    const s = this._getListeners(e);
    if (s.length > 0) {
      const n = [a].concat(s);
      this.events.set(e, n);
    } else
      this.events.set(e, s.concat(a));
    return this;
  }
  prependOnceListener(e, a) {
    return this.prependListener(
      e,
      this._wrapOnceListener(e, a)
    );
  }
  removeListener(e, a) {
    const s = this._getListeners(e);
    return s.length > 0 && (this._removeListener(s, a), this.events.set(e, s), this._emitInternalEvent("removeListener", e, a)), this;
  }
  /**
   * Alias for `emitter.removeListener()`.
   *
   * @example
   * emitter.off('hello', listener)
   */
  off(e, a) {
    return this.removeListener(e, a);
  }
  removeAllListeners(e) {
    return e ? this.events.delete(e) : this.events.clear(), this;
  }
  /**
   * Returns a copy of the array of listeners for the event named `eventName`.
   */
  listeners(e) {
    return Array.from(this._getListeners(e));
  }
  /**
   * Returns the number of listeners listening to the event named `eventName`.
   */
  listenerCount(e) {
    return this._getListeners(e).length;
  }
  rawListeners(e) {
    return this.listeners(e);
  }
}, yo = go;
yo.defaultMaxListeners = 10;
function Ks(t) {
  return globalThis[t] || void 0;
}
function ki(t, e) {
  globalThis[t] = e;
}
function bi(t) {
  delete globalThis[t];
}
let ve = /* @__PURE__ */ (function(t) {
  return t.INACTIVE = "INACTIVE", t.APPLYING = "APPLYING", t.APPLIED = "APPLIED", t.DISPOSING = "DISPOSING", t.DISPOSED = "DISPOSED", t;
})({});
var _o = class {
  constructor(e) {
    this.symbol = e, this.readyState = ve.INACTIVE, this.emitter = new yo(), this.subscriptions = [], this.logger = new fo(e.description), this.emitter.setMaxListeners(0), this.logger.info("constructing the interceptor...");
  }
  /**
  * Determine if this interceptor can be applied
  * in the current environment.
  */
  checkEnvironment() {
    return !0;
  }
  /**
  * Apply this interceptor to the current process.
  * Returns an already running interceptor instance if it's present.
  */
  apply() {
    const e = this.logger.extend("apply");
    if (e.info("applying the interceptor..."), this.readyState === ve.APPLIED) {
      e.info("intercepted already applied!");
      return;
    }
    if (!this.checkEnvironment()) {
      e.info("the interceptor cannot be applied in this environment!");
      return;
    }
    this.readyState = ve.APPLYING;
    const a = this.getInstance();
    if (a) {
      e.info("found a running instance, reusing..."), this.on = (s, n) => (e.info('proxying the "%s" listener', s), a.emitter.addListener(s, n), this.subscriptions.push(() => {
        a.emitter.removeListener(s, n), e.info('removed proxied "%s" listener!', s);
      }), this), this.readyState = ve.APPLIED;
      return;
    }
    e.info("no running instance found, setting up a new instance..."), this.setup(), this.setInstance(), this.readyState = ve.APPLIED;
  }
  /**
  * Setup the module augments and stubs necessary for this interceptor.
  * This method is not run if there's a running interceptor instance
  * to prevent instantiating an interceptor multiple times.
  */
  setup() {
  }
  /**
  * Listen to the interceptor's public events.
  */
  on(e, a) {
    const s = this.logger.extend("on");
    return this.readyState === ve.DISPOSING || this.readyState === ve.DISPOSED ? (s.info("cannot listen to events, already disposed!"), this) : (s.info('adding "%s" event listener:', e, a), this.emitter.on(e, a), this);
  }
  once(e, a) {
    return this.emitter.once(e, a), this;
  }
  off(e, a) {
    return this.emitter.off(e, a), this;
  }
  removeAllListeners(e) {
    return this.emitter.removeAllListeners(e), this;
  }
  /**
  * Disposes of any side-effects this interceptor has introduced.
  */
  dispose() {
    const e = this.logger.extend("dispose");
    if (this.readyState === ve.DISPOSED) {
      e.info("cannot dispose, already disposed!");
      return;
    }
    if (e.info("disposing the interceptor..."), this.readyState = ve.DISPOSING, !this.getInstance()) {
      e.info("no interceptors running, skipping dispose...");
      return;
    }
    if (this.clearInstance(), e.info("global symbol deleted:", Ks(this.symbol)), this.subscriptions.length > 0) {
      e.info("disposing of %d subscriptions...", this.subscriptions.length);
      for (const a of this.subscriptions) a();
      this.subscriptions = [], e.info("disposed of all subscriptions!", this.subscriptions.length);
    }
    this.emitter.removeAllListeners(), e.info("destroyed the listener!"), this.readyState = ve.DISPOSED;
  }
  getInstance() {
    const e = Ks(this.symbol);
    return this.logger.info("retrieved global instance:", e?.constructor?.name), e;
  }
  setInstance() {
    ki(this.symbol, this), this.logger.info("set global instance!", this.symbol.description);
  }
  clearInstance() {
    bi(this.symbol), this.logger.info("cleared global instance!", this.symbol.description);
  }
};
function ko() {
  return Math.random().toString(16).slice(2);
}
function vi() {
  const t = (e, a) => {
    t.state = "pending", t.resolve = (s) => {
      if (t.state !== "pending")
        return;
      t.result = s;
      const n = (o) => (t.state = "fulfilled", o);
      return e(
        s instanceof Promise ? s : Promise.resolve(s).then(n)
      );
    }, t.reject = (s) => {
      if (t.state === "pending")
        return queueMicrotask(() => {
          t.state = "rejected";
        }), a(t.rejectionReason = s);
    };
  };
  return t;
}
var wi = class extends Promise {
  #e;
  resolve;
  reject;
  constructor(e = null) {
    const a = vi();
    super((s, n) => {
      a(s, n), e?.(a.resolve, a.reject);
    }), this.#e = a, this.resolve = this.#e.resolve, this.reject = this.#e.reject;
  }
  get state() {
    return this.#e.state;
  }
  get rejectionReason() {
    return this.#e.rejectionReason;
  }
  then(e, a) {
    return this.#t(super.then(e, a));
  }
  catch(e) {
    return this.#t(super.catch(e));
  }
  finally(e) {
    return this.#t(super.finally(e));
  }
  #t(e) {
    return Object.defineProperties(e, {
      resolve: { configurable: !0, value: this.resolve },
      reject: { configurable: !0, value: this.reject }
    });
  }
};
function xi(t) {
  try {
    return new URL(t), !0;
  } catch {
    return !1;
  }
}
function Vs(t, e) {
  const a = Object.getOwnPropertySymbols(e).find((s) => s.description === t);
  if (a) return Reflect.get(e, a);
}
const Ys = Symbol("kStatus"), Js = Symbol("kUrl");
var bo = class Te extends Response {
  static {
    this.STATUS_CODES_WITHOUT_BODY = [
      101,
      103,
      204,
      205,
      304
    ];
  }
  static {
    this.STATUS_CODES_WITH_REDIRECT = [
      301,
      302,
      303,
      307,
      308
    ];
  }
  static isConfigurableStatusCode(e) {
    return e >= 200 && e <= 599;
  }
  static isRedirectResponse(e) {
    return Te.STATUS_CODES_WITH_REDIRECT.includes(e);
  }
  /**
  * Returns a boolean indicating whether the given response status
  * code represents a response that can have a body.
  */
  static isResponseWithBody(e) {
    return !Te.STATUS_CODES_WITHOUT_BODY.includes(e);
  }
  static setStatus(e, a) {
    const s = Vs("state", a);
    s ? s.status = e : Object.defineProperty(a, "status", {
      value: e,
      enumerable: !0,
      configurable: !0,
      writable: !1
    }), Object.defineProperty(a, Ys, {
      value: e,
      enumerable: !1
    });
  }
  static setUrl(e, a) {
    if (!e || e === "about:" || !xi(e)) return;
    const s = Vs("state", a);
    s ? s.urlList.push(new URL(e)) : Object.defineProperty(a, "url", {
      value: e,
      enumerable: !0,
      configurable: !0,
      writable: !1
    }), Object.defineProperty(a, Js, {
      value: e,
      enumerable: !1
    });
  }
  /**
  * Parses the given raw HTTP headers into a Fetch API `Headers` instance.
  */
  static parseRawHeaders(e) {
    const a = new Headers();
    for (let s = 0; s < e.length; s += 2) a.append(e[s], e[s + 1]);
    return a;
  }
  /**
  * Safely clones the given `Response`.
  * Coerces response clone exceptions into 500 mocked responses.
  * Handy in the environments that introduce arbitrary response
  * cloning restrictions, like "101 Switching Protocols" cloning
  * in "miniflare".
  */
  static clone(e) {
    try {
      return e.clone();
    } catch (a) {
      return Response.json(a instanceof Error ? {
        name: a.name,
        message: a.message,
        stack: a.stack
      } : {}, {
        status: 500,
        statusText: "Unclonable Response"
      });
    }
  }
  constructor(e, a = {}) {
    const s = a.status ?? 200, n = Te.isConfigurableStatusCode(s) ? s : 200, o = Te.isResponseWithBody(s) ? e : null;
    super(o, {
      status: n,
      statusText: a.statusText,
      headers: a.headers
    }), s !== n && Te.setStatus(s, this), Te.setUrl(a.url, this);
  }
  clone() {
    const e = super.clone(), a = Reflect.get(this, Ys);
    a && Te.setStatus(a, e);
    const s = Reflect.get(this, Js);
    return s && Te.setUrl(s, e), e;
  }
};
new TextEncoder();
function vo(t) {
  if (typeof t == "string") return vo(new URL(t, typeof location < "u" ? location.href : void 0));
  if (t.protocol === "http:" ? t.protocol = "ws:" : t.protocol === "https:" && (t.protocol = "wss:"), t.protocol !== "ws:" && t.protocol !== "wss:")
    throw new SyntaxError(`Failed to construct 'WebSocket': The URL's scheme must be either 'http', 'https', 'ws', or 'wss'. '${t.protocol}' is not allowed.`);
  if (t.hash !== "") throw new SyntaxError(`Failed to construct 'WebSocket': The URL contains a fragment identifier ('${t.hash}'). Fragment identifiers are not allowed in WebSocket URLs.`);
  return t.href;
}
var Si = class Ja extends _o {
  constructor(e) {
    Ja.symbol = Symbol.for(e.name), super(Ja.symbol), this.interceptors = e.interceptors;
  }
  setup() {
    const e = this.logger.extend("setup");
    e.info("applying all %d interceptors...", this.interceptors.length);
    for (const a of this.interceptors)
      e.info('applying "%s" interceptor...', a.constructor.name), a.apply(), e.info("adding interceptor dispose subscription"), this.subscriptions.push(() => a.dispose());
  }
  on(e, a) {
    for (const s of this.interceptors) s.on(e, a);
    return this;
  }
  once(e, a) {
    for (const s of this.interceptors) s.once(e, a);
    return this;
  }
  off(e, a) {
    for (const s of this.interceptors) s.off(e, a);
    return this;
  }
  removeAllListeners(e) {
    for (const a of this.interceptors) a.removeAllListeners(e);
    return this;
  }
};
function Ci(t, e = !0) {
  return [e && t.origin, t.pathname].filter(Boolean).join("");
}
function wo(t) {
  const e = t instanceof URL ? t : new URL(t);
  return typeof location < "u" && e.origin === location.origin ? e.pathname : e.origin + e.pathname;
}
var ca = {
  decodeValues: !0,
  map: !1,
  silent: !1,
  split: "auto"
  // auto = split strings but not arrays
};
function Qs(t) {
  return typeof t != "string" || t in {};
}
function Qa() {
  return /* @__PURE__ */ Object.create(null);
}
function xo(t) {
  return typeof t == "string" && !!t.trim();
}
function Xa(t, e) {
  var a = t.split(";"), s = a.shift();
  if (!xo(s))
    return null;
  var n = Ei(s), o = n.name, r = n.value;
  if (!o && !r)
    return null;
  if (e = e ? Object.assign({}, ca, e) : ca, Qs(o))
    return e.silent || console.warn("set-cookie-parser: dropping cookie due to name:", o), null;
  try {
    r = e.decodeValues ? decodeURIComponent(r) : r;
  } catch (l) {
    e.silent || console.error(
      "set-cookie-parser: failed to decode cookie value. Set options.decodeValues=false to disable decoding.",
      l
    );
  }
  var i = Qa();
  return i.name = o, i.value = r, a.forEach(function(l) {
    var c = l.split("="), u = c.shift().trim().toLowerCase();
    if (Qs(u) || u === "name" || u === "value") {
      e.silent || console.warn("set-cookie-parser: ignoring attribute:", l);
      return;
    }
    var d = c.join("=").trim();
    if (u === "expires") {
      var p = new Date(d);
      Number.isNaN(p.getTime()) ? e.silent || console.error(
        "set-cookie-parser: failed to parse expires time:",
        d
      ) : i.expires = p;
    } else u === "max-age" ? /^-?\d+$/.test(d) ? i.maxAge = parseInt(d, 10) : e.silent || console.error("set-cookie-parser: failed to parse max-age:", d) : u === "secure" ? i.secure = !0 : u === "httponly" ? i.httpOnly = !0 : u === "samesite" ? i.sameSite = d : u === "partitioned" ? i.partitioned = !0 : u && (i[u] = d);
  }), i;
}
function Ei(t) {
  var e = "", a = "", s = t.split("=");
  return s.length > 1 ? (e = s.shift(), a = s.join("=")) : a = t, { name: Xs(e), value: Xs(a) };
}
function Xs(t) {
  for (var e = 0, a = t.length; e < a && Zs(t.charCodeAt(e)); )
    e += 1;
  for (; a > e && Zs(t.charCodeAt(a - 1)); )
    a -= 1;
  return t.substring(e, a);
}
function Zs(t) {
  return t === 32 || t === 9;
}
function pt(t, e) {
  if (e = e ? Object.assign({}, ca, e) : ca, !t)
    return e.map ? Qa() : [];
  if (t.headers)
    if (typeof t.headers.getSetCookie == "function")
      t = t.headers.getSetCookie();
    else if (t.headers["set-cookie"])
      t = t.headers["set-cookie"];
    else {
      var a = t.headers[Object.keys(t.headers).find(function(r) {
        return r.toLowerCase() === "set-cookie";
      })];
      !a && t.headers.cookie && !e.silent && console.warn(
        "Warning: set-cookie-parser appears to have been called on a request object. It is designed to parse Set-Cookie headers from responses, not Cookie headers from requests."
      ), t = a;
    }
  var s = e.split, n = Array.isArray(t);
  if (s === "auto" && (s = !n), n || (t = [t]), t = t.filter(xo), s && (t = t.map(vs).flat()), e.map) {
    var o = Qa();
    return t.reduce(function(r, i) {
      var l = Xa(i, e);
      return l && (r[l.name] = l), r;
    }, o);
  } else
    return t.map(function(r) {
      return Xa(r, e);
    }).filter(Boolean);
}
function vs(t) {
  if (Array.isArray(t))
    return t;
  if (typeof t != "string")
    return [];
  var e = [], a = 0, s, n, o, r, i;
  function l() {
    for (; a < t.length && /\s/.test(t.charAt(a)); )
      a += 1;
    return a < t.length;
  }
  function c() {
    return n = t.charAt(a), n !== "=" && n !== ";" && n !== ",";
  }
  for (; a < t.length; ) {
    for (s = a, i = !1; l(); )
      if (n = t.charAt(a), n === ",") {
        for (o = a, a += 1, l(), r = a; a < t.length && c(); )
          a += 1;
        a < t.length && t.charAt(a) === "=" ? (i = !0, a = r, e.push(t.substring(s, o)), s = a) : a = o + 1;
      } else
        a += 1;
    (!i || a >= t.length) && e.push(t.substring(s, t.length));
  }
  return e;
}
pt.parseSetCookie = pt;
pt.parse = pt;
pt.parseString = Xa;
pt.splitCookiesString = vs;
const Ii = /[^a-z0-9\-#$%&'*+.^_`|~]/i;
function kt(t) {
  if (Ii.test(t) || t.trim() === "") throw new TypeError("Invalid character in header field name");
  return t.trim().toLowerCase();
}
const en = [
  `
`,
  "\r",
  "	",
  " "
], Ai = new RegExp(`(^[${en.join("")}]|$[${en.join("")}])`, "g");
function Ma(t) {
  return t.replace(Ai, "");
}
function bt(t) {
  if (typeof t != "string" || t.length === 0) return !1;
  for (let e = 0; e < t.length; e++) {
    const a = t.charCodeAt(e);
    if (a > 127 || !Pi(a)) return !1;
  }
  return !0;
}
function Pi(t) {
  return ![
    127,
    32,
    "(",
    ")",
    "<",
    ">",
    "@",
    ",",
    ";",
    ":",
    "\\",
    '"',
    "/",
    "[",
    "]",
    "?",
    "=",
    "{",
    "}"
  ].includes(t);
}
function tn(t) {
  if (typeof t != "string" || t.trim() !== t) return !1;
  for (let e = 0; e < t.length; e++) {
    const a = t.charCodeAt(e);
    if (a === 0 || a === 10 || a === 13) return !1;
  }
  return !0;
}
let an;
const ot = Symbol("normalizedHeaders"), qa = Symbol("rawHeaderNames"), sn = ", ";
var ji = class So {
  constructor(e) {
    this[ot] = {}, this[qa] = /* @__PURE__ */ new Map(), this[an] = "Headers", ["Headers", "HeadersPolyfill"].includes(e?.constructor?.name) || e instanceof So || typeof globalThis.Headers < "u" && e instanceof globalThis.Headers ? e.forEach((a, s) => {
      this.append(s, a);
    }, this) : Array.isArray(e) ? e.forEach(([a, s]) => {
      this.append(a, Array.isArray(s) ? s.join(sn) : s);
    }) : e && Object.getOwnPropertyNames(e).forEach((a) => {
      const s = e[a];
      this.append(a, Array.isArray(s) ? s.join(sn) : s);
    });
  }
  [(an = Symbol.toStringTag, Symbol.iterator)]() {
    return this.entries();
  }
  *keys() {
    for (const [e] of this.entries()) yield e;
  }
  *values() {
    for (const [, e] of this.entries()) yield e;
  }
  *entries() {
    let e = Object.keys(this[ot]).sort((a, s) => a.localeCompare(s));
    for (const a of e) if (a === "set-cookie") for (const s of this.getSetCookie()) yield [a, s];
    else yield [a, this.get(a)];
  }
  /**
  * Returns a boolean stating whether a `Headers` object contains a certain header.
  */
  has(e) {
    if (!bt(e)) throw new TypeError(`Invalid header name "${e}"`);
    return this[ot].hasOwnProperty(kt(e));
  }
  /**
  * Returns a `ByteString` sequence of all the values of a header with a given name.
  */
  get(e) {
    if (!bt(e)) throw TypeError(`Invalid header name "${e}"`);
    return this[ot][kt(e)] ?? null;
  }
  /**
  * Sets a new value for an existing header inside a `Headers` object, or adds the header if it does not already exist.
  */
  set(e, a) {
    if (!bt(e) || !tn(a)) return;
    const s = kt(e), n = Ma(a);
    this[ot][s] = Ma(n), this[qa].set(s, e);
  }
  /**
  * Appends a new value onto an existing header inside a `Headers` object, or adds the header if it does not already exist.
  */
  append(e, a) {
    if (!bt(e) || !tn(a)) return;
    const s = kt(e), n = Ma(a);
    let o = this.has(s) ? `${this.get(s)}, ${n}` : n;
    this.set(e, o);
  }
  /**
  * Deletes a header from the `Headers` object.
  */
  delete(e) {
    if (!bt(e) || !this.has(e)) return;
    const a = kt(e);
    delete this[ot][a], this[qa].delete(a);
  }
  /**
  * Traverses the `Headers` object,
  * calling the given callback for each header.
  */
  forEach(e, a) {
    for (const [s, n] of this.entries()) e.call(a, n, s, this);
  }
  /**
  * Returns an array containing the values
  * of all Set-Cookie headers associated
  * with a response
  */
  getSetCookie() {
    const e = this.get("set-cookie");
    return e === null ? [] : e === "" ? [""] : vs(e);
  }
};
const Ti = /[/\\]msw[/\\]src[/\\](.+)/, Mi = /(node_modules)?[/\\]lib[/\\](core|browser|node|native|iife)[/\\]|^[^/\\]*$/;
function qi(t) {
  const e = t.stack;
  if (!e)
    return;
  const s = e.split(`
`).slice(1).find((o) => !(Ti.test(o) || Mi.test(o)));
  return s ? s.replace(/\s*at [^()]*\(([^)]+)\)/, "$1").replace(/^@/, "") : void 0;
}
function Ri(t) {
  return t ? Reflect.has(t, Symbol.iterator) || Reflect.has(t, Symbol.asyncIterator) : !1;
}
var Li = Object.create, Co = Object.defineProperty, Oi = Object.getOwnPropertyDescriptor, Eo = Object.getOwnPropertyNames, zi = Object.getPrototypeOf, Di = Object.prototype.hasOwnProperty, Io = (t, e) => function() {
  return e || (0, t[Eo(t)[0]])((e = { exports: {} }).exports, e), e.exports;
}, $i = (t, e, a, s) => {
  if (e && typeof e == "object" || typeof e == "function")
    for (let n of Eo(e))
      !Di.call(t, n) && n !== a && Co(t, n, { get: () => e[n], enumerable: !(s = Oi(e, n)) || s.enumerable });
  return t;
}, Ni = (t, e, a) => (a = t != null ? Li(zi(t)) : {}, $i(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  Co(a, "default", { value: t, enumerable: !0 }),
  t
)), Ui = Io({
  "node_modules/.pnpm/statuses@2.0.2/node_modules/statuses/codes.json"(t, e) {
    e.exports = {
      100: "Continue",
      101: "Switching Protocols",
      102: "Processing",
      103: "Early Hints",
      200: "OK",
      201: "Created",
      202: "Accepted",
      203: "Non-Authoritative Information",
      204: "No Content",
      205: "Reset Content",
      206: "Partial Content",
      207: "Multi-Status",
      208: "Already Reported",
      226: "IM Used",
      300: "Multiple Choices",
      301: "Moved Permanently",
      302: "Found",
      303: "See Other",
      304: "Not Modified",
      305: "Use Proxy",
      307: "Temporary Redirect",
      308: "Permanent Redirect",
      400: "Bad Request",
      401: "Unauthorized",
      402: "Payment Required",
      403: "Forbidden",
      404: "Not Found",
      405: "Method Not Allowed",
      406: "Not Acceptable",
      407: "Proxy Authentication Required",
      408: "Request Timeout",
      409: "Conflict",
      410: "Gone",
      411: "Length Required",
      412: "Precondition Failed",
      413: "Payload Too Large",
      414: "URI Too Long",
      415: "Unsupported Media Type",
      416: "Range Not Satisfiable",
      417: "Expectation Failed",
      418: "I'm a Teapot",
      421: "Misdirected Request",
      422: "Unprocessable Entity",
      423: "Locked",
      424: "Failed Dependency",
      425: "Too Early",
      426: "Upgrade Required",
      428: "Precondition Required",
      429: "Too Many Requests",
      431: "Request Header Fields Too Large",
      451: "Unavailable For Legal Reasons",
      500: "Internal Server Error",
      501: "Not Implemented",
      502: "Bad Gateway",
      503: "Service Unavailable",
      504: "Gateway Timeout",
      505: "HTTP Version Not Supported",
      506: "Variant Also Negotiates",
      507: "Insufficient Storage",
      508: "Loop Detected",
      509: "Bandwidth Limit Exceeded",
      510: "Not Extended",
      511: "Network Authentication Required"
    };
  }
}), Wi = Io({
  "node_modules/.pnpm/statuses@2.0.2/node_modules/statuses/index.js"(t, e) {
    var a = Ui();
    e.exports = i, i.message = a, i.code = s(a), i.codes = n(a), i.redirect = {
      300: !0,
      301: !0,
      302: !0,
      303: !0,
      305: !0,
      307: !0,
      308: !0
    }, i.empty = {
      204: !0,
      205: !0,
      304: !0
    }, i.retry = {
      502: !0,
      503: !0,
      504: !0
    };
    function s(l) {
      var c = {};
      return Object.keys(l).forEach(function(d) {
        var p = l[d], h = Number(d);
        c[p.toLowerCase()] = h;
      }), c;
    }
    function n(l) {
      return Object.keys(l).map(function(u) {
        return Number(u);
      });
    }
    function o(l) {
      var c = l.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(i.code, c))
        throw new Error('invalid status message: "' + l + '"');
      return i.code[c];
    }
    function r(l) {
      if (!Object.prototype.hasOwnProperty.call(i.message, l))
        throw new Error("invalid status code: " + l);
      return i.message[l];
    }
    function i(l) {
      if (typeof l == "number")
        return r(l);
      if (typeof l != "string")
        throw new TypeError("code must be a number or string");
      var c = parseInt(l, 10);
      return isNaN(c) ? o(l) : r(c);
    }
  }
}), nn = Ni(Wi()), Ao = nn.default || nn;
Ao.message;
var Po = Ao;
/*! Bundled license information:

statuses/index.js:
  (*!
   * statuses
   * Copyright(c) 2014 Jonathan Ong
   * Copyright(c) 2016 Douglas Christopher Wilson
   * MIT Licensed
   *)
*/
const { message: Fi } = Po, jo = /* @__PURE__ */ Symbol("kSetCookie");
function Ye(t = {}) {
  const e = t?.status || 200, a = t?.statusText || Fi[e] || "", s = new Headers(t?.headers);
  return {
    ...t,
    headers: s,
    status: e,
    statusText: a
  };
}
function Hi(t, e) {
  e.type && Object.defineProperty(t, "type", {
    value: e.type,
    enumerable: !0,
    writable: !1
  });
  const a = e.headers.get("set-cookie");
  return a && Object.defineProperty(t, jo, {
    value: a,
    enumerable: !1,
    writable: !1
  }), t;
}
function To(t) {
  return Reflect.get(t, jo);
}
function Bi(t, e) {
  for (const a of Reflect.ownKeys(t)) {
    const s = Object.getOwnPropertyDescriptor(t, a), n = Object.getOwnPropertyDescriptor(
      e,
      a
    );
    s && n == null && Object.defineProperty(e, a, s);
  }
}
const Gi = /* @__PURE__ */ Symbol("bodyType"), vt = /* @__PURE__ */ Symbol.for("kDefaultContentType");
class me extends bo {
  [Gi] = null;
  constructor(e, a) {
    const s = Ye(a);
    super(e, s), Hi(this, s);
  }
  static error() {
    return super.error();
  }
  /**
   * Create a `Response` with a `Content-Type: "text/plain"` body.
   * @example
   * HttpResponse.text('hello world')
   * HttpResponse.text('Error', { status: 500 })
   */
  static text(e, a) {
    const s = Ye(a), n = s.headers.has("Content-Type");
    n || s.headers.set("Content-Type", "text/plain"), s.headers.has("Content-Length") || s.headers.set(
      "Content-Length",
      e ? new Blob([e]).size.toString() : "0"
    );
    const o = new me(e, s);
    return n || Object.defineProperty(o, vt, {
      value: !0,
      enumerable: !1
    }), o;
  }
  /**
   * Create a `Response` with a `Content-Type: "application/json"` body.
   * @example
   * HttpResponse.json({ firstName: 'John' })
   * HttpResponse.json({ error: 'Not Authorized' }, { status: 401 })
   */
  static json(e, a) {
    const s = Ye(a), n = s.headers.has("Content-Type");
    n || s.headers.set("Content-Type", "application/json");
    const o = JSON.stringify(e);
    s.headers.has("Content-Length") || s.headers.set(
      "Content-Length",
      o ? new Blob([o]).size.toString() : "0"
    );
    const r = new me(o, s);
    return n || Object.defineProperty(r, vt, {
      value: !0,
      enumerable: !1
    }), r;
  }
  /**
   * Create a `Response` with a `Content-Type: "application/xml"` body.
   * @example
   * HttpResponse.xml(`<user name="John" />`)
   * HttpResponse.xml(`<article id="abc-123" />`, { status: 201 })
   */
  static xml(e, a) {
    const s = Ye(a), n = s.headers.has("Content-Type");
    n || s.headers.set("Content-Type", "text/xml");
    const o = new me(e, s);
    return n || Object.defineProperty(o, vt, {
      value: !0,
      enumerable: !1
    }), o;
  }
  /**
   * Create a `Response` with a `Content-Type: "text/html"` body.
   * @example
   * HttpResponse.html(`<p class="author">Jane Doe</p>`)
   * HttpResponse.html(`<main id="abc-123">Main text</main>`, { status: 201 })
   */
  static html(e, a) {
    const s = Ye(a), n = s.headers.has("Content-Type");
    n || s.headers.set("Content-Type", "text/html");
    const o = new me(e, s);
    return n || Object.defineProperty(o, vt, {
      value: !0,
      enumerable: !1
    }), o;
  }
  /**
   * Create a `Response` with an `ArrayBuffer` body.
   * @example
   * const buffer = new ArrayBuffer(3)
   * const view = new Uint8Array(buffer)
   * view.set([1, 2, 3])
   *
   * HttpResponse.arrayBuffer(buffer)
   */
  static arrayBuffer(e, a) {
    const s = Ye(a), n = s.headers.has("Content-Type");
    n || s.headers.set("Content-Type", "application/octet-stream"), e && !s.headers.has("Content-Length") && s.headers.set("Content-Length", e.byteLength.toString());
    const o = new me(e, s);
    return n || Object.defineProperty(o, vt, {
      value: !0,
      enumerable: !1
    }), o;
  }
  /**
   * Create a `Response` with a `FormData` body.
   * @example
   * const data = new FormData()
   * data.set('name', 'Alice')
   *
   * HttpResponse.formData(data)
   */
  static formData(e, a) {
    return new me(e, Ye(a));
  }
}
function Ki() {
  const t = ((e, a) => {
    t.state = "pending", t.resolve = (s) => {
      if (t.state !== "pending") return;
      t.result = s;
      const n = (o) => (t.state = "fulfilled", o);
      return e(s instanceof Promise ? s : Promise.resolve(s).then(n));
    }, t.reject = (s) => {
      if (t.state === "pending")
        return queueMicrotask(() => {
          t.state = "rejected";
        }), a(t.rejectionReason = s);
    };
  });
  return t;
}
var Vi = class extends Promise {
  #e;
  resolve;
  reject;
  constructor(e = null) {
    const a = Ki();
    super((s, n) => {
      a(s, n), e?.(a.resolve, a.reject);
    }), this.#e = a, this.resolve = this.#e.resolve, this.reject = this.#e.reject;
  }
  get state() {
    return this.#e.state;
  }
  get rejectionReason() {
    return this.#e.rejectionReason;
  }
  then(e, a) {
    return this.#t(super.then(e, a));
  }
  catch(e) {
    return this.#t(super.catch(e));
  }
  finally(e) {
    return this.#t(super.finally(e));
  }
  #t(e) {
    return Object.defineProperties(e, {
      resolve: {
        configurable: !0,
        value: this.resolve
      },
      reject: {
        configurable: !0,
        value: this.reject
      }
    });
  }
};
function Yi(t) {
  if (t.body == null || t.bodyUsed || t.body.locked)
    return null;
  const e = new Vi(), a = t.body.getReader(), s = new ReadableStream({
    async pull(o) {
      try {
        const r = await a.read();
        if (r.done) {
          e.resolve(), o.close();
          return;
        }
        o.enqueue(r.value);
      } catch (r) {
        throw e.resolve(), r;
      }
    },
    async cancel(o) {
      e.resolve(), await a.cancel(o);
    }
  }), n = new bo(s, {
    status: t.status,
    statusText: t.statusText,
    headers: t.headers
  });
  return Bi(t, n), {
    response: n,
    settled: e
  };
}
class Ot {
  static cache = /* @__PURE__ */ new WeakMap();
  kind = "request";
  resolver;
  resolverIterator;
  resolverIteratorResult;
  resolverIteratorCleanups;
  options;
  scheduledCleanups;
  info;
  /**
   * Indicates whether this request handler has been used
   * (its resolver has successfully executed).
   */
  isUsed;
  constructor(e) {
    this.resolver = e.resolver, this.options = e.options, this.scheduledCleanups = /* @__PURE__ */ new Map();
    const a = qi(new Error());
    this.info = {
      ...e.info,
      callFrame: a
    }, this.isUsed = !1;
  }
  /**
   * Reset the runtime state accumulated during response resolution,
   * such as generator iterator progress. Called when this handler is
   * removed from the active handlers list so re-adding it later starts
   * from a clean state.
   */
  reset() {
    this.scheduledCleanups.clear();
    const e = this.resolverIterator;
    this.resolverIterator = void 0, this.resolverIteratorResult = void 0, this.resolverIteratorCleanups = void 0, typeof e?.return == "function" && Promise.resolve(e.return());
  }
  /**
   * Restore this handler so it can match requests again after being
   * exhausted (e.g. via `{ once: true }`). Also clears any accumulated
   * resolution state.
   */
  restore() {
    this.options?.once && (this.reset(), this.isUsed = !1);
  }
  /**
   * Parse the intercepted request to extract additional information from it.
   * Parsed result is then exposed to other methods of this request handler.
   */
  async parse(e) {
    return {};
  }
  /**
   * Test if this handler matches the given request.
   *
   * This method is not used internally but is exposed
   * as a convenience method for consumers writing custom
   * handlers.
   */
  async test(e) {
    const a = await this.parse({
      request: e.request,
      resolutionContext: e.resolutionContext
    });
    return this.predicate({
      request: e.request,
      parsedResult: a,
      resolutionContext: e.resolutionContext
    });
  }
  extendResolverArgs(e) {
    return {};
  }
  // Clone the request instance before it's passed to the handler phases
  // and the response resolver so we can always read it for logging.
  // We only clone it once per request to avoid unnecessary overhead.
  cloneRequestOrGetFromCache(e) {
    const a = Ot.cache.get(e);
    if (typeof a < "u")
      return a;
    const s = e.clone();
    return Ot.cache.set(e, s), s;
  }
  /**
   * Execute this request handler and produce a mocked response
   * using the given resolver function.
   */
  async run(e) {
    if (this.isUsed && this.options?.once)
      return null;
    const a = this.cloneRequestOrGetFromCache(e.request), s = await this.parse({
      request: e.request,
      resolutionContext: e.resolutionContext
    });
    if (!await this.predicate({
      request: e.request,
      parsedResult: s,
      resolutionContext: e.resolutionContext
    }) || this.isUsed && this.options?.once)
      return null;
    this.isUsed = !0;
    const o = this.wrapResolver(this.resolver), r = this.extendResolverArgs({
      request: e.request,
      parsedResult: s
    }), i = new AbortController();
    let l;
    const c = () => (l == null && (e.request.signal.aborted || e.request.signal.addEventListener(
      "abort",
      () => this.runScheduledCleanups(e.requestId),
      {
        once: !0,
        signal: i.signal
      }
    ), l = (h) => {
      this.scheduleCleanup(e.requestId, h), e.request.signal.aborted && this.runScheduledCleanups(e.requestId);
    }), l), d = await o({
      ...r,
      get finalize() {
        return c();
      },
      requestId: e.requestId,
      request: e.request
    }).catch((h) => {
      if (h instanceof Response)
        return h;
      throw h;
    }).finally(() => {
      i.abort();
    });
    return d && Ji(d), this.createExecutionResult({
      // Pass the cloned request to the result so that logging
      // and other consumers could read its body once more.
      request: a,
      requestId: e.requestId,
      response: d,
      parsedResult: s
    });
  }
  wrapResolver(e) {
    return async (a) => {
      if (!this.resolverIterator) {
        let r;
        try {
          r = await e(a);
        } catch (l) {
          throw await this.runScheduledCleanups(a.requestId), l;
        }
        if (!Ri(r))
          return this.complete({
            request: a.request,
            requestId: a.requestId,
            response: r
          });
        const i = this.scheduledCleanups.get(a.requestId);
        i != null && i.length > 0 && (this.resolverIteratorCleanups = i, this.scheduledCleanups.delete(a.requestId)), this.resolverIterator = Symbol.iterator in r ? r[Symbol.iterator]() : r[Symbol.asyncIterator]();
      }
      this.isUsed = !1;
      const { done: s, value: n } = await this.resolverIterator.next(), o = await n;
      return o && (this.resolverIteratorResult = o.clone()), s ? (this.isUsed = !0, this.complete({
        request: a.request,
        requestId: a.requestId,
        response: this.resolverIteratorResult?.clone()
      })) : o;
    };
  }
  createExecutionResult(e) {
    return {
      handler: this,
      request: e.request,
      requestId: e.requestId,
      response: e.response,
      parsedResult: e.parsedResult
    };
  }
  scheduleCleanup(e, a) {
    if (this.resolverIterator) {
      (this.resolverIteratorCleanups ||= []).unshift(a);
      return;
    }
    const s = this.scheduledCleanups.get(e) || [];
    s.unshift(a), this.scheduledCleanups.set(e, s);
  }
  async exhaustCleanups(e) {
    const a = [];
    for (const s of e)
      try {
        await s();
      } catch (n) {
        n instanceof Error && a.push(n);
      }
    a.length > 0 && Q.error(
      'Failed to execute cleanup for request handler "%s"',
      this.info.header,
      new AggregateError(
        a,
        `Failed to execute cleanup for request handler "${this.info.header}"`
      )
    );
  }
  /**
   * Remove and return the cleanups scheduled for the given request
   * (or the pending iterator cleanups for generator resolvers).
   */
  takeScheduledCleanups(e) {
    if (this.resolverIterator && this.resolverIteratorCleanups != null && this.resolverIteratorCleanups.length > 0) {
      const s = this.resolverIteratorCleanups;
      return this.resolverIteratorCleanups = void 0, s;
    }
    const a = this.scheduledCleanups.get(e);
    if (!(!a || a.length === 0))
      return this.scheduledCleanups.delete(e), a;
  }
  async runScheduledCleanups(e) {
    const a = this.takeScheduledCleanups(e);
    a && await this.exhaustCleanups(a);
  }
  /**
   * Conclude the response resolution for the given request.
   * Runs the scheduled cleanups immediately for responses without a
   * `ReadableStream` body. For streamed responses, returns an observed
   * copy of the response and defers the cleanups until its body settles
   * (is read to completion, errored, or canceled) or the request is
   * aborted, whichever comes first.
   */
  async complete(e) {
    const a = this.takeScheduledCleanups(e.requestId);
    if (!a)
      return e.response;
    const s = e.response ? Yi(e.response) : null;
    if (!s)
      return await this.exhaustCleanups(a), e.response;
    const n = new AbortController(), o = () => {
      n.signal.aborted || (n.abort(), this.exhaustCleanups(a));
    };
    return s.settled.then(o), e.request.signal.aborted ? o() : e.request.signal.addEventListener("abort", o, {
      once: !0,
      signal: n.signal
    }), s.response;
  }
}
function Ji(t) {
  if (typeof document > "u")
    return;
  const e = To(t);
  if (!e)
    return;
  const a = ji.prototype.getSetCookie.call(
    new Headers([["set-cookie", e]])
  );
  for (const s of a)
    document.cookie = s;
}
const Qi = async ({
  request: t,
  requestId: e,
  handlers: a,
  resolutionContext: s
}) => {
  let n = null, o = null;
  for (const r of a)
    if (o = await r.run({ request: t, requestId: e, resolutionContext: s }), o !== null && (n = r), o?.response)
      break;
  return n ? {
    handler: n,
    parsedResult: o?.parsedResult,
    response: o?.response
  } : null;
};
function Mo(t, e) {
  return t.endsWith(e) ? t.length === e.length || t[t.length - e.length - 1] === "." : !1;
}
function Xi(t, e) {
  const a = t.length - e.length - 2, s = t.lastIndexOf(".", a);
  return s === -1 ? t : t.slice(s + 1);
}
function Zi(t, e, a) {
  if (a.validHosts !== null) {
    const n = a.validHosts;
    for (const o of n)
      if (
        /*@__INLINE__*/
        Mo(e, o)
      )
        return o;
  }
  let s = 0;
  if (e.startsWith("."))
    for (; s < e.length && e[s] === "."; )
      s += 1;
  return t.length === e.length - s ? null : (
    /*@__INLINE__*/
    Xi(e, t)
  );
}
const R = String.prototype.charCodeAt, ta = /[\t\n\r]/g, ec = /[\t\n\r]/, tc = /[\x00-\x20#%/:<>?@[\\\]^|\x7f]/;
let Za = !1, es = !1;
function on(t) {
  return t >= 97 && t <= 122 || // a-z
  t >= 48 && t <= 57 || // 0-9
  t > 127 || // non-ASCII (accepted, not punycode-checked)
  t >= 65 && t <= 90 || // A-Z (becomes valid once lowercased)
  t === 45 || // '-'
  t === 95;
}
function rt(t, e, a) {
  return ec.test(t) ? lt(t.replace(ta, ""), e, a) : null;
}
function qo(t) {
  return (t | 32) >= 97 && (t | 32) <= 122 || // [a-zA-Z] (fold letters only)
  t >= 48 && t <= 57 || // [0, 9]
  t === 46 || // '.'
  t === 45 || // '-'
  t === 43;
}
function ac(t) {
  let e;
  try {
    e = decodeURIComponent(t);
  } catch {
    return null;
  }
  if (tc.test(e))
    return null;
  let a = e.length;
  for (; a > 1 && R.call(e, a - 1) === 46; )
    a -= 1;
  return e.slice(0, a).toLowerCase();
}
function rn(t, e, a) {
  const s = R.call(t, e) | 32;
  if (e === a || s < 97 || s > 122)
    return !1;
  for (let n = e + 1; n < a; n += 1)
    if (!qo(R.call(t, n)))
      return !1;
  return !0;
}
function Ra(t, e, a) {
  const s = a - e, n = R.call(t, e) | 32;
  if (s === 2)
    return n === 119 && (R.call(t, e + 1) | 32) === 115 ? 1 : 0;
  if (s === 3) {
    const o = R.call(t, e + 1) | 32, r = R.call(t, e + 2) | 32;
    return n === 119 && o === 115 && r === 115 || n === 102 && o === 116 && r === 112 ? 1 : 0;
  } else if (s === 4) {
    const o = R.call(t, e + 1) | 32, r = R.call(t, e + 2) | 32, i = R.call(t, e + 3) | 32;
    return n === 104 && o === 116 && r === 116 && i === 112 ? 1 : n === 102 && o === 105 && r === 108 && i === 101 ? 2 : 0;
  } else if (s === 5)
    return n === 104 && (R.call(t, e + 1) | 32) === 116 && (R.call(t, e + 2) | 32) === 116 && (R.call(t, e + 3) | 32) === 112 && (R.call(t, e + 4) | 32) === 115 ? 1 : 0;
  return 0;
}
function lt(t, e, a = !1) {
  let s = 0, n = t.length, o = !1, r = !1, i = !0;
  if (Za = !1, es = !1, !e) {
    for (; s < t.length && R.call(t, s) <= 32; )
      s += 1;
    if (R.call(t, s + 4) === 58 && (R.call(t, s) | 32) === 100 && (R.call(t, s + 1) | 32) === 97 && (R.call(t, s + 2) | 32) === 116 && (R.call(t, s + 3) | 32) === 97 || R.call(t, s + 10) === 58 && (R.call(t, s) | 32) === 106 && (R.call(t, s + 1) | 32) === 97 && (R.call(t, s + 2) | 32) === 118 && (R.call(t, s + 3) | 32) === 97 && (R.call(t, s + 4) | 32) === 115 && (R.call(t, s + 5) | 32) === 99 && (R.call(t, s + 6) | 32) === 114 && (R.call(t, s + 7) | 32) === 105 && (R.call(t, s + 8) | 32) === 112 && (R.call(t, s + 9) | 32) === 116)
      return null;
    for (; n > s + 1 && R.call(t, n - 1) <= 32; )
      n -= 1;
    if ((R.call(t, s) === 47 || R.call(t, s) === 92) && (R.call(t, s + 1) === 47 || R.call(t, s + 1) === 92))
      for (s += 2; R.call(t, s) === 47 || R.call(t, s) === 92; )
        s += 1;
    else {
      let f = R.call(t, s + 4) === 115 ? s + 5 : s + 4;
      if ((R.call(t, s) !== 104 || R.call(t, s + 1) !== 116 || R.call(t, s + 2) !== 116 || R.call(t, s + 3) !== 112 || R.call(t, f) !== 58 || R.call(t, f + 1) !== 47) && (f = t.indexOf(":/", s)), f !== -1) {
        const g = Ra(t, s, f);
        if (g === 1)
          for (s = f + 2; R.call(t, s) === 47 || R.call(t, s) === 92; )
            s += 1;
        else if (g === 2) {
          s = f + 1;
          let b = 0;
          for (; (R.call(t, s) === 47 || R.call(t, s) === 92) && b < 2; )
            s += 1, b += 1;
          if (b < 2)
            return rt(t, e, a);
        } else if (!rn(t, s, s + 1))
          f = -1;
        else {
          for (let b = s; b < f; b += 1) {
            const x = R.call(t, b);
            if (!qo(x)) {
              if (x === 9 || x === 10 || x === 13)
                return lt(t.replace(ta, ""), e, a);
              if (x === 58 && Ra(t, s, b) !== 1) {
                for (let y = b; y < f; y += 1) {
                  const P = R.call(t, y);
                  if (P === 47 || P === 92 || P === 63 || P === 35) {
                    f = -1;
                    break;
                  }
                }
                if (f !== -1)
                  return rt(t, e, a);
              }
              f = -1;
              break;
            }
          }
          if (f !== -1)
            if (R.call(t, f + 2) === 47)
              i = !1, s = f + 3;
            else
              return rt(t, e, a);
        }
      }
      if (f === -1 && R.call(t, s) !== 91) {
        let g = -1;
        for (let b = s; b < n; b += 1) {
          const x = R.call(t, b);
          if (x === 9 || x === 10 || x === 13)
            return lt(t.replace(ta, ""), e, a);
          if (x === 58) {
            g = b;
            break;
          }
          if (x === 47 || x === 92 || x === 63 || x === 35)
            break;
        }
        if (g !== -1) {
          const b = Ra(t, s, g);
          let x = !1;
          for (let y = b === 2 ? n : g + 1; y < n; y += 1) {
            const P = R.call(t, y);
            if (P === 47 || P === 92 || P === 63 || P === 35)
              break;
            if (P === 64) {
              x = !0;
              break;
            }
          }
          if (!x) {
            let y = b === 0, P = g + 1;
            for (; P < n; P += 1) {
              const q = R.call(t, P);
              if (q === 47 || q === 92 || q === 63 || q === 35)
                break;
              if (q < 48 || q > 57) {
                y = !1;
                break;
              }
            }
            if (P === g + 1 && (y = !1), !y)
              if (b === 0) {
                let q = !1;
                for (let D = g + 1; D < n; D += 1) {
                  const z = R.call(t, D);
                  if (z === 47 || z === 92 || z === 63 || z === 35)
                    break;
                  if (z === 58) {
                    q = !0;
                    break;
                  }
                }
                const L = R.call(t, P);
                if (!q && (rn(t, s, g) || P < n && L !== 47 && L !== 92 && L !== 63 && L !== 35))
                  return rt(t, e, a);
              } else if (s = g + 1, b === 2) {
                let q = 0;
                for (; (R.call(t, s) === 47 || R.call(t, s) === 92) && q < 2; )
                  s += 1, q += 1;
                if (q < 2)
                  return rt(t, e, a);
              } else
                for (; R.call(t, s) === 47 || R.call(t, s) === 92; )
                  s += 1;
          }
        }
      }
    }
    let c = -1, u = -1, d = -1, p = !1, h = a, _ = s - 1, C = -1;
    if (a && s < n) {
      const f = R.call(t, s);
      // Keep these parens: they scope /*@__INLINE__*/ for terser.
      // prettier-ignore
      (!/*@__INLINE__*/
      (on(f) || f === 46 || f === 95) || f === 45) && (h = !1);
    }
    for (let f = s; f < n; f += 1) {
      const g = R.call(t, f);
      if (g < 64)
        if (g === 47 || g === 35 || g === 63) {
          n = f;
          break;
        } else g === 58 ? (d === -1 && (d = f), u = f) : g === 9 || g === 10 || g === 13 ? p = !0 : a && (g === 46 ? ((f - _ > 64 || C === 46 || C === 45) && (h = !1), _ = f) : (g < 48 || g > 57) && (g !== 45 || C === 46) && (h = !1));
      else if (i && g === 92) {
        n = f;
        break;
      } else g === 64 ? (c = f, d = -1) : g >= 65 && g <= 90 ? o = !0 : a && !/*@__INLINE__*/
      on(g) && (h = !1);
      a && (C = g);
    }
    if (p)
      return lt(t.replace(ta, ""), e, a);
    if (c !== -1 && c >= s && c < n && (s = c + 1), R.call(t, s) === 91) {
      const f = t.indexOf("]", s);
      return f !== -1 && f < n && (f + 1 === n || R.call(t, f + 1) === 58) ? (es = !0, t.slice(s + 1, f).toLowerCase()) : null;
    } else u !== -1 && u > s && u < n && // A host:port has exactly one ':' in the host (so its first ':' is its
    // last); a bare, unbracketed IPv6 literal ("2a01:e35::1") has >= 2, so
    // its first ':' precedes the last. Only the former has a ':port' to trim.
    d === u && (n = u);
    if (s >= n)
      return rt(t, e, a);
    a && h && c === -1 && u === -1 && R.call(t, n - 1) !== 46 && n - s <= 255 && // total length
    n - _ - 1 <= 63 && // last label length
    C !== 45 && (Za = !0), r = a && !h;
  }
  for (; n > s + 1 && R.call(t, n - 1) === 46; )
    n -= 1;
  const l = s !== 0 || n !== t.length ? t.slice(s, n) : t;
  return r && i && l.includes("%") ? ac(l) : o ? l.toLowerCase() : l;
}
const La = /* @__PURE__ */ new Uint32Array([170, 173, 178, 185, 739, 847, 4447, 6068, 6155, 7468, 7470, 7472, 7491, 7495, 7496, 7580, 7584, 8203, 8288, 8298, 8304, 8308, 8320, 8336, 8337, 8339, 8450, 8492, 8495, 8496, 8517, 8518, 8553, 8557, 8569, 8573, 9312, 9321, 9398, 9421, 9424, 9447, 9450, 12290, 12644, 12881, 12977, 13170, 13252, 13253, 13256, 42994, 42995, 64256, 65024, 65279, 65294, 65296, 65313, 65336, 65345, 65368, 65377, 65440, 113824, 117974, 117997, 118e3, 119155, 119808, 119831, 119834, 119857, 119860, 119883, 119886, 119909, 119912, 119935, 119938, 119961, 119964, 119966, 119987, 119990, 119995, 120013, 120016, 120039, 120042, 120065, 120068, 120071, 120091, 120094, 120117, 120120, 120123, 120143, 120146, 120169, 120172, 120195, 120198, 120221, 120224, 120247, 120250, 120273, 120276, 120299, 120302, 120325, 120328, 120351, 120354, 120377, 120380, 120403, 120406, 120429, 120432, 120455, 120458, 120481, 120782, 120792, 120802, 120812, 120822, 127275, 127277, 127280, 127303, 130032, 917760]), sc = /* @__PURE__ */ new Uint32Array([170, 173, 179, 185, 739, 847, 4448, 6069, 6159, 7468, 7470, 7473, 7491, 7495, 7497, 7580, 7584, 8203, 8292, 8303, 8304, 8313, 8329, 8336, 8337, 8339, 8450, 8493, 8495, 8497, 8517, 8519, 8553, 8558, 8569, 8574, 9320, 9331, 9403, 9421, 9429, 9447, 9450, 12290, 12644, 12895, 12991, 13170, 13252, 13253, 13256, 42994, 42995, 64256, 65039, 65279, 65294, 65305, 65318, 65336, 65350, 65368, 65377, 65440, 113827, 117979, 117997, 118009, 119162, 119813, 119831, 119839, 119857, 119865, 119883, 119891, 119909, 119917, 119935, 119943, 119961, 119964, 119967, 119987, 119993, 119995, 120013, 120021, 120039, 120047, 120065, 120069, 120073, 120091, 120099, 120117, 120121, 120125, 120143, 120151, 120169, 120177, 120195, 120203, 120221, 120229, 120247, 120255, 120273, 120281, 120299, 120307, 120325, 120333, 120351, 120359, 120377, 120385, 120403, 120411, 120429, 120437, 120455, 120463, 120481, 120791, 120801, 120811, 120821, 120831, 127275, 127277, 127285, 127303, 130041, 917999]), nc = /* @__PURE__ */ new Uint16Array([97, 0, 50, 49, 120, 0, 0, 0, 0, 97, 98, 100, 97, 98, 100, 99, 102, 0, 0, 0, 48, 52, 48, 97, 101, 120, 99, 98, 101, 101, 100, 100, 120, 99, 120, 99, 49, 1010, 97, 120, 97, 120, 48, 46, 0, 1021, 1036, 25697, 25443, 25444, 25698, 99, 102, 26214, 0, 0, 46, 48, 97, 120, 97, 120, 46, 0, 0, 97, 120, 48, 0, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 99, 120, 97, 102, 120, 97, 120, 97, 120, 97, 100, 120, 97, 120, 97, 100, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 48, 48, 48, 48, 48, 99, 25444, 97, 120, 48, 0]), Ro = /* @__PURE__ */ new Uint32Array([562167821, 983059, 0, 0, 0, 128, 0, 3355443200]);
function wa(t) {
  if (t >= 48 && t <= 57)
    return t - 48;
  const e = t | 32;
  return e >= 97 && e <= 102 ? e - 87 : 16;
}
function oc(t) {
  const e = t.length;
  let a = 0;
  for (let s = 1; s <= 4; s += 1) {
    let n = 10;
    a + 1 < e && t.charCodeAt(a) === 48 && (n = 8, (t.charCodeAt(a + 1) | 32) === 120 && (n = 16, a += 2));
    const o = a;
    let r = 0;
    for (; a < e; a += 1) {
      const i = t.charCodeAt(a);
      if (i === 46)
        break;
      const l = wa(i);
      if (l >= n)
        return !1;
      r = r * n + l;
    }
    if (a === o && n !== 16)
      return !1;
    if (a === e)
      return r <= 4294967295 >>> 8 * (s - 1);
    if (r > 255)
      return !1;
    a += 1;
  }
  return !1;
}
function rc(t, e, a) {
  for (let s = 1; s <= 4; s += 1) {
    const n = e;
    let o = 0;
    for (; e < a; e += 1) {
      const r = t.charCodeAt(e) - 48;
      if (r < 0 || r > 9)
        break;
      if (o = o * 10 + r, o > 255 || o < 10 && e !== n)
        return !1;
    }
    if (e === n)
      return !1;
    if (s < 4) {
      if (t.charCodeAt(e) !== 46)
        return !1;
      e += 1;
    }
  }
  return e === a;
}
function cn(t) {
  let e = 0, a = t.length;
  if (t.charCodeAt(0) === 91) {
    if (t.charCodeAt(a - 1) !== 93)
      return !1;
    e = 1, a -= 1;
  }
  if (e < a && t.charCodeAt(e) === 58) {
    if (e + 1 === a || t.charCodeAt(e + 1) !== 58)
      return !1;
    e += 1;
  }
  let s = 0, n = !1;
  for (; e < a && s < 8; ) {
    if (t.charCodeAt(e) === 58) {
      if (n)
        return !1;
      n = !0, s += 1, e += 1;
      continue;
    }
    const o = e;
    for (; e < a && e - o < 4 && wa(t.charCodeAt(e)) !== 16; )
      e += 1;
    if (e === o)
      return !1;
    if (e === a)
      return n || s === 7;
    if (t.charCodeAt(e) === 46)
      return (n ? s <= 6 : s === 6) && rc(t, o, a);
    if (t.charCodeAt(e) !== 58 || e + 1 === a)
      return !1;
    s += 1, e += 1;
  }
  return n && e === a;
}
function ln(t) {
  if (t < 65536 && (Ro[t >> 13] >>> (t >> 8 & 31) & 1) === 0)
    return "g";
  let e = 0, a = La.length - 1;
  for (; e <= a; ) {
    const s = e + a >>> 1;
    if (t < La[s])
      a = s - 1;
    else if (t > sc[s])
      e = s + 1;
    else {
      const n = nc[s], o = t - La[s];
      return n === 0 ? "" : n < 128 ? String.fromCharCode(n + o) : n < 2e3 ? String(n - 1e3 + o) : String.fromCharCode(n >> 8, n & 255);
    }
  }
  return "g";
}
function Lo(t) {
  for (let s = t.length - 1; s >= 0; s -= 1) {
    let n = t.charCodeAt(s);
    if (n === 46)
      break;
    if (n < 128) {
      if (wa(n) === 16 && (n | 32) !== 120)
        return !1;
      continue;
    }
    if (n < 55296 && (Ro[n >> 13] >>> (n >> 8 & 31) & 1) === 0)
      return !1;
    if (n >= 56320 && n <= 57343 && s > 0) {
      const r = t.charCodeAt(s - 1);
      r >= 55296 && r <= 56319 && (n = (r - 55296) * 1024 + (n - 56320) + 65536, s -= 1);
    }
    const o = ln(n);
    if (o === "g")
      return !1;
    if (o === ".")
      break;
  }
  if (t.includes(":"))
    return !1;
  let e = "";
  for (let s = 0; s < t.length; s += 1) {
    const n = t.charCodeAt(s);
    if (n < 128)
      e += t.charAt(s);
    else {
      let o = n;
      if (n >= 55296 && n <= 56319) {
        const r = t.charCodeAt(s + 1);
        r >= 56320 && r <= 57343 && (o = (n - 55296) * 1024 + (r - 56320) + 65536, s += 1);
      }
      e += ln(o);
    }
  }
  let a = e.length;
  for (; a > 1 && e.charCodeAt(a - 1) === 46; )
    a -= 1;
  return ts(e.slice(0, a));
}
function ic(t) {
  for (let e = 0; e < t.length; e += 1)
    if (t.charCodeAt(e) >= 128)
      return Lo(t);
  return null;
}
function ts(t) {
  const e = t.length - 1;
  let a = e, s = t.charCodeAt(a);
  for (; s >= 48 && s <= 57; )
    a -= 1, s = t.charCodeAt(a);
  const n = a;
  for (; wa(s) !== 16; )
    a -= 1, s = t.charCodeAt(a);
  return s === 58 || s === 93 ? cn(t) : a === n && a !== e && (s === 46 || a === -1) || (s | 32) === 120 && t.charCodeAt(a - 1) === 48 && (a === 1 || t.charCodeAt(a - 2) === 46) ? oc(t) || cn(t) ? !0 : ic(t) : s >= 128 || (s | 32) === 120 && (t.charCodeAt(a - 1) >= 128 || t.charCodeAt(a - 2) >= 128) ? Lo(t) : !1;
}
const Kt = String.prototype.charCodeAt;
function un(t) {
  return t >= 97 && t <= 122 || t >= 48 && t <= 57 || t > 127;
}
function dn(t) {
  if (t.length > 255 || t.length === 0 || /*@__INLINE__*/
  !un(Kt.call(t, 0)) && Kt.call(t, 0) !== 46 && // '.' (dot)
  Kt.call(t, 0) !== 95)
    return !1;
  let e = -1, a = -1;
  const s = t.length;
  for (let n = 0; n < s; n += 1) {
    const o = Kt.call(t, n);
    if (o === 46) {
      if (
        // Check that previous label is < 63 bytes long (64 = 63 + '.')
        n - e > 64 || // Check that previous character was not already a '.'
        a === 46 || // Check that the previous label does not end with '-' (RFC 1035 §2.3.1 LDH).
        // '_' is intentionally NOT restricted: DNS allows any octet (RFC 2181 §11) and
        // WHATWG URL does not treat '_' as a forbidden host code point.
        a === 45
      )
        return !1;
      e = n;
    } else if (
      // A forbidden character in the label...
      // Keep these parens: they scope /*@__INLINE__*/ for terser.
      // prettier-ignore
      !/*@__INLINE__*/
      (un(o) || o === 45 || o === 95) || // ...or a '-' starting a label (the byte right after a '.'). A label must
      // not begin with a hyphen (RFC 1034 §3.5 / RFC 1035 §2.3.1 LDH, as amended
      // by RFC 1123 §2.1; cf. UTS #46 CheckHyphens). The first label is covered by
      // the leading-character guard above; mirrors the trailing-'-' rule below.
      o === 45 && a === 46
    )
      return !1;
    a = o;
  }
  return (
    // Check that last label is shorter than 63 chars
    s - e - 1 <= 63 && // Check that the last character is an allowed trailing label character.
    // Since we already checked that the char is a valid hostname character,
    // we only need to check that it's different from '-'.
    a !== 45
  );
}
function cc(t, e, a, s) {
  const n = s.publicSuffix;
  if (n === null)
    return;
  const o = t.length + 1;
  let r = o, i = !1, l = o, c = !1;
  const u = e.extraSuffixes;
  for (let h = 0; h < 2; h += 1) {
    const _ = h === 0, C = _ ? e.allowIcannDomains && u.icann : e.allowPrivateDomains && u.private;
    if (Array.isArray(C))
      for (const f of C) {
        if (typeof f != "string")
          continue;
        const g = f.startsWith("!"), b = f.startsWith("*."), x = g ? f.slice(1) : b ? f.slice(2) : f;
        if (x === "" || g && !x.includes(".") || !Mo(t, x))
          continue;
        let y = t.length - x.length;
        if (g) {
          y < r && (r = y, i = _);
          continue;
        }
        b && y > 1 && t.charCodeAt(y - 2) !== 46 && (y = t.lastIndexOf(".", y - 2) + 1), y < l && (l = y, c = _);
      }
  }
  const d = t.length - n.length, p = a ? t.lastIndexOf(".", d - 2) + 1 : d;
  r <= l && (a ? r < p : r <= p) ? (s.publicSuffix = t.slice(t.indexOf(".", r) + 1), s.isIcann = i, s.isPrivate = !i) : (l < p || l === p && !s.isIcann && !s.isPrivate) && (s.publicSuffix = t.slice(l), s.isIcann = c, s.isPrivate = !c);
}
function Oo({ allowIcannDomains: t = !0, allowPrivateDomains: e = !1, detectIp: a = !0, detectSpecialUse: s = !1, extraSuffixes: n = null, extractHostname: o = !0, mixedInputs: r = !0, validHosts: i = null, validateHostname: l = !0 }) {
  return {
    allowIcannDomains: t,
    allowPrivateDomains: e,
    detectIp: a,
    detectSpecialUse: s,
    extraSuffixes: n,
    extractHostname: o,
    mixedInputs: r,
    validHosts: i,
    validateHostname: l
  };
}
const lc = (
  /*@__INLINE__*/
  Oo({})
);
function uc(t) {
  return t == null ? lc : (
    /*@__INLINE__*/
    Oo(t)
  );
}
function dc() {
  return {
    domain: null,
    domainWithoutSuffix: null,
    hostname: null,
    isIcann: null,
    isIp: null,
    isPrivate: null,
    isSpecialUse: null,
    publicSuffix: null,
    subdomain: null
  };
}
function hc(t) {
  t.domain = null, t.domainWithoutSuffix = null, t.hostname = null, t.isIcann = null, t.isIp = null, t.isPrivate = null, t.isSpecialUse = null, t.publicSuffix = null, t.subdomain = null;
}
function pc(t, e, a, s, n) {
  const o = (
    /*@__INLINE__*/
    uc(s)
  );
  if (typeof t != "string")
    return n;
  let r = !1;
  if (o.extractHostname)
    o.mixedInputs ? (r = dn(t), n.hostname = lt(t, r, o.validateHostname)) : n.hostname = lt(t, !1, o.validateHostname);
  else {
    let l = t.length;
    for (; l > 1 && t.charCodeAt(l - 1) === 46; )
      l -= 1;
    n.hostname = l === t.length ? t : t.slice(0, l);
  }
  if (o.extractHostname && es && n.hostname !== null) {
    if (ts(n.hostname) !== !0 || !n.hostname.includes(":"))
      return n.hostname = null, n;
    if (o.detectIp)
      return n.isIp = !0, n;
  }
  if (o.detectIp && n.hostname !== null) {
    const l = ts(n.hostname);
    if (n.isIp = l === !0, n.isIp)
      return n;
    if (l === null && o.validateHostname && o.extractHostname)
      return n.hostname = null, n;
  }
  if (o.validateHostname && o.extractHostname && n.hostname !== null && // Skip the re-scan when `url` was already validated and extractHostname
  // returned it unchanged (same reference => identical string, still valid).
  !(r && n.hostname === t) && // Skip the re-scan when extractHostname already validated the host inline
  // (a confirmed-valid simple authority — see extract-hostname.ts).
  !Za && !dn(n.hostname))
    return n.hostname = null, n;
  if (n.hostname === null)
    return n;
  const i = a(n.hostname, o, n);
  return o.extraSuffixes !== null && cc(n.hostname, o, i === !0, n), n.publicSuffix === null || (n.domain = Zi(n.publicSuffix, n.hostname, o)), n;
}
function mc(t, e, a) {
  if (!e.allowPrivateDomains && e.allowIcannDomains && t.length > 3) {
    const s = t.length - 1, n = t.charCodeAt(s), o = t.charCodeAt(s - 1), r = t.charCodeAt(s - 2), i = t.charCodeAt(s - 3);
    if (n === 109 && o === 111 && r === 99 && i === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "com", !0;
    if (n === 103 && o === 114 && r === 111 && i === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "org", !0;
    if (n === 117 && o === 100 && r === 101 && i === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "edu", !0;
    if (n === 118 && o === 111 && r === 103 && i === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "gov", !0;
    if (n === 116 && o === 101 && r === 110 && i === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "net", !0;
    if (n === 101 && o === 100 && r === 46)
      return a.isIcann = !0, a.isPrivate = !1, a.publicSuffix = "de", !0;
  }
  return !1;
}
const Ze = /* @__PURE__ */ new Uint8Array([1, 2, 1, 1, 1, 1, 1, 1, 2, 0, 1, 1, 1, 1, 2, 2, 2, 0, 2, 2, 2, 2, 0, 2, 2, 2, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 0, 2, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 2, 0, 0, 0, 1, 1, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 2, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 2, 1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 2, 2, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 2, 2, 0, 0, 0, 2, 0, 1, 1, 0, 2, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 0, 2, 2, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 2, 2, 0, 2, 2, 2, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 2, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 2, 2, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]), la = /* @__PURE__ */ new Uint16Array([0, 0, 0, 10, 11, 18, 106, 111, 117, 118, 119, 129, 135, 142, 151, 152, 153, 154, 155, 156, 158, 159, 161, 162, 163, 165, 167, 250, 263, 265, 266, 267, 282, 284, 291, 292, 295, 296, 297, 300, 302, 321, 322, 324, 333, 338, 355, 356, 359, 360, 362, 364, 400, 401, 403, 406, 407, 411, 413, 417, 420, 452, 455, 468, 469, 477, 478, 480, 490, 504, 505, 506, 507, 516, 517, 554, 559, 575, 595, 601, 643, 645, 646, 647, 648, 675, 702, 703, 851, 857, 860, 861, 862, 870, 875, 884, 906, 907, 908, 909, 910, 911, 912, 932, 934, 935, 938, 940, 941, 943, 945, 960, 977, 982, 983, 985, 986, 987, 988, 989, 991, 994, 999, 1e3, 1001, 1003, 1004, 1007, 1010, 1011, 1012, 1025, 1027, 1039, 1050, 1058, 1060, 1102, 1105, 1109, 1110, 1112, 1115, 1126, 1128, 1138, 1140, 1146, 1148, 1149, 1151, 1154, 1155, 1156, 1209, 1211, 1213, 1233, 1234, 1235, 1236, 1238, 1249, 1280, 1291, 1292, 1305, 1315, 1324, 1332, 1333, 1338, 1352, 1363, 1375, 1387, 1401, 1402, 1413, 1447, 1448, 1449, 1465, 1481, 1493, 1566, 1567, 1569, 1570, 1606, 1625, 1626, 1627, 1628, 1630, 1631, 1632, 1635, 1639, 1642, 1644, 1678, 1679, 1687, 1688, 1689, 1690, 1691, 1693, 1695, 1697, 1698, 1702, 1703, 1704, 1706, 1708, 1709, 1711, 1712, 1713, 1724, 1726, 1727, 1731, 1732, 1735, 1742, 1743, 1748, 1752, 1753, 1755, 1756, 1757, 1758, 1759, 1760, 1761, 1762, 1763, 1764, 1765, 1766, 1767, 1768, 1770, 1771, 1772, 1773, 2242, 2245, 2246, 2248, 2255, 2262, 2272, 2276, 2287, 2288, 2289, 2301, 2302, 2304, 2306, 2307, 2314, 2315, 2317, 2318, 2320, 2321, 2322, 2323, 2324, 2399, 2401, 2422, 2423, 2424, 2426, 2427, 2429, 2430, 2485, 2486, 2487, 2494, 2500, 2510, 2520, 2573, 2574, 2575, 2585, 2599, 2600, 2603, 2610, 2611, 2619, 2621, 2622, 2623, 2624, 2635, 2636, 2637, 2639, 2640, 2642, 2643, 2652, 2664, 2670, 2672, 2704, 2705, 2709, 2711, 2712, 2714, 2715, 2727, 2728, 2730, 2738, 2745, 2751, 2756, 2757, 2763, 2766, 2772, 2779, 2786, 2794, 2795, 2796, 2834, 2840, 2844, 2861, 2862, 2867, 2885, 2916, 2934, 2936, 2939, 2947, 2949, 2956, 3008, 3032, 3033, 3034, 3035, 3036, 3037, 3038, 3045, 3046, 3047, 3048, 3049, 3050, 3052, 3053, 3057, 3141, 3154, 3155, 3592, 3596, 3610, 3662, 3690, 3712, 3770, 3792, 3807, 3870, 3921, 3959, 3995, 4020, 4162, 4208, 4259, 4278, 4312, 4327, 4347, 4377, 4408, 4431, 4462, 4492, 4524, 4551, 4626, 4648, 4686, 4696, 4730, 4749, 4775, 4817, 4867, 4893, 4962, 4963, 4965, 4988, 5011, 5047, 5078, 5095, 5152, 5165, 5189, 5218, 5220, 5254, 5270, 5298, 5603, 5612, 5623, 5630, 5647, 5651, 5657, 5658, 5697, 5699, 5706, 5713, 5722, 5729, 5730, 5731, 5744, 5748, 5763, 5764, 5773, 5774, 5783, 5792, 5798, 5800, 5801, 5802, 5840, 5841, 5843, 5851, 5858, 5871, 5875, 5877, 5878, 5884, 5891, 5905, 5915, 5920, 5928, 5936, 5942, 5943, 5947, 5949, 5950, 5962, 6034, 6035, 6036, 6037, 6039, 6040, 6043, 6045, 6048, 6052, 6053, 6054, 6060, 6061, 6062, 6064, 6066, 6068, 6069, 6070, 6073, 6075, 6078, 6079, 6081, 6281, 6288, 6289, 6290, 6300, 6305, 6322, 6336, 6345, 6346, 6347, 6351, 6352, 6354, 6356, 6362, 6363, 6366, 6367, 6369, 6370, 6371, 7271, 7274, 7278, 7296, 7305, 7308, 7315, 7316, 7318, 7319, 7320, 7322, 7374, 7375, 7378, 7379, 7498, 7499, 7510, 7530, 7537, 7540, 7549, 7550, 7551, 7566, 7621, 7813, 7815, 7817, 7818, 7820, 7825, 7838, 7839, 7855, 7862, 7871, 7874, 7877, 7884, 7892, 7896, 7897, 7898, 7912, 7917, 7926, 7927, 7928, 7932, 7967, 7968, 7989, 7996, 8004, 8005, 8010, 8018, 8062, 8063, 8069, 8072, 8086, 8091, 8092, 8095, 8097, 8141, 8142, 8148, 8155, 8156, 8166, 8175, 8190, 8194, 8196, 8248, 8249, 8254, 8255, 8258, 8260, 8261, 8262, 8271, 8285, 8293, 8307, 8318, 8319, 8321, 8323, 8345, 8356, 8362, 8363, 8375, 8387, 8474, 8486, 8493, 8496, 8502, 8527, 8530, 8531, 8532, 8533, 8535, 8538, 8541, 8552, 8554, 8556, 8584, 8658, 8665, 8669, 8670, 8679, 8701, 8702, 8707, 8708, 8790, 8792, 8793, 8794, 8795, 8804, 8808, 8814, 8820, 8826, 8836, 8841, 8842, 8860, 8871, 8877, 8882, 8892, 8898, 8902, 8908, 8914, 10520, 10521, 10522, 10529, 10531]), ua = /* @__PURE__ */ new Uint8Array([3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 8, 2, 2, 3, 3, 3, 3, 3, 8, 5, 5, 5, 5, 5, 3, 3, 5, 5, 9, 12, 19, 8, 19, 8, 11, 9, 9, 8, 7, 7, 6, 8, 9, 16, 10, 7, 7, 11, 8, 6, 6, 9, 7, 11, 7, 14, 4, 4, 4, 4, 4, 4, 10, 7, 6, 6, 6, 6, 10, 10, 6, 10, 10, 22, 11, 9, 10, 10, 10, 9, 10, 8, 7, 7, 7, 8, 21, 13, 11, 11, 9, 10, 9, 13, 10, 8, 8, 9, 12, 9, 7, 10, 7, 7, 13, 7, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 1, 4, 3, 3, 3, 3, 3, 8, 10, 7, 4, 6, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3, 3, 3, 7, 2, 2, 2, 2, 2, 2, 3, 3, 3, 1, 7, 8, 5, 2, 2, 7, 4, 5, 7, 2, 2, 1, 4, 1, 11, 9, 9, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 5, 5, 5, 11, 9, 9, 8, 9, 9, 9, 13, 7, 7, 14, 7, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 10, 7, 11, 9, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6, 10, 13, 6, 6, 8, 7, 10, 10, 9, 9, 7, 9, 8, 8, 9, 8, 7, 10, 6, 9, 9, 10, 9, 10, 7, 8, 1, 9, 10, 12, 12, 12, 10, 9, 9, 10, 10, 9, 9, 1, 1, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 6, 4, 2, 3, 3, 3, 3, 7, 4, 4, 4, 3, 3, 6, 7, 3, 4, 1, 2, 2, 2, 6, 1, 2, 2, 2, 2, 2, 12, 5, 3, 8, 9, 13, 4, 4, 13, 9, 9, 11, 7, 3, 12, 9, 2, 2, 2, 3, 3, 3, 3, 3, 8, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 7, 10, 15, 15, 7, 15, 20, 15, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 8, 6, 8, 8, 6, 8, 13, 8, 8, 6, 13, 8, 11, 13, 8, 6, 13, 8, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 9, 9, 9, 10, 14, 14, 11, 13, 13, 9, 9, 9, 9, 9, 9, 2, 6, 9, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 3, 3, 3, 3, 3, 3, 7, 7, 2, 3, 2, 2, 5, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 5, 7, 4, 2, 2, 12, 8, 10, 8, 10, 7, 18, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 2, 2, 3, 3, 3, 5, 5, 3, 8, 8, 6, 8, 6, 6, 4, 6, 7, 7, 7, 10, 11, 2, 5, 5, 3, 3, 3, 3, 3, 3, 5, 5, 6, 11, 10, 7, 7, 7, 4, 4, 4, 2, 3, 3, 3, 3, 3, 2, 2, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 11, 7, 6, 9, 6, 6, 8, 10, 8, 6, 8, 13, 4, 4, 4, 4, 4, 10, 8, 11, 8, 8, 8, 10, 10, 7, 5, 4, 4, 4, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 10, 13, 7, 8, 7, 11, 8, 8, 6, 9, 8, 8, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 9, 7, 6, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 9, 7, 8, 10, 8, 8, 2, 3, 3, 3, 3, 3, 2, 8, 9, 9, 2, 2, 2, 2, 5, 3, 3, 3, 4, 2, 3, 3, 3, 9, 2, 2, 3, 3, 3, 3, 3, 3, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 5, 5, 3, 5, 4, 2, 3, 2, 4, 3, 9, 2, 2, 2, 2, 2, 5, 5, 3, 3, 3, 8, 8, 13, 6, 10, 9, 4, 7, 9, 11, 2, 3, 7, 3, 3, 4, 1, 3, 4, 2, 9, 3, 3, 12, 5, 3, 7, 10, 10, 7, 4, 4, 6, 14, 7, 9, 7, 13, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 8, 15, 4, 4, 2, 3, 3, 3, 7, 4, 9, 9, 2, 3, 3, 3, 5, 3, 2, 2, 7, 2, 7, 6, 6, 7, 2, 4, 2, 2, 2, 2, 2, 2, 8, 8, 8, 9, 5, 2, 3, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 4, 2, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 2, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 9, 6, 6, 6, 9, 13, 9, 2, 2, 2, 8, 7, 9, 5, 3, 3, 3, 5, 5, 13, 12, 9, 10, 7, 7, 8, 7, 8, 6, 11, 12, 7, 10, 4, 4, 4, 7, 8, 11, 6, 7, 9, 8, 7, 10, 8, 9, 15, 7, 11, 8, 5, 4, 7, 2, 3, 3, 3, 2, 14, 10, 2, 14, 10, 2, 14, 3, 9, 13, 13, 10, 14, 16, 17, 11, 2, 14, 2, 14, 3, 9, 13, 10, 14, 16, 17, 11, 14, 10, 14, 2, 7, 3, 10, 7, 14, 10, 2, 14, 10, 9, 9, 17, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 10, 10, 10, 12, 9, 4, 10, 10, 11, 8, 8, 8, 7, 9, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 4, 4, 4, 4, 4, 4, 6, 16, 3, 3, 14, 3, 14, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 10, 14, 14, 14, 9, 9, 9, 9, 9, 9, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 14, 2, 14, 9, 17, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 14, 17, 16, 17, 11, 2, 14, 9, 13, 10, 14, 16, 17, 11, 2, 14, 9, 13, 10, 17, 16, 11, 17, 2, 14, 10, 19, 7, 2, 14, 9, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 16, 17, 11, 2, 14, 9, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 10, 14, 17, 16, 17, 11, 6, 3, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 9, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 14, 10, 10, 10, 14, 9, 9, 9, 9, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 4, 11, 2, 14, 9, 13, 17, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 17, 16, 17, 11, 2, 9, 10, 10, 7, 17, 3, 3, 12, 12, 16, 15, 15, 12, 14, 14, 14, 20, 20, 13, 12, 12, 12, 12, 12, 12, 20, 25, 14, 14, 12, 12, 10, 10, 10, 10, 14, 9, 9, 9, 25, 4, 9, 17, 10, 7, 14, 16, 21, 13, 13, 14, 20, 14, 13, 17, 24, 9, 12, 13, 25, 13, 21, 20, 17, 9, 9, 9, 9, 9, 9, 12, 17, 4, 4, 9, 9, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 9, 10, 14, 12, 12, 14, 14, 10, 9, 9, 9, 10, 14, 14, 14, 9, 9, 9, 9, 2, 1, 5, 1, 6, 5, 8, 7, 11, 11, 1, 3, 3, 3, 5, 3, 3, 4, 8, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 4, 4, 4, 4, 4, 4, 4, 4, 10, 2, 2, 6, 7, 6, 2, 3, 2, 3, 6, 2, 7, 6, 10, 7, 4, 9, 12, 6, 14, 4, 12, 7, 2, 2, 1, 2, 7, 6, 4, 4, 4, 6, 8, 8, 7, 2, 2, 13, 2, 2, 2, 2, 6, 2, 8, 12, 2, 7, 7, 6, 8, 10, 12, 2, 2, 2, 3, 3, 13, 2, 2, 3, 3, 6, 7, 6, 4, 5, 6, 3, 3, 3, 3, 4, 16, 8, 5, 4, 3, 3, 3, 5, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 11, 12, 7, 7, 13, 9, 10, 17, 12, 8, 9, 7, 17, 17, 8, 5, 12, 10, 13, 14, 5, 5, 5, 13, 5, 5, 5, 3, 3, 3, 5, 16, 5, 5, 5, 5, 7, 12, 14, 8, 12, 8, 10, 12, 9, 11, 7, 9, 7, 10, 7, 13, 13, 9, 7, 12, 8, 17, 7, 7, 16, 10, 13, 13, 8, 10, 10, 14, 17, 7, 16, 16, 15, 8, 10, 10, 12, 17, 17, 7, 17, 14, 7, 10, 17, 8, 7, 7, 7, 8, 15, 15, 7, 14, 10, 10, 10, 11, 11, 7, 7, 13, 8, 10, 7, 16, 7, 8, 7, 14, 17, 12, 10, 11, 21, 8, 9, 7, 13, 9, 8, 6, 13, 6, 12, 7, 6, 13, 10, 10, 10, 8, 18, 9, 17, 13, 10, 12, 6, 13, 6, 11, 8, 13, 10, 13, 18, 10, 13, 11, 13, 8, 16, 7, 10, 8, 16, 12, 10, 8, 8, 14, 11, 8, 15, 8, 8, 7, 7, 12, 7, 8, 9, 14, 15, 8, 9, 10, 9, 15, 7, 8, 8, 12, 13, 12, 9, 10, 15, 13, 7, 10, 10, 20, 7, 6, 9, 6, 6, 14, 11, 14, 11, 16, 12, 9, 10, 16, 16, 12, 7, 11, 28, 8, 11, 10, 7, 21, 8, 7, 9, 4, 4, 4, 17, 7, 8, 6, 9, 6, 6, 13, 6, 6, 6, 6, 18, 20, 14, 8, 11, 12, 9, 10, 13, 15, 15, 19, 8, 9, 12, 7, 10, 16, 12, 9, 9, 9, 14, 12, 11, 10, 9, 12, 11, 18, 9, 9, 9, 10, 7, 7, 16, 8, 9, 7, 13, 12, 10, 14, 18, 7, 8, 11, 10, 7, 7, 8, 8, 13, 7, 7, 7, 11, 15, 13, 11, 7, 8, 15, 11, 7, 8, 18, 8, 14, 13, 18, 15, 10, 12, 12, 9, 7, 11, 11, 8, 7, 10, 8, 14, 12, 10, 18, 7, 10, 9, 7, 8, 13, 10, 14, 10, 8, 8, 23, 7, 7, 11, 12, 12, 17, 7, 7, 11, 11, 17, 16, 16, 25, 7, 8, 11, 14, 14, 8, 10, 7, 15, 7, 16, 16, 13, 9, 11, 9, 15, 15, 11, 11, 7, 7, 14, 7, 9, 7, 7, 16, 10, 13, 10, 11, 14, 7, 11, 10, 11, 7, 11, 10, 11, 15, 10, 11, 15, 10, 12, 10, 14, 13, 11, 11, 12, 13, 10, 7, 13, 16, 12, 21, 15, 9, 10, 10, 7, 11, 14, 17, 7, 7, 8, 11, 13, 12, 8, 15, 14, 14, 8, 17, 12, 10, 10, 7, 9, 19, 11, 7, 10, 7, 11, 18, 7, 11, 7, 12, 11, 8, 8, 14, 12, 7, 8, 15, 3, 7, 7, 5, 2, 9, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 3, 5, 11, 6, 4, 7, 10, 7, 7, 11, 1, 10, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 5, 7, 3, 5, 6, 3, 3, 5, 2, 2, 5, 3, 4, 13, 11, 3, 3, 6, 3, 5, 14, 2, 2, 3, 8, 2, 2, 12, 5, 18, 5, 3, 3, 3, 3, 16, 5, 5, 5, 10, 7, 13, 12, 13, 9, 12, 14, 19, 9, 9, 21, 9, 9, 10, 6, 9, 6, 15, 10, 6, 12, 8, 6, 10, 15, 4, 4, 6, 6, 9, 9, 12, 16, 14, 23, 7, 7, 7, 14, 9, 7, 7, 11, 14, 10, 7, 10, 10, 10, 12, 6, 11, 10, 13, 11, 15, 11, 7, 12, 10, 3, 7, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 3, 7, 5, 1, 5, 2, 2, 2, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 5, 5, 10, 9, 11, 8, 7, 12, 8, 9, 7, 6, 13, 11, 6, 13, 7, 9, 9, 4, 4, 4, 4, 4, 6, 10, 7, 8, 13, 11, 8, 8, 9, 14, 7, 14, 10, 7, 9, 7, 7, 9, 6, 9, 2, 12, 5, 3, 3, 13, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 1, 7, 6, 4, 12, 3, 3, 3, 3, 3, 8, 7, 3, 3, 3, 3, 3, 3, 4, 4, 11, 15, 14, 2, 8, 3, 5, 5, 8, 10, 8, 6, 4, 7, 17, 7, 4, 5, 2, 6, 3, 5, 4, 2, 2, 12, 5, 5, 3, 15, 13, 8, 11, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 5, 3, 3, 3, 3, 4, 2, 3, 18, 2, 12, 5, 3, 3, 3, 3, 3, 5, 16, 8, 8, 9, 6, 6, 4, 4, 4, 4, 31, 6, 6, 10, 11, 21, 10, 9, 7, 10, 7, 7, 5, 2, 4, 4, 4, 4, 6, 5, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 4, 6, 2, 2, 2, 5, 3, 3, 3, 7, 7, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 8, 2, 3, 3, 3, 3, 3, 5, 9, 11, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 5, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 11, 10, 10, 10, 10, 10, 11, 10, 11, 10, 11, 10, 9, 9, 11, 3, 3, 3, 3, 3, 3, 2, 2, 3, 3, 5, 5, 5, 3, 7, 8, 7, 6, 6, 11, 4, 4, 4, 4, 7, 8, 9, 9, 2, 3, 7, 4, 4, 2, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 2, 2, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 7, 7, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 8, 8, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 6, 9, 12, 3, 7, 10, 7, 2, 2, 3, 3, 3, 3, 3, 4, 3, 3, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 6, 6, 8, 6, 7, 4, 4, 4, 4, 4, 4, 6, 7, 5, 5, 20, 19, 8, 10, 9, 7, 10, 6, 8, 11, 6, 6, 6, 6, 13, 12, 8, 6, 7, 14, 11, 9, 2, 5, 3, 6, 2, 3, 2, 2, 2, 2, 2, 2, 2, 5, 4, 3, 7, 6, 4, 7, 4, 3, 6, 4, 7, 2, 2, 7, 7, 7, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 9, 10, 10, 10, 11, 7, 8, 20, 7, 9, 8, 9, 8, 12, 6, 6, 6, 8, 9, 8, 12, 6, 6, 8, 13, 10, 12, 6, 6, 7, 7, 9, 6, 4, 4, 4, 4, 4, 4, 10, 6, 6, 6, 7, 14, 11, 10, 7, 8, 10, 8, 11, 14, 11, 11, 9, 7, 9, 8, 11, 13, 9, 17, 10, 9, 2, 2, 2, 9, 3, 3, 3, 3, 15, 14, 9, 5, 5, 2, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 15, 12, 22, 19, 17, 18, 18, 19, 21, 7, 16, 16, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 7, 16, 11, 11, 7, 7, 7, 7, 17, 7, 8, 12, 15, 9, 19, 7, 19, 8, 21, 11, 12, 19, 14, 22, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 16, 16, 19, 24, 12, 7, 14, 7, 12, 7, 8, 10, 10, 13, 7, 12, 12, 7, 7, 10, 18, 15, 12, 16, 7, 14, 12, 17, 10, 16, 17, 12, 17, 25, 7, 7, 7, 13, 6, 9, 6, 9, 18, 6, 6, 11, 20, 10, 6, 6, 6, 6, 6, 6, 17, 6, 6, 6, 15, 6, 6, 6, 6, 6, 8, 14, 11, 12, 11, 15, 13, 19, 17, 21, 7, 18, 8, 13, 13, 8, 12, 8, 6, 6, 13, 6, 15, 15, 16, 6, 6, 16, 6, 6, 6, 14, 6, 18, 6, 6, 6, 17, 18, 9, 13, 15, 8, 19, 8, 15, 15, 18, 14, 16, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 11, 10, 11, 6, 21, 23, 12, 17, 12, 11, 14, 13, 22, 15, 15, 11, 12, 14, 12, 7, 12, 8, 12, 14, 12, 18, 10, 8, 16, 19, 17, 12, 14, 15, 8, 19, 17, 12, 13, 13, 15, 18, 13, 23, 24, 23, 21, 17, 24, 8, 21, 8, 14, 14, 16, 20, 14, 8, 8, 15, 20, 8, 19, 21, 9, 8, 13, 12, 13, 15, 11, 8, 11, 9, 9, 8, 11, 8, 21, 14, 21, 15, 15, 13, 7, 19, 7, 7, 7, 7, 7, 7, 16, 12, 17, 18, 7, 7, 11, 11, 7, 9, 9, 2, 2, 3, 3, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 10, 10, 7, 9, 7, 7, 7, 6, 8, 6, 6, 6, 6, 6, 6, 6, 7, 6, 8, 6, 6, 9, 7, 7, 7, 4, 4, 4, 4, 4, 4, 4, 4, 8, 9, 8, 7, 8, 7, 8, 10, 7, 5, 5, 5, 5, 5, 5, 3, 9, 7, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 9, 6, 6, 9, 11, 13, 7, 8, 9, 9, 5, 5, 5, 7, 8, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 7, 10, 9, 10, 7, 8, 5, 5, 5, 5, 5, 5, 7, 7, 9, 8, 7, 7, 6, 6, 6, 6, 6, 6, 10, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 10, 4, 4, 4, 4, 8, 7, 7, 10, 10, 9, 8, 8, 15, 9, 8, 8, 8, 8, 8, 9, 10, 9, 10, 7, 8, 13, 5, 5, 5, 5, 5, 3, 3, 7, 7, 8, 6, 6, 6, 4, 4, 11, 9, 7, 8, 9, 10, 7, 5, 5, 5, 5, 5, 3, 3, 7, 6, 6, 13, 7, 9, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 7, 8, 7, 8, 13, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 6, 7, 6, 7, 6, 6, 9, 7, 4, 4, 4, 4, 4, 4, 4, 7, 8, 7, 8, 9, 8, 8, 8, 7, 10, 7, 8, 5, 5, 5, 5, 5, 5, 5, 5, 3, 7, 7, 7, 7, 9, 7, 10, 9, 6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 7, 6, 6, 6, 9, 9, 4, 4, 13, 7, 10, 9, 9, 12, 7, 8, 8, 10, 8, 8, 8, 8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 11, 7, 9, 8, 8, 6, 6, 10, 6, 8, 8, 8, 6, 7, 6, 6, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 8, 8, 16, 8, 9, 8, 7, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 10, 15, 8, 9, 8, 9, 9, 6, 6, 6, 6, 6, 6, 7, 4, 8, 7, 8, 8, 7, 8, 11, 8, 5, 5, 5, 5, 5, 3, 7, 7, 6, 11, 16, 7, 6, 4, 4, 4, 4, 9, 9, 8, 8, 8, 13, 12, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 7, 8, 8, 9, 13, 7, 7, 7, 9, 8, 8, 9, 12, 7, 12, 7, 12, 8, 7, 10, 12, 9, 9, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6, 6, 9, 8, 9, 11, 8, 6, 6, 6, 6, 6, 12, 7, 6, 6, 6, 9, 7, 7, 6, 6, 6, 6, 6, 11, 9, 6, 6, 6, 6, 6, 7, 9, 4, 4, 4, 4, 4, 4, 4, 4, 9, 9, 9, 9, 7, 7, 7, 7, 7, 11, 7, 7, 8, 8, 8, 8, 8, 8, 9, 8, 9, 9, 7, 7, 11, 11, 7, 12, 8, 8, 8, 8, 8, 7, 8, 8, 8, 8, 8, 13, 12, 8, 8, 8, 8, 7, 7, 7, 9, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 7, 11, 7, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10, 11, 6, 7, 9, 4, 4, 4, 4, 4, 4, 9, 9, 8, 9, 8, 8, 8, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 11, 7, 7, 7, 9, 6, 6, 11, 8, 10, 6, 6, 6, 12, 8, 8, 7, 6, 6, 8, 7, 4, 4, 4, 4, 4, 4, 4, 4, 9, 10, 9, 9, 8, 10, 9, 11, 8, 5, 5, 5, 7, 6, 6, 8, 7, 4, 4, 4, 4, 8, 7, 7, 8, 7, 8, 8, 5, 5, 5, 5, 7, 7, 8, 8, 8, 6, 6, 6, 6, 6, 10, 8, 9, 13, 6, 7, 6, 6, 8, 7, 8, 4, 4, 4, 4, 11, 8, 8, 8, 10, 5, 5, 8, 7, 8, 13, 8, 7, 6, 8, 6, 9, 7, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9, 6, 4, 8, 10, 10, 8, 12, 9, 13, 2, 7, 5, 5, 5, 5, 5, 7, 7, 10, 6, 6, 6, 6, 6, 6, 6, 8, 4, 4, 9, 8, 8, 8, 14, 8, 8, 8, 9, 8, 5, 5, 5, 5, 5, 3, 3, 9, 6, 6, 6, 6, 10, 12, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 4, 11, 8, 7, 8, 8, 8, 5, 5, 3, 3, 3, 3, 7, 7, 6, 8, 6, 8, 11, 7, 6, 6, 6, 7, 4, 8, 11, 9, 10, 5, 5, 5, 3, 3, 3, 7, 7, 8, 9, 8, 15, 9, 6, 6, 6, 6, 6, 6, 11, 11, 4, 4, 4, 4, 4, 7, 9, 9, 10, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 7, 4, 4, 4, 4, 4, 9, 9, 8, 8, 10, 13, 5, 5, 5, 3, 17, 7, 7, 7, 7, 7, 8, 6, 8, 13, 6, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 9, 10, 8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 7, 8, 8, 6, 6, 6, 8, 8, 8, 9, 10, 8, 4, 8, 10, 9, 8, 8, 8, 9, 13, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9, 9, 7, 7, 7, 10, 9, 9, 8, 9, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 12, 6, 6, 6, 6, 6, 6, 6, 6, 6, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 11, 8, 8, 9, 9, 10, 8, 9, 7, 7, 5, 5, 5, 5, 5, 5, 3, 7, 8, 7, 6, 6, 8, 6, 6, 10, 4, 7, 8, 9, 12, 8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 14, 7, 9, 8, 8, 6, 6, 8, 12, 12, 6, 6, 7, 7, 10, 4, 4, 4, 4, 4, 9, 9, 14, 9, 13, 8, 7, 5, 5, 5, 6, 6, 6, 7, 4, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 8, 6, 6, 6, 6, 6, 6, 12, 6, 6, 6, 6, 4, 4, 9, 9, 8, 8, 11, 7, 7, 7, 5, 5, 5, 3, 9, 8, 6, 6, 7, 4, 4, 4, 4, 4, 4, 8, 8, 11, 5, 5, 5, 7, 7, 7, 9, 6, 6, 6, 6, 6, 6, 9, 8, 4, 4, 4, 4, 7, 12, 9, 8, 8, 8, 7, 10, 10, 5, 5, 5, 5, 5, 5, 5, 3, 11, 14, 8, 7, 8, 8, 6, 6, 6, 6, 6, 8, 7, 6, 6, 6, 7, 6, 8, 9, 4, 4, 4, 7, 8, 9, 7, 9, 7, 7, 9, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 9, 7, 7, 12, 14, 8, 6, 6, 12, 11, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 15, 7, 4, 4, 4, 16, 9, 9, 9, 8, 9, 9, 9, 9, 9, 8, 8, 8, 13, 11, 8, 5, 5, 5, 5, 3, 7, 6, 6, 8, 8, 8, 6, 6, 7, 10, 7, 4, 4, 4, 4, 9, 7, 8, 7, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 7, 7, 7, 9, 6, 6, 6, 6, 6, 8, 8, 7, 7, 9, 6, 6, 6, 7, 6, 6, 6, 6, 6, 15, 4, 4, 4, 4, 4, 8, 8, 7, 8, 12, 9, 8, 8, 8, 8, 8, 9, 8, 8, 10, 8, 8, 8, 8, 16, 9, 10, 2, 5, 5, 5, 5, 5, 5, 5, 9, 7, 6, 8, 9, 4, 4, 4, 4, 4, 7, 8, 8, 8, 9, 8, 11, 10, 5, 5, 5, 5, 3, 7, 8, 6, 6, 6, 6, 6, 8, 6, 6, 6, 6, 4, 12, 10, 12, 7, 7, 7, 7, 7, 7, 7, 5, 5, 5, 5, 3, 3, 7, 7, 10, 8, 9, 7, 6, 10, 7, 6, 6, 4, 4, 8, 9, 7, 9, 9, 9, 9, 8, 8, 8, 8, 10, 5, 5, 5, 5, 5, 5, 8, 7, 6, 6, 6, 10, 6, 7, 10, 7, 4, 4, 4, 4, 4, 4, 4, 12, 9, 10, 7, 7, 10, 8, 10, 5, 12, 9, 6, 6, 6, 6, 6, 7, 6, 4, 4, 4, 10, 9, 9, 8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 13, 7, 7, 9, 7, 7, 7, 8, 9, 9, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 13, 9, 15, 15, 4, 4, 4, 4, 4, 10, 10, 9, 8, 9, 8, 8, 9, 7, 8, 7, 8, 5, 5, 7, 6, 6, 6, 4, 4, 4, 7, 8, 11, 8, 5, 5, 5, 5, 5, 5, 5, 7, 6, 6, 6, 6, 6, 6, 9, 11, 10, 7, 4, 4, 4, 9, 8, 8, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 6, 6, 6, 9, 9, 4, 4, 4, 4, 8, 8, 8, 9, 9, 8, 8, 8, 13, 2, 4, 2, 7, 5, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 10, 8, 8, 8, 6, 6, 6, 4, 4, 9, 8, 10, 8, 9, 8, 8, 8, 9, 8, 8, 5, 3, 3, 3, 11, 6, 6, 6, 7, 6, 6, 6, 4, 4, 9, 8, 5, 5, 5, 5, 5, 3, 11, 8, 6, 6, 6, 6, 6, 9, 7, 4, 4, 14, 10, 9, 8, 12, 8, 8, 8, 11, 15, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 11, 11, 11, 10, 10, 7, 7, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 7, 11, 7, 7, 11, 11, 7, 8, 9, 10, 7, 7, 9, 9, 9, 9, 7, 7, 10, 8, 13, 8, 8, 8, 8, 11, 10, 6, 6, 8, 10, 11, 14, 14, 6, 6, 6, 6, 6, 6, 9, 11, 7, 7, 6, 8, 12, 11, 11, 6, 6, 10, 6, 6, 6, 6, 6, 10, 7, 7, 6, 6, 11, 6, 6, 6, 11, 8, 9, 7, 6, 10, 11, 9, 10, 11, 7, 11, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 6, 6, 8, 9, 10, 9, 6, 6, 6, 10, 6, 6, 6, 6, 11, 10, 11, 10, 9, 8, 7, 7, 7, 7, 11, 14, 8, 10, 9, 9, 8, 8, 7, 11, 8, 8, 8, 11, 11, 10, 10, 9, 10, 8, 11, 10, 8, 11, 9, 12, 8, 10, 8, 11, 8, 9, 9, 11, 11, 10, 11, 13, 8, 7, 8, 8, 9, 7, 8, 8, 8, 8, 7, 8, 2, 2, 2, 2, 2, 2, 2, 4, 4, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 8, 6, 4, 4, 4, 11, 7, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 3, 3, 3, 3, 8, 7, 7, 8, 8, 4, 8, 7, 7, 7, 9, 7, 8, 9, 8, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 4, 5, 5, 3, 3, 8, 6, 8, 6, 9, 4, 4, 10, 7, 3, 3, 3, 7, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 2, 2, 2, 3, 3, 3, 3, 3, 4, 10, 2, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 3, 3, 3, 5, 2, 4, 2, 6, 2, 2, 9, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 9, 8, 7, 9, 6, 6, 11, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 7, 7, 11, 8, 8, 6, 5, 11, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 6, 4, 4, 4, 4, 3, 3, 3, 3, 5, 7, 2, 3, 3, 3, 3, 3, 8, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 4, 4, 4, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 6, 3, 3, 8, 10, 3, 4, 4, 1, 1, 1, 1, 1, 1, 1, 8, 9, 10, 7, 7, 1, 14, 18, 13, 18, 13, 10, 10, 16, 13, 18, 16, 13, 16, 18, 13, 22, 16, 16, 16, 14, 21, 16, 9, 14, 16, 9, 9, 14, 10, 10, 14, 12, 14, 19, 12, 11, 18, 13, 17, 15, 15, 15, 15, 16, 14, 13, 19, 18, 15, 19, 18, 12, 18, 12, 11, 20, 14, 15, 10, 17, 17, 16, 19, 20, 21, 15, 13, 16, 15, 15, 15, 1, 1, 3, 8, 7, 7, 8, 8, 8, 1, 6, 1, 1, 6, 3, 3, 4, 7, 3, 3, 5, 5, 4, 4, 4, 4, 4, 2, 7, 7, 8, 12, 3, 4, 5, 1, 3, 4, 4, 10, 4, 3, 3, 3, 8, 7, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 9, 20, 7, 5, 5, 5, 9, 13, 5, 5, 5, 5, 5, 3, 3, 3, 3, 16, 5, 5, 5, 13, 7, 8, 8, 11, 8, 7, 9, 7, 11, 12, 9, 9, 8, 8, 11, 10, 14, 7, 12, 10, 11, 13, 7, 9, 11, 17, 17, 14, 13, 7, 8, 7, 10, 10, 7, 16, 13, 7, 8, 17, 12, 9, 8, 6, 7, 10, 6, 6, 12, 6, 8, 10, 8, 8, 8, 6, 8, 6, 14, 6, 6, 6, 13, 6, 10, 6, 6, 7, 14, 8, 6, 6, 10, 11, 10, 9, 9, 7, 7, 6, 6, 6, 9, 9, 7, 9, 10, 9, 13, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 8, 8, 6, 8, 9, 10, 9, 7, 10, 10, 8, 7, 8, 7, 10, 12, 9, 8, 10, 15, 8, 7, 8, 8, 7, 7, 15, 13, 7, 10, 9, 14, 18, 16, 7, 24, 7, 8, 10, 11, 16, 8, 14, 7, 9, 9, 9, 13, 19, 14, 15, 14, 11, 7, 13, 9, 10, 7, 13, 9, 10, 11, 12, 8, 9, 2, 3, 5, 8, 7, 4, 4, 15, 10, 5, 3, 3, 3, 3, 3, 5, 4, 4, 4, 2, 2, 2, 2, 2, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 12, 5, 3, 8, 10, 15, 6, 7, 2, 3, 2, 5, 5, 12, 2, 5, 5, 5, 5, 2, 2, 5, 5, 12, 9, 5, 2, 2, 9, 5, 5, 12, 12, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 9, 12, 5, 8, 8, 9, 5, 5, 5, 8, 19, 7, 16, 15, 14, 9, 9, 9, 9, 7, 11, 11, 11, 7, 14, 10, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 14, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 12, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 12, 9, 9, 12, 12, 12, 15, 7, 11, 7, 14, 11, 18, 13, 8, 18, 15, 18, 12, 14, 12, 8, 8, 8, 8, 9, 9, 9, 12, 7, 10, 10, 8, 8, 12, 12, 12, 7, 12, 12, 9, 7, 7, 7, 7, 7, 8, 15, 12, 9, 10, 10, 7, 10, 10, 13, 11, 10, 9, 22, 11, 9, 8, 8, 8, 8, 8, 13, 18, 13, 9, 15, 19, 9, 7, 7, 10, 7, 7, 7, 11, 8, 13, 17, 7, 7, 10, 10, 10, 7, 20, 16, 7, 7, 7, 7, 7, 7, 11, 21, 12, 12, 13, 11, 14, 16, 8, 8, 13, 11, 7, 7, 13, 7, 7, 14, 15, 15, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 13, 10, 18, 6, 6, 6, 6, 6, 6, 6, 6, 6, 11, 8, 8, 12, 12, 11, 11, 8, 12, 9, 9, 9, 13, 13, 9, 9, 9, 9, 9, 9, 6, 10, 12, 6, 6, 6, 6, 17, 11, 7, 7, 7, 7, 14, 14, 12, 6, 7, 7, 6, 6, 15, 10, 13, 10, 6, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 13, 9, 9, 15, 13, 6, 12, 12, 6, 19, 11, 10, 7, 7, 16, 8, 19, 17, 9, 9, 9, 9, 9, 6, 6, 6, 10, 8, 16, 8, 6, 6, 9, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 14, 6, 6, 6, 6, 20, 6, 9, 6, 14, 9, 9, 9, 6, 9, 8, 8, 12, 9, 8, 8, 8, 8, 7, 8, 12, 7, 8, 8, 8, 6, 8, 6, 6, 6, 6, 6, 6, 6, 9, 8, 8, 6, 6, 13, 9, 12, 13, 12, 14, 13, 12, 11, 11, 6, 8, 8, 8, 6, 13, 12, 11, 11, 12, 6, 11, 12, 11, 13, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 15, 6, 6, 6, 6, 6, 6, 6, 13, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 6, 18, 6, 12, 13, 13, 13, 9, 10, 15, 9, 12, 6, 6, 6, 6, 6, 6, 6, 6, 9, 15, 10, 9, 10, 13, 9, 19, 8, 18, 17, 10, 10, 8, 8, 6, 6, 6, 6, 6, 6, 10, 14, 8, 16, 16, 9, 8, 15, 8, 8, 10, 12, 14, 7, 7, 8, 8, 7, 7, 7, 7, 8, 13, 13, 11, 9, 9, 9, 12, 10, 17, 8, 11, 9, 7, 7, 14, 8, 14, 14, 7, 7, 7, 7, 7, 7, 14, 7, 7, 7, 7, 7, 10, 10, 8, 14, 7, 7, 7, 7, 8, 8, 8, 8, 8, 17, 9, 7, 15, 7, 8, 12, 7, 9, 14, 7, 7, 7, 9, 13, 8, 14, 7, 16, 18, 13, 15, 14, 12, 13, 10, 15, 9, 7, 7, 7, 10, 13, 15, 15, 9, 9, 9, 9, 19, 11, 7, 11, 11, 13, 8, 8, 8, 8, 7, 12, 19, 17, 9, 9, 13, 7, 7, 7, 9, 7, 7, 7, 12, 13, 15, 10, 8, 8, 14, 15, 12, 13, 13, 8, 12, 14, 7, 11, 7, 14, 15, 13, 12, 8, 8, 8, 8, 11, 13, 15, 15, 8, 13, 12, 8, 8, 8, 13, 10, 16, 14, 11, 8, 8, 12, 12, 9, 15, 15, 12, 12, 13, 8, 8, 9, 12, 13, 9, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 11, 12, 11, 7, 14, 7, 13, 13, 13, 12, 18, 16, 7, 12, 11, 10, 10, 15, 9, 9, 9, 21, 7, 7, 7, 11, 16, 8, 8, 11, 11, 7, 7, 7, 7, 7, 19, 7, 7, 7, 7, 7, 7, 7, 7, 7, 12, 8, 9, 12, 14, 11, 9, 9, 9, 22, 12, 3, 3, 4, 8, 8, 15, 4, 2, 2, 5, 5, 3, 3, 3, 3, 3, 3, 6, 6, 4, 4, 4, 12, 7, 10, 2, 3, 3, 3, 3, 3, 3, 3, 6, 7, 3, 7, 5, 14, 4, 4, 4, 7, 10, 4, 1, 3, 3, 6, 2, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 4, 2, 2, 5, 3, 4, 2, 2, 2, 2, 2, 2, 2, 11, 5, 5, 5, 11, 5, 5, 3, 5, 5, 5, 5, 11, 14, 13, 9, 11, 9, 12, 8, 11, 11, 8, 11, 16, 9, 9, 7, 10, 9, 12, 8, 15, 6, 6, 7, 6, 6, 13, 10, 8, 11, 8, 6, 6, 6, 12, 16, 6, 11, 7, 8, 9, 18, 6, 6, 9, 4, 4, 6, 13, 6, 6, 6, 6, 8, 8, 9, 16, 7, 7, 14, 7, 8, 8, 8, 7, 7, 7, 7, 7, 7, 15, 13, 7, 10, 7, 7, 10, 12, 16, 15, 7, 9, 9, 14, 11, 11, 10, 9, 10, 8, 12, 7, 8, 7, 7, 10, 12, 7, 12, 8, 7, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 3, 3, 5, 5, 5, 10, 8, 7, 4, 4, 4, 8, 7, 10, 9, 7, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 7, 4, 5, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 8, 2, 2, 2, 8, 12, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 7, 11, 9, 8, 8, 8, 7, 8, 9, 7, 7, 9, 7, 7, 7, 10, 7, 7, 10, 9, 10, 6, 6, 6, 6, 6, 6, 15, 7, 8, 9, 9, 8, 6, 6, 10, 9, 6, 8, 13, 9, 7, 6, 6, 6, 6, 6, 6, 12, 6, 6, 7, 6, 7, 6, 6, 6, 10, 10, 7, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 14, 6, 6, 7, 7, 9, 6, 6, 6, 6, 9, 9, 8, 9, 10, 9, 8, 9, 12, 7, 7, 7, 8, 7, 10, 12, 11, 9, 10, 7, 7, 7, 9, 10, 10, 8, 12, 9, 7, 7, 9, 8, 8, 8, 10, 7, 7, 8, 9, 9, 7, 7, 7, 8, 2, 4, 2, 4, 6, 3, 4, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 6, 4, 7, 3, 3, 3, 3, 3, 3, 3, 12, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 5, 3, 4, 7, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 6, 4, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3, 5, 4, 4, 4, 4, 2, 7, 6, 8, 9, 2, 2, 2, 2, 3, 3, 3, 5, 7, 2, 3, 3, 8, 7, 7, 2, 2, 8, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 7, 7, 6, 10, 6, 9, 7, 11, 4, 6, 8, 8, 7, 8, 4, 2, 5, 5, 5, 5, 3, 3, 3, 11, 8, 9, 6, 6, 8, 7, 4, 4, 7, 6, 8, 7, 2, 2, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 7, 2, 2, 5, 3, 3, 2, 3, 3, 3, 3, 3, 3, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 12, 5, 5, 3, 3, 3, 5, 10, 12, 6, 15, 4, 6, 6, 7, 14, 9, 3, 3, 3, 3, 3, 8, 2, 2, 3, 5, 5, 5, 3, 3, 3, 3, 3, 3, 8, 8, 6, 8, 7, 5, 8, 4, 6, 11, 2, 2, 4, 7, 3, 3, 2, 9, 8, 8, 5, 5, 5, 3, 3, 3, 5, 5, 5, 9, 7, 7, 6, 6, 10, 6, 8, 8, 6, 8, 9, 7, 4, 4, 4, 4, 4, 7, 6, 6, 8, 7, 7, 10, 9, 9, 8, 11, 8, 7, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 7, 6, 2, 5, 5, 6, 7, 6, 4, 8, 9, 11, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2, 5, 3, 3, 3, 3, 3, 9, 9, 6, 4, 8, 7, 7, 5, 9, 8, 6, 2, 6, 8, 7, 8, 5, 5, 5, 5, 5, 3, 3, 3, 16, 8, 7, 7, 7, 8, 7, 7, 7, 7, 9, 6, 9, 6, 10, 7, 7, 7, 6, 10, 8, 9, 11, 11, 8, 4, 4, 10, 8, 8, 6, 9, 6, 11, 8, 8, 8, 15, 7, 8, 9, 5, 3, 3, 3, 3, 3, 5, 2, 2, 3, 8, 9, 10, 3, 2, 2, 2, 2, 2, 2, 3, 6, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 11, 5, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 12, 7, 4, 12, 4, 6, 5, 4, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 11, 10, 6, 4, 6, 10, 8, 3, 3, 3, 3, 3, 3, 3, 3, 5, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 5, 3, 4, 4, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 8, 8, 7, 13, 12, 10, 10, 8, 8, 7, 7, 9, 12, 11, 6, 6, 8, 8, 9, 7, 7, 7, 10, 15, 10, 4, 4, 4, 4, 4, 11, 8, 8, 9, 7, 9, 14, 14, 12, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 12, 5, 5, 11, 10, 7, 9, 3, 8, 7, 3, 15, 13, 11, 4, 4, 2, 2, 2, 19, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 5, 22, 18, 6, 14, 17, 4, 4, 19, 16, 18, 2, 3, 3, 7, 2, 3, 2, 3, 3, 6, 4, 2, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 3, 9, 9, 2, 3, 2, 2, 2, 3, 3, 3, 5, 7, 14, 7, 7, 12, 9, 13, 6, 11, 6, 10, 9, 7, 7, 8, 12, 12, 8, 8, 8, 10, 7, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 5, 10, 7, 8, 11, 8, 12, 9, 4, 14, 7, 7, 9, 13, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 1, 2, 2, 3, 3, 3, 3, 3, 3, 5, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 3, 2, 3, 3, 3, 3, 5, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 12, 9, 8, 8, 9, 8, 6, 17, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 4, 4, 8, 8, 9, 9, 9, 7, 7, 7, 7, 7, 7, 7, 9, 9, 9, 7, 8, 8, 8, 10, 7, 13, 10, 8, 9, 3, 3, 5, 3, 5, 3, 3, 3, 3, 3, 7, 7, 6, 6, 10, 13, 11, 11, 8, 8, 9, 8, 9, 9, 10, 10, 10, 11, 10, 10, 13, 13, 16, 15, 11, 12, 9, 9, 10, 9, 11, 10, 9, 9, 14, 7, 8, 3, 10, 7, 7, 3, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 11, 6, 6, 7, 4, 6, 2, 2, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 6, 4, 4, 2, 2, 2, 3, 3, 3, 3, 4, 4, 6, 6, 6, 6, 5, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 9, 11, 6, 10, 9, 12, 7, 7, 11, 14, 9, 7, 12, 3, 3, 7, 12, 11, 12, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 10, 3, 3, 3, 11, 3, 5, 9, 11, 8, 12, 14, 9, 7, 8, 7, 7, 11, 11, 7, 7, 10, 9, 8, 10, 9, 7, 7, 7, 7, 7, 7, 8, 8, 7, 11, 8, 8, 8, 7, 7, 10, 8, 7, 13, 12, 7, 17, 10, 8, 8, 11, 7, 11, 11, 14, 7, 11, 7, 8, 6, 9, 20, 8, 7, 9, 16, 7, 10, 6, 11, 10, 8, 9, 7, 16, 11, 11, 9, 8, 9, 8, 8, 8, 11, 8, 15, 8, 8, 9, 7, 8, 8, 11, 10, 7, 5, 7, 10, 10, 15, 7, 7, 7, 8, 7, 8, 8, 10, 11, 10, 10, 10, 11, 11, 7, 8, 6, 8, 8, 10, 6, 8, 6, 6, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 16, 6, 15, 6, 7, 11, 11, 7, 9, 10, 11, 13, 10, 6, 16, 8, 10, 12, 11, 6, 6, 6, 6, 6, 6, 6, 10, 6, 10, 7, 7, 7, 11, 7, 11, 6, 6, 6, 6, 6, 6, 17, 7, 7, 6, 6, 12, 22, 6, 6, 6, 6, 6, 8, 6, 6, 6, 6, 7, 6, 6, 5, 6, 6, 8, 11, 6, 9, 14, 11, 9, 11, 7, 7, 8, 6, 6, 6, 8, 10, 9, 6, 6, 6, 6, 9, 7, 6, 6, 6, 6, 6, 15, 6, 4, 4, 4, 6, 4, 17, 8, 11, 6, 6, 9, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 10, 6, 10, 6, 6, 6, 6, 12, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 6, 6, 6, 6, 18, 6, 6, 6, 8, 9, 10, 7, 8, 9, 10, 11, 7, 13, 6, 8, 8, 6, 6, 14, 7, 7, 7, 7, 10, 7, 14, 9, 6, 6, 9, 15, 9, 7, 14, 6, 11, 14, 13, 7, 12, 8, 7, 7, 7, 7, 7, 12, 7, 10, 9, 16, 6, 8, 6, 5, 17, 6, 8, 10, 4, 6, 4, 10, 15, 17, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 4, 4, 11, 7, 4, 4, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 19, 17, 6, 10, 11, 6, 6, 6, 6, 18, 6, 6, 11, 4, 4, 4, 5, 6, 6, 6, 9, 5, 6, 4, 6, 6, 4, 6, 6, 6, 6, 10, 6, 6, 4, 6, 6, 10, 6, 10, 6, 6, 6, 6, 11, 6, 6, 10, 6, 6, 8, 6, 6, 6, 8, 6, 11, 4, 11, 9, 10, 9, 11, 4, 8, 4, 11, 12, 7, 9, 8, 6, 7, 7, 8, 12, 12, 11, 13, 10, 11, 7, 7, 7, 9, 7, 11, 10, 7, 7, 7, 16, 11, 10, 11, 17, 9, 9, 8, 8, 7, 7, 7, 9, 7, 7, 7, 14, 7, 13, 9, 11, 10, 14, 10, 10, 12, 11, 10, 7, 10, 5, 14, 8, 8, 8, 9, 7, 8, 7, 7, 9, 8, 7, 8, 7, 7, 7, 7, 7, 7, 7, 11, 8, 10, 8, 7, 8, 14, 11, 8, 9, 9, 9, 8, 24, 10, 10, 12, 7, 7, 15, 11, 8, 8, 12, 11, 8, 9, 9, 7, 8, 9, 10, 11, 10, 11, 7, 12, 7, 7, 11, 9, 8, 14, 13, 12, 8, 11, 10, 8, 8, 7, 7, 14, 9, 10, 8, 9, 11, 7, 14, 8, 8, 13, 8, 8, 12, 7, 10, 14, 14, 11, 9, 10, 9, 9, 7, 7, 11, 11, 13, 9, 13, 5, 5, 5, 7, 9, 5, 11, 12, 14, 8, 7, 7, 11, 10, 9, 7, 8, 8, 7, 10, 11, 11, 5, 5, 7, 5, 5, 5, 7, 7, 15, 7, 7, 8, 7, 15, 12, 12, 10, 7, 8, 7, 11, 7, 7, 7, 23, 11, 8, 8, 11, 10, 7, 8, 11, 7, 19, 7, 7, 6, 9, 9, 9, 11, 3, 4, 7, 8, 6, 6, 4, 10, 8, 2, 2]), hn = /* @__PURE__ */ new Uint16Array([0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 8, 9, 1, 0, 0, 0, 0, 0, 0, 0, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 1, 1, 1, 1, 1, 18, 1, 1, 1, 1, 1, 1, 8, 1, 8, 1, 8, 14, 1, 1, 1, 1, 8, 1, 8, 1, 1, 1, 1, 1, 15, 24, 1, 1, 1, 1, 1, 1, 1, 21, 1, 1, 1, 1, 1, 1, 22, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 23, 1, 1, 1, 17, 19, 1, 1, 1, 16, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 25, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 20, 1, 1, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 27, 28, 29, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 8, 8, 8, 8, 1, 36, 0, 0, 0, 1, 1, 1, 1, 39, 38, 1, 1, 1, 1, 1, 37, 1, 1, 1, 1, 41, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 42, 0, 0, 0, 0, 43, 44, 0, 0, 0, 0, 8, 1, 1, 1, 8, 1, 1, 1, 47, 49, 49, 49, 47, 49, 47, 47, 48, 49, 47, 49, 47, 47, 47, 47, 47, 47, 49, 47, 47, 48, 47, 47, 47, 47, 49, 50, 50, 48, 49, 47, 47, 47, 47, 47, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 53, 55, 53, 53, 53, 55, 53, 54, 53, 56, 53, 54, 54, 53, 53, 53, 54, 56, 54, 56, 53, 54, 54, 8, 58, 58, 57, 59, 54, 56, 53, 53, 51, 52, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 63, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 70, 71, 8, 1, 1, 69, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 8, 80, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 85, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 83, 86, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 8, 1, 1, 1, 1, 96, 1, 98, 1, 1, 1, 1, 1, 1, 1, 1, 101, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 104, 104, 1, 1, 8, 1, 107, 1, 1, 1, 1, 1, 1, 1, 105, 1, 106, 1, 108, 1, 1, 1, 1, 1, 109, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 117, 118, 1, 1, 1, 1, 1, 1, 120, 120, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 128, 129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 133, 130, 132, 127, 1, 131, 1, 1, 121, 1, 1, 1, 1, 124, 1, 134, 1, 1, 1, 1, 1, 1, 126, 1, 1, 115, 116, 1, 8, 135, 113, 119, 1, 1, 8, 1, 1, 1, 114, 122, 1, 8, 8, 8, 125, 123, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 8, 8, 1, 1, 1, 1, 1, 8, 141, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 143, 1, 1, 1, 1, 1, 1, 1, 1, 144, 145, 8, 8, 142, 140, 49, 49, 147, 53, 53, 146, 149, 148, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 152, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 150, 0, 0, 0, 0, 1, 0, 151, 139, 1, 0, 1, 1, 8, 8, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 155, 154, 23, 1, 1, 8, 8, 1, 23, 8, 8, 1, 1, 1, 1, 1, 141, 1, 1, 159, 1, 1, 1, 1, 160, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 1, 143, 1, 1, 159, 1, 1, 1, 1, 160, 1, 1, 1, 141, 1, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 1, 164, 1, 1, 1, 1, 1, 141, 1, 1, 1, 1, 1, 1, 1, 1, 141, 1, 1, 164, 1, 1, 164, 1, 1, 1, 1, 1, 1, 1, 170, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1, 170, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 143, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 1, 141, 1, 1, 159, 1, 1, 1, 1, 176, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 179, 1, 1, 170, 1, 1, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1, 170, 1, 1, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1, 170, 1, 1, 1, 1, 1, 164, 1, 1, 1, 1, 174, 166, 166, 8, 1, 8, 178, 1, 1, 1, 1, 1, 167, 167, 167, 161, 1, 1, 1, 165, 167, 171, 177, 1, 1, 1, 1, 165, 165, 1, 1, 163, 161, 174, 165, 169, 182, 173, 182, 1, 1, 180, 1, 173, 162, 165, 1, 1, 1, 1, 165, 1, 168, 1, 1, 1, 8, 1, 183, 1, 172, 1, 1, 1, 172, 171, 175, 181, 163, 174, 1, 1, 1, 1, 1, 1, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 186, 185, 185, 186, 185, 185, 185, 185, 187, 187, 185, 185, 186, 185, 186, 185, 185, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 189, 8, 1, 1, 8, 1, 8, 8, 8, 8, 1, 8, 8, 8, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 203, 1, 205, 206, 204, 203, 203, 1, 1, 209, 1, 210, 208, 1, 8, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 221, 203, 203, 203, 203, 221, 1, 1, 1, 1, 224, 225, 223, 1, 1, 1, 1, 1, 1, 227, 227, 1, 1, 1, 227, 227, 229, 230, 228, 1, 232, 1, 1, 1, 1, 8, 238, 239, 240, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 207, 211, 1, 1, 1, 1, 158, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 235, 1, 1, 1, 9, 1, 1, 1, 1, 246, 1, 1, 243, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 194, 218, 1, 1, 1, 214, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 201, 1, 1, 1, 1, 1, 1, 1, 219, 1, 1, 1, 1, 234, 1, 1, 1, 1, 184, 1, 222, 1, 217, 1, 1, 1, 220, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 199, 1, 8, 1, 1, 1, 8, 1, 1, 1, 1, 202, 1, 1, 1, 216, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 248, 1, 1, 1, 1, 1, 192, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 233, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 191, 193, 1, 1, 1, 196, 8, 1, 1, 1, 1, 1, 1, 1, 237, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 195, 1, 1, 1, 1, 1, 1, 1, 242, 1, 1, 1, 200, 1, 1, 1, 215, 1, 193, 1, 231, 212, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 219, 1, 1, 1, 1, 198, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 188, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 213, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 244, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 245, 1, 1, 193, 1, 1, 1, 1, 197, 1, 1, 1, 213, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 236, 1, 1, 1, 190, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 226, 1, 1, 1, 8, 8, 1, 1, 1, 1, 1, 1, 1, 247, 1, 1, 241, 1, 1, 8, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 258, 0, 0, 0, 0, 0, 259, 0, 0, 0, 0, 0, 0, 1, 8, 1, 1, 1, 263, 1, 1, 1, 0, 264, 261, 262, 1, 1, 1, 1, 1, 1, 269, 1, 271, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 267, 1, 1, 1, 1, 1, 273, 1, 1, 8, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 272, 1, 1, 1, 8, 1, 1, 1, 1, 268, 1, 1, 1, 266, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 270, 1, 1, 1, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 8, 1, 1, 1, 1, 8, 1, 1, 279, 1, 1, 14, 1, 1, 1, 8, 8, 276, 277, 1, 1, 1, 1, 278, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 281, 1, 1, 8, 17, 1, 1, 1, 1, 1, 1, 282, 1, 1, 1, 280, 8, 8, 1, 1, 1, 1, 1, 1, 1, 282, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 291, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 295, 295, 1, 0, 0, 0, 0, 0, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 185, 1, 300, 301, 1, 8, 1, 1, 1, 1, 8, 303, 1, 1, 302, 1, 1, 305, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 310, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 8, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 8, 0, 323, 0, 0, 324, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 340, 1, 1, 1, 1, 1, 1, 0, 0, 63, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 348, 0, 0, 0, 0, 0, 0, 0, 0, 0, 350, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 366, 366, 367, 366, 0, 1, 213, 1, 1, 14, 362, 1, 360, 0, 0, 0, 0, 0, 0, 0, 363, 1, 1, 368, 1, 1, 243, 1, 1, 1, 1, 361, 1, 1, 358, 1, 364, 1, 356, 1, 365, 1, 357, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 359, 359, 1, 1, 1, 9, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 355, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 371, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 305, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 411, 411, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 403, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 379, 390, 1, 1, 378, 413, 1, 384, 1, 1, 376, 408, 1, 1, 394, 375, 380, 1, 1, 1, 387, 418, 396, 1, 1, 1, 1, 1, 1, 397, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 406, 410, 0, 0, 86, 1, 1, 0, 404, 381, 417, 382, 385, 392, 1, 407, 0, 1, 0, 86, 401, 399, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 420, 1, 1, 391, 1, 86, 1, 0, 1, 1, 1, 423, 1, 0, 0, 86, 398, 0, 1, 377, 1, 1, 1, 0, 1, 1, 400, 1, 0, 1, 1, 1, 0, 1, 425, 388, 1, 1, 0, 1, 0, 0, 416, 0, 1, 1, 1, 86, 409, 1, 1, 405, 402, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 383, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 415, 0, 86, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 419, 1, 1, 1, 0, 0, 422, 0, 0, 0, 1, 395, 1, 0, 86, 421, 1, 0, 0, 0, 0, 424, 1, 1, 0, 0, 1, 0, 1, 0, 393, 0, 389, 0, 1, 1, 1, 0, 1, 1, 0, 412, 386, 414, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 433, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 8, 1, 1, 1, 8, 441, 441, 1, 1, 1, 8, 8, 1, 441, 1, 1, 8, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 453, 1, 1, 0, 1, 1, 1, 1, 243, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 471, 471, 1, 1, 0, 0, 356, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 484, 1, 483, 1, 1, 1, 1, 1, 1, 1, 1, 1, 488, 1, 8, 8, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 496, 1, 1, 1, 498, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 495, 1, 490, 1, 1, 1, 1, 477, 1, 1, 1, 1, 1, 1, 1, 1, 1, 491, 8, 1, 1, 1, 1, 497, 1, 1, 1, 492, 486, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 356, 1, 474, 1, 1, 8, 494, 1, 1, 356, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 479, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 497, 1, 1, 1, 1, 356, 1, 493, 1, 1, 1, 487, 481, 1, 1, 1, 1, 1, 482, 1, 499, 485, 1, 1, 1, 1, 1, 480, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 475, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 489, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 478, 1, 1, 1, 1, 1, 476, 1, 258, 500, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 506, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 8, 1, 71, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0, 510, 510, 510, 510, 510, 510, 510, 0, 510, 510, 510, 510, 510, 1, 510, 510, 510, 0, 510, 510, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 515, 514, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 519, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 512, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 513, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 521, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 518, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 511, 0, 0, 522, 517, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 516, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 511, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 520, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 532, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 237, 237, 1, 536, 1, 1, 1, 535, 1, 1, 1, 1, 1, 531, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 533, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 537, 1, 1, 534, 1, 1, 1, 1, 1, 1, 1, 1, 411, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 538, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 549, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 8, 1, 552, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 557, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 8, 8, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 63, 1, 1, 8, 8, 8, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 572, 1, 1, 1, 1, 1, 1, 1, 573, 1, 1, 1, 1, 1, 1, 1, 571, 1, 1, 1, 8, 1, 1, 575, 277, 1, 1, 1, 8, 8, 1, 1, 8, 1, 8, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 579, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 585, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 139, 1, 1, 8, 590, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 114, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 595, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 151, 1, 1, 1, 266, 1, 1, 8, 34, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 620, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 258, 1, 367, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 625, 1, 1, 1, 1, 0, 627, 0, 86, 0, 626, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 8, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 634, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 629, 629, 0, 633, 631, 629, 629, 629, 629, 629, 635, 629, 629, 639, 629, 629, 629, 629, 629, 629, 629, 629, 629, 629, 636, 633, 629, 629, 633, 629, 629, 629, 629, 629, 629, 629, 629, 629, 629, 629, 629, 629, 631, 629, 629, 629, 629, 629, 637, 629, 629, 629, 629, 629, 629, 0, 0, 0, 1, 638, 1, 1, 1, 632, 1, 1, 1, 1, 1, 630, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 8, 643, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 652, 0, 0, 0, 0, 0, 1, 8, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 8, 1, 1, 8, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 103, 68, 320, 346, 452, 581, 0, 4, 72, 274, 293, 322, 347, 373, 427, 454, 0, 543, 565, 582, 645, 11, 0, 64, 95, 438, 450, 470, 623, 0, 541, 564, 578, 662, 0, 34, 6, 0, 505, 544, 650, 608, 74, 0, 7, 325, 294, 428, 507, 457, 584, 86, 646, 0, 624, 349, 459, 509, 11, 112, 328, 550, 6, 34, 0, 351, 86, 430, 86, 527, 12, 6, 138, 287, 313, 0, 663, 554, 0, 611, 0, 67, 6, 6, 290, 102, 2, 473, 439, 451, 644, 0, 6, 0, 6, 326, 110, 6, 609, 545, 586, 0, 508, 429, 311, 327, 10, 75, 111, 647, 589, 431, 352, 339, 460, 153, 78, 330, 593, 555, 649, 612, 374, 369, 523, 6, 79, 156, 13, 314, 288, 568, 594, 613, 560, 598, 618, 661, 40, 6, 299, 334, 372, 344, 256, 34, 574, 601, 256, 45, 254, 304, 335, 345, 447, 464, 525, 312, 0, 77, 610, 0, 444, 458, 338, 86, 286, 86, 0, 628, 592, 548, 332, 462, 86, 432, 426, 0, 0, 0, 11, 603, 619, 255, 0, 465, 448, 577, 562, 621, 665, 92, 256, 46, 336, 436, 466, 617, 0, 556, 333, 315, 86, 253, 87, 31, 429, 34, 6, 434, 370, 343, 654, 640, 570, 597, 559, 0, 297, 88, 34, 446, 463, 0, 34, 467, 0, 257, 641, 563, 11, 449, 468, 256, 287, 93, 260, 642, 622, 605, 526, 469, 437, 289, 265, 94, 62, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 670, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 455, 0, 0, 0, 0, 0, 0, 0, 0, 89, 653, 136, 0, 0, 551, 596, 0, 0, 0, 0, 0, 0, 0, 30, 0, 599, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 455, 0, 0, 0, 0, 547, 0, 296, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 285, 0, 0, 0, 0, 0, 0, 0, 667, 0, 0, 0, 0, 0, 666, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 435, 0, 0, 0, 528, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 73, 0, 0, 0, 0, 0, 0, 539, 0, 0, 0, 0, 0, 0, 445, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 249, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 561, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 540, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 308, 321, 0, 0, 0, 0, 0, 576, 317, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 558, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 501, 0, 0, 0, 354, 0, 0, 0, 0, 81, 0, 292, 0, 0, 0, 0, 0, 0, 26, 0, 0, 0, 0, 616, 0, 0, 0, 0, 648, 567, 0, 0, 0, 0, 283, 0, 0, 0, 0, 0, 0, 503, 0, 0, 524, 0, 0, 0, 0, 0, 65, 0, 0, 0, 306, 61, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 82, 0, 0, 0, 0, 0, 0, 0, 285, 0, 0, 0, 0, 0, 319, 660, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 669, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 157, 0, 318, 0, 0, 0, 0, 0, 0, 615, 0, 0, 0, 0, 0, 0, 569, 0, 0, 0, 0, 0, 0, 0, 0, 0, 614, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 66, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 251, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 91, 0, 546, 0, 0, 0, 0, 0, 602, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 91, 90, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 530, 0, 529, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 298, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 502, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 329, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 583, 0, 0, 0, 0, 0, 0, 0, 0, 337, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 73, 275, 0, 0, 0, 0, 0, 0, 0, 0, 0, 91, 0, 656, 0, 0, 600, 0, 0, 0, 0, 0, 0, 0, 0, 0, 284, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 659, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 566, 0, 0, 0, 91, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 316, 0, 542, 0, 664, 0, 0, 472, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 443, 0, 0, 0, 591, 0, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 35, 0, 0, 0, 0, 0, 0, 33, 99, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 331, 0, 0, 0, 252, 0, 0, 0, 0, 0, 0, 606, 0, 0, 0, 0, 137, 0, 0, 0, 0, 0, 607, 0, 0, 0, 0, 0, 0, 0, 455, 461, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 440, 0, 353, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 309, 0, 0, 341, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 580, 0, 0, 0, 456, 0, 0, 442, 0, 0, 0, 0, 0, 0, 651, 0, 0, 0, 587, 0, 0, 97, 0, 588, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 553, 504, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 32, 0, 0, 32, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 307, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 455, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 658, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 657, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 668, 0, 0, 0, 0, 0, 604, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 342, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 655, 0, 0, 250, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 673, 673, 673, 673, 673, 673, 673, 672, 674]), as = "orgmilcomschnetedugovdrrformsfeedbackofficialaccoorgmilschnetgovmagazinemediaunioncargopilotgroupcaarespressworksaerodromeworkinggroupair-traffic-controlaircraftaccident-preventioneducatormarketplaceambulanceinsurancecateringairportrepbodyenginesoftwaremodellingair-surveillanceconsultingchartertrainermaintenanceservicesdesignflightskydivingfreightassociationstudentgroundhandlingdgcafuelclubtaxicrewshowballooningexpresstraderbrokerauthoragentsairtrafficjournalistsafetyconsultantmicrolightaccident-investigationparachutingequipmentproductionfederationrecreationscientistnavigationengineertradingglidingleasingresearchpassenger-associationentertainmentparaglidinghangglidingaerobaticrotorcraftemergencycertificationgovernmentaeroclubexchangelogisticschampionshiphomebuiltcouncilconferencecontrolairlinecivilaviationjournalorgcomnetedugovcoorgcomnomnetobj*appsofforgcomnetuwukiloappsrelumesiteairoappdevsframerorgmilcomnetedugovcoradio2naorgcomnetcommuneedogpbcoitgvorgedugovspreviewfrontendrelayononstagingauthcloudsandboxupid*mtls*privatelinktypedreamdeveloperbravemochawindsurfaivenmirenupsunwnextbegetngrokclerkwale2bwebcsbrunsoftrputercrbtsflutterflowcloudzyrospawnbasesliplanemodelencelambforgeshiptodaymagicpatternsnetlifyhostneyondigitaloceanrailwayhostedclaudepymaiahasurabotdashretoolvercelgithubluyanigadgetreplitcloudflaretelebitedgecomputeevervaultexponyatnoopstrwencrpplxzeaburwasmerframerzeropsaiwebinfrarocketpreviewmythexconvexmedusajsspritesagilevibesonherculeseasypanelstreamlitglideossnowflakefastedgemesserliloginlinehackclubcodepennorthflankbase44corespeedstaticrunngrok-freeblacktopsclerkstagelovableon-fleek*us-west-3ap-south-2us-central-2us-central-1eu-central-1ap-south-1us-west-2us-east-2eu-north-1ap-north-1us-west-1us-east-1*rcloudintsegorgmilcomgobbetnetintedugovturmusicasenasamutualcoopv6dnsip6uriurnin-addre164homeirisgovdixdaemoncloudnssthwien*inexexkunden4accogvormymyspreadshop4lima2ixortsinfofuturecmsfuturehosting12hpprivfuturemailinglima-cityfunkfeuer123webseitednshomemelmyspreadshopcloudletswasantqldvicactnswtascatholicwasaqldvictasidwasantozqldorgcomvicasnactnetedugovnswtasconfcomairflowlambda-urltransfer-webapptransfer-webappairflowtransfer-webapptransfer-webapp-fipstransfer-webappeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1privatenotebookstudiolabelingnotebookstudionotebooknotebook-fipslabelingnotebookstudionotebook-fipsnotebookstudio-fipsnotebook-fipsnotebookstudionotebook-fipsnotebookstudioeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2experimentsus-gov-west-1us-gov-east-1ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1onrepostsagemakercopporgmilcompronetintedugovbiznameinfoshoprsorgmilcomnetedugovbrendlyresolvenzauscotvstoreorgcomnetedugovbizinfoidacaicoittvorgmilcomschnetedugovinfocloudezproxysiteacmymyspreadshopkuleuvenwebhostingtransurl123websitecloudnsinterhostsolutionsddns5476103298edgfacbmlonihkjutwvqpsryxzbarsycoororgcomedumyftpno-iporxcloud-ipfor-somemmafanfor-morewebhopselfipjozidyndnscloudnsdscloudfor-thefor-betteractivetrailcoeconorestooteorgcomeconeteduassurmoneyafricaarchitectesrestaurantloisirstourismavocatsinfoagrounivcoorgcomnetedugoviatvdeportesaludtksatorgmilcomwebgobnetinteducienciaboliviarevistacooperativaempresanombreindustriamusicapatriamedicinademocraciapoliticapuebloindigenaplurinacionalarteblogwikiinfoagrotransportenoticiasprofesionalacademiaeconomiaecologiamovimientotecnologianaturalpagesappsgroksailsimplesitecepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesmscepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesms*biaamfmtcmptvfeirasampajampanatalbelemananiradiog12medindfndbmdtrdthepoaggfjdfdefinfenflegsegongengcngorgzlgslglogppgmillelqslcimcomnomadmjabimbbibbsbabcrectecsjcetcpscpvhudieticriapipsiecnbiorioecogeoteoodoproatoartfstmatvetdetbetnetcntnotfotgrueduajuespappreptmpemparqsrvadvdevgovntrturagrjorfarjusmusdesvixxyzcozfozslzbhzmaringasantamariacampinagrandegoianiasorocabafloripasaobernardocuritibaboavistarecifeaparecidasaogoncasalvadorcuiabamorenamacapalondrinacontagemsocialfortalmaceioleilaoosascoriobranconiteroi9guacutcheblogflogvlogwikitaxicoopmanauspalmascaxiasjoinvillebaruericampinassantoandreribeiraoriopretoweorgcomnetedugovv0windsurfshiptodaycloudsitecomeaccoagricorgnetgovshopofmilcomgovmediatechzacoorgcomnetedugsjgovmydnspenfnlabnbmbgcbcqconcontnuyksknsmyspreadshopno-ipawdevboxbarsyonidatemfuinabusavinstanceseceuguukussryzespawnpvfloccsxcloud-ipmyphotosfantasyleaguetwmailcleverappsscrappingccwucloudnsftpaccessgame-serverccgovobjectsrmalpgcust*svcalp1aeappenginermalpgmyspreadshop4lima2ixsquare7cloudscale123websitefirenet12hpflowgotdnslinkyard-cloudcloudnslima-citydnskingobjectstorageedaccogooruskzorgcomnetinteduxyzaéroportxn--aroport-byaassogouvcomilgobgovcloudnses-1eu-west-1us-east-1euvipit1eurarubait1s3lbwebsites3websiteru-spbru-mskelasticcsrunstnukukcaukusnl-ams-1fr-par-1fr-par-2functionsnodess3ddlwhmrdbfnck8sifrs3-websitecockpitscblmgdbdtwhkafkpubprivs3ddlwhmrdbk8sifrs3-websitecockpitscblmgdbdtwhkafks3ddlrdbk8sifrs3-websitecockpitscblmgdbdtwhkafkk8sscalebookpl-wawfr-parnl-amsbaremetalsmartlabelinginstancesdechk2kuleuvenlaravelvoorloperurownoxazapscwhstgrvaporonline-serverobservablehqelementorantagonistreclaimhostneyjoteluluencowayjelasticmatlabmagentositetrendhostingaxarnetjenv-arubajelejotehostravendbemergenttrafficplexconvexkeliwebserveboltbegetcdnstaticson-rancherprimetelonstackitunison-servicesdnshomeinfusion-ailinkyardbarsyjelecloudnscocomnetgovmycn-northwest-1cn-north-1s3s3-accesspoints3-websites3s3-accesspointrdsdualstacks3-deprecatedemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspoints3s3-accesspointrdsdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicn-northwest-1cn-north-1cn-northwest-1ebcomputeelbcn-north-1airflowcn-northwest-1cn-north-1oncn-northwest-1cn-north-1amazonawssagemakeramazonwebservicesdirectasgdsdhehahljlnmhbacscahqhshhihnlnynsnmofjbjzjxjtjhkcqtwgsjssxnxjxgxxzgz網絡网络公司orgmilcomnetedugovxn--55qx5dcanva-appsxn--io0a7iquickconnectcanvasitekhsjxn--od0algcanva-codemyqnapcloudsrvrlessclustersrealtimestorageleadpagescarrdcrdorgmilcomnomnetedugovhidnssupabaserdpareplmypiumsoxmitotaplpagesfirewalledreplitowodevwebview-assetsvfswebview-assetss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9consent-portals3s3-accesspointdualstackanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstacks3-deprecateds3-websitebedrock-agentcores3-object-lambdaexecute-apibedrock-agentcores3s3-accesspoints3-websites3-accesspoint-fipss3-fipss3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9vfss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1us-northeast-1ap-southeast-1me-south-1af-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1mrapaccesspoints3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3eu-west-3ap-south-2eu-south-2computes3-ap-northeast-2elbrdss3-ap-east-1s3-sa-east-1s3-us-gov-west-1s3-eu-central-1s3-ca-central-1eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3s3-website-us-west-2s3-website-eu-west-1s3-external-1eu-central-1me-central-1ca-central-1il-central-1s3-us-west-1s3-eu-west-1s3-website-sa-east-1s3-website-ap-southeast-2ap-northeast-1ap-southeast-1s3-us-west-2s3-eu-west-2me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2s3-website-ap-southeast-1s3-1s3-globals3-ap-northeast-3eu-north-1airflowap-southeast-2s3-us-gov-east-1s3-fips-us-gov-east-1s3-me-south-1s3-ap-south-1ap-northeast-2s3-website-us-west-1ap-southeast-5s3-eu-north-1s3-ap-southeast-1s3-website-us-gov-west-1compute-1s3-eu-west-3us-gov-west-1s3-website-ap-northeast-1us-gov-east-1s3-fips-us-gov-west-1s3-website-us-east-1s3-ap-southeast-2ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3-us-east-2s3-ap-northeast-1authauthauth-fipsauth-fipseu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1eu-west-3eu-south-2ap-southeast-3eu-central-1ca-central-1ap-northeast-1ap-southeast-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5eu-west-1us-east-1ap-east-1sa-east-1csrsites*sharedframeservicesbuilderstg-builderdev-builder*ociocpocsazuregcpawsdemoinstanceeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1previeweu-4us-4us-1eu-1us-2eu-2us-3eu-3s3-websitekrkrobjectprivateobjectkrkrskrkrsobjectkrprivateobjectkr-privatecomputepaasrag-cloudrag-cloud-chjcloudjcloud-ver-jpcdemonodebalancermembersipeuxvsoncillaocelotonzayalilynxsphinxfentigercustomercaracalsgkrobjectstoragedesgkrusobjectkrkr-naverkr-naver-devkrprivatewebsiteobjectkr-naverkr-privatekr-naver-devjpjpkrjp4jp5s3-website-jpjpkrjp4jp5objectprivateobjecto365cloudstaticxendevapp001testcode-builder-stgplatformmediasiteprojedrydpagesstagingjsx0desazacncoitrueu4uhkukgrbrushatenadiarymyspreadshopfrom-flfrom-wvwebspace-hosttheworkpchatenablogcursorusercontentservesarcasmapplinzisakuratanwixsitefin-ncloudstoragegov-ncloudstorageappchizigiizeis-into-carsdnsiskinkyadobeaemcloudis-a-therapistpgfogmyvncdojinis-an-actress1kappfldrvkozowqa2jpnmexprgmrfirewall-gatewaydynnscafjsfbsbxooguyfrom-gawoltlab-demois-a-anarchistwiardwebteaches-yogadattowebtb-hostinglive-websiteservegamegotpantheonfrom-nhsubsc-payfrom-ohvipsinaappfrom-cadyndns-officeztna-dingtalkhomelinuxfrom-mahercules-appservebbsstreakusercontentfrom-okfrom-wyfastly-terrariumis-a-llamaqualyhqportalserveexchangeon-vaporvivenushopciscofreakgrayjayleaguesmetaaiusercontentfrom-iais-a-libertariansaves-the-whalestaveusercontentyolasiteoperaunitepoint2thisis-a-catererclaudeusercontentlinodeusercontentfrom-vagithubusercontentsells-for-lesshosteurcanva-appsplaystation-cloudddnsfreefrom-pafrom-prfrom-waddnskingoutsystemscloudhotelwithflightmydattois-a-nascarfanmydbserverminiserverdamnserverservehumouris-a-playerfrom-nvfrom-nmemergentagentgentappsamplifyappfrom-kyis-an-accountantnfshostserveircfrom-akpythonanywherestackhero-networkpostman-echolikescandydyndns-mailobservableusercontentserveftpfreeboxosfrom-utcdn77-storageamazonawsneat-urlnclouddyndns-serverlinodeis-a-teacherfrom-vtgleezemythic-beastsus1-pleniteu1-plenitla1-plenitpaywhirlservecounterstrikejdevcloudhealth-carereformis-into-animegoogleapisis-a-painterafricaisa-hockeynutatmetais-an-actora2hostedis-a-democratdatadetectest-le-patrondigitaloceanspacesonhomemadeis-a-designeris-a-hunterlinodeobjectstemp-dnsissmarterthanyoufrom-arsimplesiteevennodetownnews-stagingis-a-liberalgooglecodejelasticservemp3qualyhqpartnerdyndns-free1cooldnsest-a-la-masiondrayddnsdynuddnsfrom-orfrom-miis-a-bloggerfrom-himydobisscanvacodeis-an-engineerest-a-la-maisonupsunappdevinappswafflecellmyasustorwpenginepoweredfrom-ctservep2psame-appmyshopblocksthingdustdataaspirethemeslikes-piediscordsezis-with-thebandlpusercontentis-leetshopitsite3utilitiesis-a-personaltrainersinaappladeskis-a-cheflogoipselfipbase44-sandboxnospamproxyalibabacloudcsmesswithdnsphronusercontentauthgearappsiamallamawithgooglelutrausercontentmochausercontentframercanvasmytabitdyndns-homew-credentialless-staticblitzcpserverdiscordsaysis-a-nurseappspotatlassian-isolated-3premotewdfrom-mtwixstudiocode0emm180rmyactivedirectoryawsappsmytuleapdnsabrpolyspaceqbuserrenderbuiltwithdarkboutirgotdnsabrdnsdopaascanva-hosted-embedawsglobalacceleratorhomesecuritypcmyiphostditchyouripclever-clouddyndns-ipon-aptibleis-a-musicianhosted-by-filessecuritytacticsappspaceusercontenthomeunixstrapiappsame-previewcf-ipfsmycloudnaselasticbeanstalkis-certifieddontexistkasserverik-serverdrive-platformatlassian-3pfirebaseappncpstorageherokuappawsapprunnerbarsycenteris-a-cubicle-slaveservehttpmyshopifyis-a-guruquicksytessiiitesorsitesmagicpatternsappis-a-cpameteorappfrom-wiis-a-rockstarbumbleshrimpdattolocaldatabricksappsreadthedocs-hostedfrom-rifamilydsdyndns-picsmyoxypagesplesknsbplaceddnsaliasdynaliasdyndns-remotedoomdnsip-ddnsblogdnsis-a-doctorroutingthecloudamazoncognitobarsyonlinedsmynasddnsgurucloudflare-ipfsdeus-canvasfrom-idsmushcdnpagespeedmobilizergcorecdndyndns-at-homeunusualpersonhosted-by-previderis-a-republicandyn-o-saurstreamlitappworkisboringonthewificprapidqualifioappis-uberleetis-slickgetmyipwpdevcloudtypeformdyndns-at-workgentlentapismynascloudw-corp-staticblitzfrom-ingeekgalaxyservebeerfrom-mdonrenderspace-to-rentaivencloudappspacehostedwafaicloudcodespotblogspotatlassian-3p-us-gov-modfrom-ndfrom-msis-a-techieis-a-studentcustomer-ociis-a-photographerdurumisfrom-ksmassivegriddyndns-wikiis-an-entertaineris-a-hard-workermysecuritycameraprairielearn-user-contentfrom-mnrackmazedyndns-blogis-a-bulls-fanwritesthisblogfreemyipsimple-urlfrom-sdninjaneer-sitesreservdauthgear-stagingest-mon-blogueuris-into-gamesrice-labsxtooldevicesakurawebis-an-anarchistoraclecloudappsdyndns-worksells-for-urhcloudfrom-dcfastvps-serverwpmucdnis-a-geekscrysecfrom-txis-into-cartoonsmodelscapetrycloudflarelocaltonetstreak-linkbalena-devicesfrom-njforgeblocksfreebox-oswebadorsitefrom-ncdoesntexisthobby-sitestreaklinkshomesecuritymacshipstaticownprovidertuleap-partnersdattorelaywphostedmailservequakeis-a-socialistservehalflifepivohostingdynuhostingquipelementsw-staticblitzdyndns-webfrom-deproject-studyis-not-certifiedhercules-devis-a-financialadvisoramazonlightsailservepicsis-a-greenloseyouripfrom-ilwithyoutubemwcloudnonprodwiredbladehostingdnsdojofrom-tnpixolinomyqnapcloudncloudstorageis-an-artisthostedpiis-a-landscaperauiusercontentoaiusercontenton-forgeis-a-conservativedreamhostersnet-freaksapps-1and1is-goneencoreapiwordsmithmcpcontentfastly-edgefrom-nesalesforcefrom-scdeployagentoraclegovcloudappsfrom-alis-a-lawyercechirevultrobjectsstufftoreadisa-geekddnsgeeklovableprojecttry-snowplowfrom-moblogsyteis-a-bookkeepernogmyforumravendbmyboxdeelementoredsaacficogoorinforgcomgobnatneteduidstoreorgcomnetintedudevnomepublorgcomneteduathgovtestscalculatorspaynowinfoquizzesresearchedcloudnsfunnelsassessmentsjscaleforcetmacltdorgmilcompronetgovbizpresseklogesrsccloudcustomfltusrcloude4corealmgovmunicontentproxy9metacentrumdyndyndyndnsdynpagespages-researchitionoccustomercomymyspreadshopipv64diskussionsbereich4limacomrubgov2ixfirewall-gatewayddnssspdnsbarsykeymachinesquare7myhome-serverspeedpartnercommunity-proschuldockxenonconnectgünstigliefernbwcloud-os-instancedyndnssecmy-routerxn--gnstigliefern-wobin-butterl-o-g-i-nisteingeekin-dslin-berlinin-brbfuettertdasnetzleitungsenin-vpnlcube-serverdyn-ip24logoipdyn-berlinruhr-uni-bochum12hpgoipsrvdnsfruskygit-repossvn-reposinternet-dnsgünstigbestellenhome-webserverxn--gnstigbestellen-zvbbplacedheimdnscosidnswebspaceconfiglima-citydyndns1istmeinvirtualuserschulplattformmy-gatewayddnsseclebtimnetztest-iservmein-iservvirtual-userhome64iservschuletaifun-dnstraeumtgeradeschulserverdynamisches-dns123webseitednshomehs-heilbronndnsupdaterbssgraphicdwadpdwdaepeweaawapaafpfwfabwbpbacwcpcciwebuserapiobjectssites*teamst3r2lpuncldabymebravepanelngrokiservstglclcrmerpflypagesbarsyvivenushoplocalcertlocalplayerbearbloggatewaydeno-stagingis-not-ais-a-goodbotdashvercelmocha-sandboxplatter-appreplitgithubpreviewworkersinbrowserevervaultis-ahrsndenoxmitmodxmyaddrstorageapipayloadgrebedocruncontainersreliantlabsstgstagelclstageloginlineis-a-fullstackcodepenreliantpreviewngrok-freeis-coolpagelemonstoragewebharemediatechlibp2pdiscoursecomyspreadshopstoreregbiz123hjemmesidefirmcoorgcomnetedugovsldorgmilcomwebgobartnetedugovtmorgpolcomsocartnetedugovassoagrondiscoodontk12medcuegyecpaabgengorgmilgalsaltulcomadmesmgobpubdocmonfindgnriouioproartlatvetnetfotedulojgovntrturibrbarxxxofficialbasechefprofmktgpsictechinfoarqtcontdentrrpppsiqgit-pagesritmedfieorgcomlibprieduaipgovriikmeactvsportorgmilcomscieunnetedugovnameinfopintouchtawktotawkmyspreadshoporgcomnomgobedu123miwebcomputeorgcomnetedugovbiznameinfocognito-idptransfer-webappeusc-de-east-1onjelasticnxaspdnsbarsydirectwpdeuxfleurstransurldogadoprvwcloudnsamazonwebservicesdnshomeuserpartycokoobinmkmspaceviewfidymyspreadshopalandkapsiikixn--hkkinen-5wacloudplatformhäkkinen123kotisivuidacorgmilcompronetedugovbiznameinforadioorgcomneteduusercocomexperts-comptablestmmyspreadshopgretaprdcomnomynhccifbxoshuissier-justicenotairesaeroportfreeboxoson-webavocatassoportgouvkdnschirurgiens-dentistes-en-franceavouesfbx-os123sitewebveterinairechirurgiens-dentistespharmacienchambagrimedecinfreebox-osdediboxgoupilexportmszicpyicpvicppleysheezypagesedugovcnpyorgcomcybllcpvtnetedugovtnxonlineschoolddnsdaemond6atcopanelorgnetplybotdashstackitkaasorgmilcomnetedugovbizmodltdorgcomedugovcoorgcomneteduappwriteacorgcomnetedugovcloudtranslateusercontentorgcomnetedumobiassoorgcomnetedugovbarsysimplesiteindorgmilcomgobneteduorgcomwebnetedugovguaminfonxhra教育敎育網絡网絡组織組織网络網络组织組织公司政府個人个人箇人ltdorgcomincneteduidvgovxn--uc0ay4axn--55qx5dxn--mk0axixn--io0a7ixn--uc0atvxn--zf0avxxn--lcvr32dxn--od0algxn--wcvs22dxn--gmqw5axn--od0aq3bxn--mxtq1mxn--ciqpnxn--tn0agxn--gmq050iorgmilcomgobnetedufngocdnappvoatixportiservwp2tempurlfreesitewpmudevmyfastgadgetcloudaccessjeleambahalfboltfastvpsemergenteasypanelopencraftizcombrendlynamefromrtpersoadultmedorgpolrelcomproartnetedufirminfoassoshopcoopgouvtmcomediahotelforumvideosportorgsexagrargameslakaseroticaerotikatozsdereklamcasino2000filmsuliinfoboltshopprivnewsszexcityutazasjogaszkonyveloingatlaneacaicogoormyᬩᬮᬶmilwebschnetkopbizzonedesaponpesxn--9tfkymyspreadshopgovmytabittabitorderravpageaccok12idforgnetgovmuniltdplcaccotttvorgcomnetmeca6g5gpgamubacaicniocoukuptverdruscsdelhiindorgmilcomwebnicfingenpronetintedugovresbizbiharbarsyinternetbusinessschooltravelsupabasealumnigujaratfirminfoaeropostbankcoopindevscloudnsno-ipbarsybarrell-of-knowledgebarrel-of-knowledgensupdategroks-thisdnsupdatefor-ourknowsitalldvrcammittwalddynamic-dnsv-infowebhopselfipdyndnshere-for-moreilovecollegemayfirstforumzcloudnsmittwaldservertypo3servergroks-theeusekd1cdndyndnsidrawsainaueuapjpusstagemocksysdevicesclientcustreservdcustdevdisrecprodtestingcowzbeebyteutwenteboxfusebravepstmndedynngrokorgmilcomnomnetedugovqcxqzzbarsythingdustmailerpagemo-siemensrb-hostingfh-muenstergitbookbluebitecloudbeesusercontentnodeartterramindkiloappsforgerockdarklangresinstagingapigeebubbleb-datascryptedhypernodedappnodepantheonsitegitlabgithubkeeneticvirtualservercleverappshostyhostingon-rioedugitticketstelebitwixstudioon-k3sicp0icp12038jeleqotolairbubbleappsmyaddrstolosmyrdbxwebflowdrive-platformbeagleboardhasura-applolipopdefinimavaporcloudmusicianwebflowtestazurecontainerresindevicereadthedocsloginlineeditorxmoonscalesandcatsbasicserversubscribepagewebthingsbrowsersafetymarkbeebyteappbitbucketidaccovistablogorgschnetgovxn--mgba3a4f16axn--mgba3a4fraarvanedgeايرانایرانjclaspeziapdudcefegelemeperetevebacanatavaparasabgagfgogrgpgalclblimfmrmcbmbvbfclcmcvcrcpcchlimifibicivipirisimncnbnanenrnpntnnolomobocoaogorosopotoptvtatctbtmtltotpusulunutpspapaqsvpvvvtvavvrtrsrprgrfrcrbrarorkrvstsssbscsmsispzczbzbozen-suedtirolmyspreadshopxn--bulsan-sdtirol-nsbxn--valledaoste-ebbtrentinoaltoadigetrentin-sued-tirolxn--forlcesena-c8axn--forl-cesena-fcbxn--bozen-sdtirol-2obtriestetrentinsuedtiroltrentino-s-tirollecceudineaostesienaparmaluccapaviagenoapaduaaostamonzaabruzzoternirietiturinmilanbozenlaziofermoleccocuneonuoropratola-speziavdataaligfvgpugmolcalcamlomumbsicpmnvenvaoedugovabrsarmaremrbastoslazibxosfirenzetrentinosüdtirolval-d-aostavalle-aostamessinacremonaravennatoscanatrentin-suedtirolbolognacalabriaurbinopesarofriuli-v-giuliaogliastraxn--valle-aoste-ebblaquilaandriatranibarlettasyncloudxn--valle-d-aoste-ehbaostavalleyvalled-aostatrentino-alto-adigevallee-d-aostexn--balsan-sdtirol-nsbpistoiasicilialucaniacataniaiserniaperugiabresciaveneziagorizialiguriaimperiabulsan-suedtirolbalsan-suedtirolbarlettatraniandriaxn--trentino-sdtirol-szbforlì-cesenatuscanyvallée-d-aostemantovavallée-aostecasertapiemontevalleaostaval-daostafriulivgiuliatrevisoforli-cesenavalléedaosteferrarapescaravald-aostatrentino-altoadigefriuli-vegiuliavallee-aostecarboniaiglesiastarantomediocampidanovalleedaostetrentinosud-tirolcampobassotrentinsüd-tiroltrentinosüd-tirolmonzabrianzatrentino-südtirolxn--trentino-sd-tirol-c3bpotenzacosenzavicenzaemiliaromagnavenicefrosinonemarchepordenonetrentinosued-tirolvaresemolisevalléeaostefriuli-veneziagiuliabasilicatalatinaanconasavonaveronamodenabiellabolzano-altoadigepugliafoggiaumbriatrentino-stirolgenovapadovamateranovararagusapiacenzatrentinostirolvalleeaostetempio-olbiasudsardegnatrentinsudtirolmassa-carrarafriuliveneziagiuliatrentinosuedtirolandria-barletta-tranitrapanixn--cesenaforl-i8amaceratacaltanissettaascoli-picenobrindisicarraramassacagliaririmininapolivibo-valentiachietibulsan-sudtirolbalsan-sudtiroltrentino-a-adigebulsanbalsaniglesiascarboniamilanotorinoteramodell-ogliastraarezzotrentinoalto-adigerovigotrentovenetoiglesias-carboniatrentino-sud-tirolaltoadigereggio-emiliareggio-calabriasardegnatranibarlettaandriapiedmontxn--sdtirol-n2amedio-campidanotrentino-süd-tirolfriuli-vgiuliafriuli-ve-giuliaromeennaromapisa32-b16-b64-blodiastibarineencomonaplesforlicesenailiadboxosalessandriasicilytrani-barletta-andriaxn--trentin-sdtirol-7vbpesarourbinotrentinsued-tirolcesena-forliforlìcesenaemilia-romagnamonzaebrianzaxn--trentinsdtirol-nsbtrentinos-tiroltrentinsüdtirolvalledaostaolbia-tempiocampidanomediovibovalentiasassarivalle-daostalombardysud-sardegnafriulivegiuliareggioemiliamonzaedellabrianzaalto-adigevercellitrentin-sudtiroltraniandriabarlettatrentino-sudtirolascolipicenobozen-südtirolfriulive-giuliaflorencexn--cesena-forl-mcbcarbonia-iglesiasaosta-valleycarrara-massadellogliastratrentinoa-adigexn--valleaoste-e7apesaro-urbinoxn--trentinosdtirol-7vbxn--trentin-sd-tirol-rzbxn--trentinsd-tirol-6vbtrani-andria-barlettatrentin-süd-tirolxn--trentinosd-tirol-rzbgrossetomonza-e-della-brianzasüdtirolreggiocalabriatrentinoaadigetrentin-südtirolverbano-cusio-ossolafriuliv-giuliaverbaniacampaniatrentino-aadigefriulivenezia-giuliasardiniaandriabarlettatranibarletta-trani-andriacatanzarooristanourbino-pesarocesena-forlìvalle-d-aostacampidano-medio123homepagesiracusatempioolbiasuedtirollombardiaavellinocesenaforlìtrentinofriuli-venezia-giuliabozen-sudtirolandria-trani-barlettabulsan-südtirolbalsan-südtirolmonza-brianzabolzanotrentino-sued-tirolbellunosalernolivornocrotonesondriodnshometrentinsud-tirolmassacarraratrentin-sud-tiroltrentino-suedtirolviterbobergamocesenaforliolbiatempiopalermobeneventoagrigentoofcoorgnetfmaitvphdengorgmilcomschnetedugovperagrikanieasukehandachitatokaiaisaikonanoharuamaobuhigashiuraowariasahiinuyamatobishimaiwakurashitarainazawatoyonegamagorimihamatoyotataharakariyayatomioguchikomakimiyoshinishiotokonamekiyosuchiryutoyohashiokazakiisshikikasugaikotakiratoeianjotogofusosetohazutsushimashinshirotakahamanisshinshikatsuhekinantoyokawaichinomiyatoyoakeodateogataakitaikawakyowahonjoogayurihonjonoshirokamiokakatagamimitanegojomeyokotekosakadaisenkazunonikahohonjyomoriyoshimisatohappoukamikoanihachirogatahigashinarusesembokufujisatokitaakitaitayanagiowanitakkomutsutsurutahirosakigonoheoirasetowadamisawanohejiaomorishingohiranairokunohehashikamitsugarushichinohehachinohenakadomarisannohekuroishisakaeisumiasahiotakiinzaiabikomatsudoyachiyomutsuzawakujukuriomigawakashiwatoganemihamanaritasakuranagaramobarahanamigawachoshishiroichoseikozakishisuikatorimidorichonankyonanfuttsuonjukufunabashinagareyamanodasosatakochuotohnoshourayasukimitsuyokaichibayotsukaidosodegauratateyamakamagayayokoshibahikariyachimatakatsuuratomisatokisarazukamogawaichikawanarashinoichinomiyashimofusaminamibososhirakoichiharaoamishirasatoikatahonaiainansaijoseiyoiyoozuuwajimaniihamanamikatamasakiuchikokihokutobetoonshikokuchuomatsuyamaimabarikamijimakumakogenyawatahamamatsunosabaeikedaobamasakaifukuiohionotsurugamihamawakasaminamiechizeneiheijikatsuyamatakahamaechizensoedaukihaomutaokawanishiogoribuzenonojosueumiokiotochikugosasagurisaigawamizumakishinyoshitomikurumekurateyamadakasuganakamamiyamanogatatakatahakataiizukakawaratagawakasuyaashiyainatsukimunakataminamitsuikishonaikurogifukuchikeisenhigashimiyakoshinguyukuhashiokagakiyamekogaongausuikahotohochuotoyotsumiyawakadazaifuhisayamatachiaraiyanagawanakagawahirokawachikujochikushinochikuhochikuzennamieotamaokumashowateneiiwakikoorinangoononishigoshimogoomotegomishimafukushimaasakawakagamiishishirakawaiitatefutabahiratayugawahanawakitakatakawamatakunimiyabukibandaihigashihironoyamatomiharuyamatsuriaizubangedatesomaaizuwakamatsuyanaizuaizumisatonishiaizuizumizakikitashiobarataishinkaneyamakoriyamainawashirotanagurafurudonosamegawasukagawaishikawatamakawaikedaogakitaruiginanenahashimahichisonakatsugawaibigawashirakawamizunamiminokamomitakekawauesekigaharatomikasakahogikitagatayamagatatajimianpachimotosuyaotsukakamigaharahidakanisekitokigujominogodoyorogifukasamatsutakayamawanouchihigashishirakawakasaharashimonitatsumagoichiyodakannakanrashowameiwakiryuotaoratomiokafujiokaitakuranaganoharahigashiagatsumatakasakishibukawaminakamikatashinatsukiyonokawabanumataannakaoizumimidorishintoisesakiuenoyoshiokakusatsutakayamanakanojonanmokutamamuratatebayashimaebashiotakekaitadaiwahongofuchukuietajimashobaramiharahatsukaichihigashihiroshimamiyoshikumanokurenakasakaseraseranishiasaminamifukuyamashinichionomichiosakikamijimajinsekikogentakeharaotobenanaeikedatohmaozoraobiraabirakyowaeniwataikibibaisharirebunerimohiroooketootarupippunishiokoppechitosefurubirahakodateshiranukakitahiroshimakushiroobihironanporoiwamizawaniikappukunneppufukushimanakasatsunaitoyourakuromatsunaiakabirakamisunagawashibechaurakawakamifuranonakatombetsuasahikawashimokawakayabeokoppebiratoriabashirisaromaatsumanumatahidakabifukamukawamikasahorokanaitoyotomisarufutsuhigashikawaishikarikitamiyoichiesashiiwanaitomariminamifuranoakkeshifuranotoyakoyakumootoineppushikaoishiraoinemuronayorohaboroashorobihororishirifujiutashinaihokutotakasuebetsuurausuassabukikonaishimamakinaiedatetoyabieinikiesanuryuoumuteshikagarikubetsuashibetsukimobetsuaibetsutobetsusobetsuembetsushimizuchippubetsurishirihokuryuhoronobeshintokutsubetsushibetsuhonbetsumombetsutsukigatakuriyamakoshimizushiriuchikutchanmurorannoboribetsukamishihorowassamushinshinotsukembuchiwakkanaikamoenaikiyosatotakinoueshikabesunagawafukagawanakagawatakikawakamikawahigashikagurahamatonbetsumatsumaemoseushirankoshishakotanimakanemashikeotofuketomakomaisandatambaitamiawajikasaiasagoshisoonoakoyashirotoyookaminamiawajiinagawafukusakitakasagokamigorikasugaharimayokawaashiyahimejiakashitaishiaogakisannantakinosumototakarazukanishinomiyashingugoshikinishiwakiyokatakaaioimikisayoyabukawanishiamagasakisasayamashinonsenkakogawaichikawakamikawatatsunotsukubaiwamaogawaasahisakaitokaioaraiitakobandodaigosuifuinaamikasumigaurakashimaomitamayachiyoshimodatetomobetoridehitachinakainashikisakuragawakasamayawaramoriyahitachiomiyanamegatayamagatahitachikamisuushikutakahagiibarakitonekoganakasowayukimihojosomitoryugasakishimotsumafujishirotsuchiurachikuseihitachiotashirosatotamatsukuriuchiharashikahakuinanaotsubatawajimakahokukawakitatsurugikaganominotosuzuuchinadakomatsuanamizunakanotohakusannonoichikanazawaiwateshiwafudaikawaimoriokaofunatohanamakikuzumakikitakamininohekunoheyamadayahabasumitaichinosekitanohatahiraizumirikuzentakatajobojiotsuchihironomiyakoiwaizumikarumaiichinohenodakujitonooshushizukuishifujisawamizusawakamaishikanegasakimannoutazukotohiraayagawazentsujihigashikagawauchinomikanonjisanukimarugamemitoyotakamatsutadotsunaoshimatonoshoakuneamamiizumihiokiyusuikinkoisasookouyamanakatanekagoshimakanoyaisenkawanabeminamitanemakurazakitarumizunishinoomotematsumotosatsumasendaioimatsudaayaseebinamiurazushinakaiodawaraiseharasagamiharahakoneaikawakaiseiatsugitsukuihadanoyamatoyamakitazamaoisochigasakininomiyayokosukakamakuraminamiashigarafujisawasamukawakiyokawahiratsukayugawaraokawaumajikochitsunootoyoakiinonishitosayasudahidakamiharasakawaniyodogawahigashitsunokagamigeiseisusakiotsukinaharisukumomurototosakamiochitoyotosashimizumotoyamanankokunakamurakitagawayusuharaogunichoyoukiasoutoozugyokutoamakusamifunetakamoriyamagaminamataminamiogunikikuchisumotoyamatonagasumashikiaraokumamotokamiamakusanishiharayatsushiroayabeseikasakyoideineujinakagyokameokakyotangokyotanabekyotambaminamiyamashiroyamashinatanabeyawatawazukaminaminantanmiyazuhigashiyamafukuchiyamakitamukokamojoyokizumaizuruujitawaraoyamazakinagaokakyokumiyamakawagoeinabeshimameiwaasahitaikiudonoisetsukisosakikuwanamihamamiyamasuzukatamakimisuginabarikumanokomonominamiisewataraitobakiwatakikihotadomatsusakayokkaichikameyamaureshinoishinomakishichikashukuohirataiwaosakizaohigashimatsushimashikamaiwanumashibataogawaraonagawakawasakiseminemarumoriminamisanrikukakudamuratawakuyatomiyanatoriwataritagajomisatotomekamirifushiroishimatsushimayamamotoshiogamafurukawahyugaebinotsunosaitoayakushimanobeokakitauramiyazakitakazakigokaseshiibamimatashintomikunitomikitakatakobayashikawaminamitakaharukijotakanabemiyakonojonishimeranichinankitagawakadogawamorotsukakisofukushimaminamimakisakaeobuseikedaogawamiasaokayaasahiotakiotarichinoinaomichikumakomaganechikuhokukaruizawayasuokaooshikaikusakaminamiaikitogakushimatsukawakawakamitateshinatakamorikitaaikishiojirimiyadahakubaiizunaiijimaiiyamamiyotasuzakayasakatoguraookuwanagawaminowahirayayamagataminamiminowafujimiomachisakakitakaginaganonakanosakuhokomoronagisoshinanomachiwadauedaiidaharasuwatomiachiaokianankisosakunozawaonsenagematsutakayamashimosuwamatsumotoyamanouchinakagawamochizukiazuminotatsunoobamaomuraseihiunzenosetofutsuikichijiwanagasakiisahayahasamisaikaikawatanasasebohiradokuchinotsugototogitsutsushimashimabarashinkamigotomatsuurayamazoekashibaikomakawaitenrioyodosangokoryoudaojiikarugayamatokoriyamatenkawakatsuragikurotakikawakamimiyakemitsuetakatorikamikitayamayamatotakadahegurishinjokanmakisakuraitawaramotogoseoudanarasoniandokawanishishimoichihigashiyoshinokashiharashimokitayamanosegawayoshinomintsivorytopazsakuragehirnsumomoaseinetopalmail-boxmokurenyoitamuikaojiyagosensanjoaganomyokoseiroagaomishibataniigatanagaokamurakamiuonumayuzawakariwatagamitainaitsunanminamiuonumatochioyahikojoetsuseiroukamosadoizumozakitokamachiitoigawasekikawakashiwazakitsubamemitsukekokonoesaikiusukibeppuusahimeshimakunisakihasamataketatsukumihitaoitahijikusuyufukujukamitsuebungoonobungotakadaibaraniimibizentsuyamaokayamakasaokahayashimayakagemaniwaakaiwamisakishinjotamanotakahashikibichuowakesojanagishookumenannishiawakurakurashikiasakuchisetouchikagaminosatoshotomigusukunakagusukuyaeseizenaurumaiheyaaguniogiminanjokinminamidaitokitanakagusukuyonaguniokinawaishigakikunigamiurasoekadenataramahiraraginozataketomishimojizamamitonakiitomanhigashimotobuyonabarugushikamionnanahanagohaebarukumejimakitadaitonakijinnishiharayomitanginowantokashikiishikawaikedasuitaminohizuminishisakaikananabenodaitoosakasayamayaokishiwadatadaokakaizukatondabayashichihayaakasakakumatorikadomasayamahigashiosakashijonawatehirakatataishimisakitajirihannansennankatanotoyonominatosettsuhigashiyodogawaibarakinosekitachuohigashisumiyoshifujiiderakashiwaraizumiotsutoyonakamatsubaramoriguchiizumisanoshimamototakatsukineyagawahabikinotakaishikawachinaganoyoshinogarikamiminearitaouchiimarihizenogikashimaariakekiyamafukudomikitagatakitahataomachigenkaikanzakinishiaritakyuragisagataratosutakushiroishikaratsuhamatamakouhokukawagoeyoshidasatteogoseirumaasakaurawaogawaniizaomiyayoriiotakishikihonjooganohannohanyuinasaitamaokegawaarakawayoshikawayokozehasudasayamahidakafukayachichibuiwatsukiryokamiyoshimikamiizumifujimiwarabiranzanmiyoshiminanoyashiosakadosugitomisatohigashichichibutodasokakukiyonokazoshiraokakasukabekounosukawajimatsurugashimamiyashirokitamotohatoyamamoroyamahatogayakumagayakawaguchinagatorokamisatomatsubushinamegawatokigawakamikawafujiminohigashimatsuyamakoshigayatokorozawas3isk01isk02ryuohkoseikonanaishorittotakashimamaibarahikonetorahimenishiazaikokagamokotoyasuotsukusatsunagahamamoriyamatoyosatotakatsukinotogawaomihachimanhigashiomiakagiunnanizumogotsuamayatsukakakinokimatsuehamadamasudahikawahikimiokuizumoyasugiyakumomisatotamayuohdahigashiizumookinoshimanishinoshimatsuwanoshimaneshimadafujiedayoshidashimodagotembaiwataatamikosaiyaizuitoizumishimahaibaramakinoharaomaezakikawanehonkannamisusonohigashiizufukuroinumazukawazufujiaraishizuokahamamatsushimizuizunokunimatsuzakimorimachiminamiizunishiizukikugawakakegawafujikawafujinomiyaujiietsugaoyamayaitaohiranikkoashikagakuroisokanumasakurashioyakarasuyamamotegiichikaikaminokawatochigihagamokanogisanobatonasumibunasushiobaranishikatautsunomiyaiwafunemashikoshimotsukeohtawaratakanezawaitanokomatsushimatokushimaichibaminamiaizumiwajikikainanmiyoshinarutomimamugiananmatsushigesanagochishishikuinakagawamachidachiyodakomaefussainagitaitochofufuchuomeotahigashiyamatotoshimaokutamaaogashimakodairaedogawaarakawahachiojishinagawatachikawashibuyasuginamihinodekiyosesumidaoshimanerimamitakahamuraadachinakanomizuhobunkyomegurominatokoganeihigashikurumekokubunjihigashimurayamamusashimurayamatamakitahinochuokotokatsushikakouzushimaogasawaraakishimakunitachishinjukusetagayamusashinohachijoitabashiakirunohinoharachizunanbukotouramisasawakasayonagokogehinoyazutottorinichinansakaiminatokawaharaoyabetairainamiasahinantoimizufuchutakaokakurobeyamadajohanatoyamatonaminyuzenfunahashinakaniikawanamerikawaunazukitogahimiuozufukumitsutateyamakamiichiiwadearidayuasainamitaijikatsuragiaridagawatanabemihamahidakakainankiminomisatoshingushirahamakamitondayurakozakoyagobokitayamawakayamakudoyamahashimotokushimotokozagawahirogawakinokawanachikatsuurarsuseroeoishidasagaeoguniasahinagaitendonanyoobanazawanishikawasakataohkuratozawamikawamamurogawayamagatafunagatatakahatashonaishinjokahokuiideyuzakawanishitsuruokakaminoyamayamanobeshiratakamurayamanakayamakaneyamahigashineyonezawasakegawamitouubeyuuabushimonosekitabuseoshimatoyotaiwakunihikarishunannagatohagihofukudamatsutokuyamashowadoshitsurunanbukoshukaiminami-alpsnirasakikosugeotsukioshinohokutominobuyamanashifuefukichuokofuichikawamisatoyamanakakonakamichitabayamanishikatsuranarusawafujikawahayakawafujiyoshidafujikawaguchikouenohara長野京都岐阜大阪三重群馬千葉滋賀佐賀奈良adednelgaccogogror秋田愛知高知埼玉沖縄栃木熊本岩手青森山梨新潟島根鳥取長崎香川宮城石川大分宮崎茨城山口兵庫山形徳島広島福島福岡岡山富山静岡愛媛福井東京xn--4it168dhatenadiaryxn--vgu402ckawaiishophatenablogcocottenamaste北海道penneehimeiwateversestabachibashigagonnagunmapermahaccaakitaosakauh-ohblushkochiaichifukuikuroncapooitigohyogotokyokyotopunyuthickcheap0t00g00j0mie2-ddaapyawjg0amfemsubxiiboomoobutchueekpgwrgrherskrboyrdyupperunderflierchipsmydnsheavyangryhippygirlyrulez神奈川鹿児島和歌山bambinaxn--nit225kokayamasaitamaxn--k7yn95exn--1lqs03nsapporoparasitelolipopmcxn--efvn9sniigatafukuokatokushimafukushimahiroshimakagoshimafakefurokinawaxn--8pvr4ucoolblogxn--0trq7p7nnkawasakinagasakimiyazakichilloutxn--8ltr62kxn--klty5xpeeweezombiecutegirlxn--rny31hxn--uuwu58axn--ntso0iqx3axn--djrs72d6uytoyamanikitanyantakagawamimozanagoyaboyfriendxn--2m4a15egreaterchowderegoismyamagatafashionstorexn--elqq16hxn--pssu33lsendaimiyagixn--rht27zpecoriaomorisaloonwatsonvivianxn--djty4knobushipigboatnaganopinokoxn--f6qx53asadistvelvetsecretxn--5js045dchicappayamanashiibarakidigickgirlfriendxn--1lqs71dmongolianxn--c3s14mxn--qqqt11mtochigixn--5rtq34kparallelo0o0mondkobesagabonadecaoitanarafoolkilldecimainhiholomosblokilociaoundopupugifutankcrapflopnooroopsmodsholyjeezstripperpepperbittershizuokaxn--rht3dkitakyushureadymadeicurusversusmatrixxn--rht61ehungryfloppygloomycrankyhandcraftedlittlestarxn--klt787dxn--kltx9awhitesnowsunnydaytottorilovepoptheshopbuyshopxn--5rtp49cxn--d5qv7z876cwebaccelxn--kbrq7oxn--4pvxsxn--1ctwolovesickkumamotocatfoodxn--tor131oyokohamawakayamatonkotsuxn--ehqz56nxn--uist22hxn--6btw5axn--kltp7dyamaguchifrenchkisspussycatxn--4it797kxn--uisz3gbabybluexn--zbx025dnetgamersxn--7t0a264ckanagawaxn--6orx2rishikawaxn--ntsq17ghalfmoonschoolbusjellybeanxn--mkru45iusercontentlolitapunkxn--32vp30hsakurastoragehokkaidoshimanecandypopbabymilksupersaleweblikeraindropbackdropwebsozaikikirarahateblodaynightmeneacsccogoormobiinfoaefjusfsxxorgmilcomnetedugovorgcomnetedugovbizinfotmprdorgmilcomnomedugovassnotairespresseassocoopgouvveterinairemedecinpharmaciensorgnetedugovtraorgcomedurepgovipdiskmeneperekgacscaiiocogoitoresmshsseoulbusanulsandaeguc01milvkimmvchungnamjeonnamjeonbukeliv-dnsgyeonggijejueliv-cdnincheondaejeongangwongyeongbukgwangjuchungbukgyeongnameliv-apicoeduindorgcomembnetedugovorgmilcomnetedugovjcloudorgcomnetintedugovperbnrinfocooyorgcomnetedugovethipfscanvamypepethw3sstorachafaablekeeneticjoinmcinbrowserdwebcyonnftstoragemyfritzaemewphlxspheronachotelltdorgcomwebsocschngonetintedugrpgovassnomgacsccoorgnetedugovbizinfo123websiteidorgmilcomasnnetedugovconfidmedorgcomplcschnetedugovaccoorgnetgovpresstmassoirseproxaccosoundcasthoptocraftvp4c66orgnetedugovitsxwxmcdirmyboxbarsyedgestacksynologylogintoopencloudnohostwebhopdiskstationi234tcp4hoocgroknoipprivmydsddnsdnsforlohmustransipdscloudfilegear-sgbrasiliafilegearframerbarsybarsyonlinecoprdorgmilcomnomedugovinforgcomnetedugovnameacprorgcomartnetedugovpresseinfoassoinstgouvorgnycedugovbarsydscloudjuorgcomnetedugovminisiteaccoororgcomnetgovorgmilcompronetintedugovbizmuseumnameinfoaerocoopaccoorgcomnetintedugovbizcooporgcomgobneteduorgmilcomnetedugovbiznameaccoorgmilneteduadvgovcoorgcomnetaltgovforgotherhiskeeneticispmanagernomassoprod5476132eastasiacentraluswesteuropewestus2eastus2pnortheurope-01newzealandnorth-01southindia-01southcentralus2-01norwaywest-01eastus2-01westus2-01australiaeast-01italynorth-01israelnorthwest-01swedencentral-01westeurope-01centraluseuap-01taiwannorthwest-01uaecentral-01northcentralusstage-01israelcentral-01mexicocentral-01canadacentral-01austriaeast-01germanywestcentral-01francecentral-01ukwest-01denmarkeast-01polandcentral-01eastus-01westus-01swedensouth-01eastus3-01westus3-01brazilsouth-01centralus-01francesouth-01australiacentral-01westindia-01uaenorth-01jioindiacentral-01canadaeast-01belgiumcentral-01spaincentral-01koreacentral-01chilecentral-01qatarcentral-01westcentralus-01eastus2euap-01norwayeast-01southafricanorth-01brazilsoutheast-01germanynorth-01switzerlandnorth-01switzerlandwest-01japanwest-01southafricawest-01japaneast-01eastasia-01indiasouthcentral-01taiwannorth-01centralindia-01uksouth-01southcentralus-01northcentralus-01eastasiastage-01indonesiacentral-01australiacentral2-01australiasoutheast-01malaysiawest-01koreasouth-01southeastasia-01southeastus5-01northeastus5-01jioindiawest-01rucdnwest1-usfra1-desandboxjls-sto1jls-sto3jls-sto2aglobalabglobalsslmapprodfreetlsmapvpslon-1lon-2ny-1fr-1sg-1ny-2paassnwebpaashostingjelasticnordeste-idcsocuserpagescwebfileblobservicebuscoreatlricnjsjelasticwebsitestoragesezagbinruhuukjptsmyspreadshopmynetnameakamaiorigin-stagingfrom-coipv64dynv6cdn77serveblogadobeaemcloudhicamsprytdnsupno-ipownipbg5de5ovhicpfirewall-gatewaysytesmypsxbarsyusgovcloudapimyamazemyradwebakamaihdsaveincloudfastlylbfrom-lasubsc-paysquare7in-the-bandblackbaudcdnhomelinuxoninfernoctfcloudservebbsdns-dynamiccloudfrontakamai-stagingipifonyham-radio-opsenseeringclickrisingcommunity-profrom-nylocalcertgrafana-devedgesuite-stagingcloudflareanycasteating-organicatlassian-devmydattofeste-iplocaltotorprojectknx-serveredgekeycloudflareglobalcloudyclustercasacamserveftpakamaized-stagingakamaiorigindns-cloudmyeffectboomlabotdashbuyshousestwmailhetemlazure-mobilein-dslthruhereredirectmedynuddnsbouncemesupabaseluyanicloudappakamaicloudfunctionsdebiannhlfanpgafanstatic-accessin-vpnmysynologymafeloappudohomeftptrafficmanagersiteleafseidatmemsetcloudflarecloudaccesskeyword-onazure-apiis-a-chefdoes-itgets-itwebhopselfiphomeipkicks-assedgesuitewindowsserver-ontunnelmolemydissentscrapper-sitecloudflarecnuni5srcfggffiobbzabchrsndenodynuopikddnsvpndnsakadnselastxkinghostvps-hostfastlyhomeunixazureedgeshopselectdontexistmyfritzcloudjiffyalwaysdatasells-itsquaresbroke-itazurefddattolocalat-band-campmeinforumfamilydsentrypagesazurestaticappsdefinimabplaceddnsaliasdynaliasnow-dnsblogdnsroutingthecloudendofinternetdsmynasakamaiedgemymediapcadobeio-staticakamaiedge-stagingakamaihd-stagingddns-ipprivatizehealthinsurancelive-onkrellianschokokeksmassivegridmysecuritycamerarackmazeserveminecraftfrom-azis-a-geekakamaizedmoonscaleoffice-on-theusgovtrafficmanageradobeioruntimeedgekey-stagingreserve-onlinechannelsdvrdnsdojousgovcloudappcdn77-sslapps-1and1podzoneazurewebsitesdynathomescaleforceyandexcloudvusercontentisa-geekcdn-edgescoaemalcesappwriteazimuthtlonarvobuiltwithrocketnoticeablestorecomwebrecnetperotherfirminfoartslgdloncogoiltdorgmilcolcomplcschgenngonetedugovbiznamefirmmobiacincoorgmilcomnomwebgobnetintedubizinfocomyspreadshopdemongovtransurl123websitehosting-clusterkhplaycistrongsnesosvalervålerxn--vler-qoaossandeheroysandeherøybøboheroyherøyxn--hery-iraxn--b-5gavalerbøboxn--b-5gasandesandexn--hery-iraxn--vler-qoavålerhåreålaahavaofsfvfhlolnlalrlhmfmtmahcostntbuåstrmreigersundmyspreadshopgálsáeidsvolltingvollgildeskalflorøvadsøvardøvanylvenxn--bhccavuotna-k7astrandaxn--kvnangen-k0axn--sknland-fxaxn--mosjen-eyarakkestadhyllestadnannestadvevelstadvaapstenordre-landsondre-landsøndre-landtjieltexn--vrggt-xqadsør-aurdalsor-aurdalheradstordmoldefordeførdeseljefedjeryggehemnexn--krehamn-dxasognegranesøgnebrynetjomevallebykletokkegiskedovretjømehobølvoldasaudatolgasømnaviknadønnasomnadonnatranafrananesnaraumasmolatrænafrænalesjasmølaørstaorstahitrafloraaukraloppafrøyarissasnasahalsagalsaromsaraisaráisafroyasnåsagronghobolfjelltydalårdalardalaskimharamkraanghkekråanghkesorumbarumhurumbærumsørummodumsálátbálátfrognbjugnvåganvagangulenskienløtenlotenstrynvefsnxn--merker-kuaskaunsveiobømlobomloskjåkvardoflorovadsosalatbalatsálatklæbuklabuselbubarduulvikskjakklepprisørxn--nttery-byaeflåeidflahofmilgolholsellomskifetvikdepvgsfhsaskerrisorhamarasnesåsnesrørosrorosxn--slat-5namasoynaroyvaroyluroydyroyaskoyradoyandoyrodoymeloyradøyandøyrødøymeløyaskøylurøydyrøymåsøyværøynærøyhoylandethøylandetdivtasvuodnalørenskoglorenskognesoddtangenxn--tjme-hraxn--smla-hraxn--stjrdal-s1aunjargalillehammerunjárgaxn--hamary-fyadavvenjargaxn--bearalvhki-y4a123hjemmesidegjerdrumxn--brnnysund-m8acxn--tnsberg-q1axn--mlatvuopmi-s4axn--snsa-roaxn--skierv-utaxn--brum-voatysfjordkvafjordeidfjordkvæfjordsongdalenmjondalenmjøndalenxn--gls-elackragerogáŋgaviikagangaviikasørreisasorreisasør-varangersor-varangerxn--risr-iraskiervaxn--frna-woaxn--trna-woakvinesdalleksvikleirvikrøyrvikroyrviksvelvikvenneslaevje-og-hornnessandnessjøenmarnardalvindafjordsandefjordenebakksnillfjordullensvangxn--trany-yuabrønnøysundnamsskoganaustevollxn--stjrdalshalsen-sqbnord-aurdalnord-frontrøgstadtrogstadgrimstadflakstadgjerstadxn--sandy-yuaxn--leagaviika-52bnore-og-uvdalvegarsheixn--rlingen-mxaxn--ggaviika-8ya47hvegårsheikarlsoykvitsoymasfjordenhamaroyinderoyosteroydavvenjárgasauheradguovdageaidnuxn--vre-eiker-k8abronnoysiellakkrødsheradkrodsheradkvinnheradbrønnøyxn--mtta-vrjjat-k7afxn--lrenskog-54akvitsøyvárggátkarlsøyosterøyinderøyhamarøybronnoysundxn--aurskog-hland-jnbbahccavuotnabáhccavuotnagiehtavuoatnastor-elvdalmidtre-gauldalxn--gildeskl-g0akarasjokevenassixn--bievt-0qaxn--yer-znalebesbynessebyxn--hbmer-xqamalselvmålselvxn--unjrga-rtamøre-og-romsdalmore-og-romsdalhareidmelandørlandorlandstrandålgårdsolundalgardafjordåfjorddielddanuorrikautokeinoxn--stre-toten-zcbskodjeaejriestangeliernebamblestokkefauskesnåasesnaasekongsvingerlangevagberlevagxn--flor-jrahattfjelldalostre-totenøstre-totenvestfoldxn--mely-iraálaheadjualaheadjunordreisaxn--troms-zuaxn--lgrd-poacporsangerflatangerstavangerleikangerbremangersamnangergieldakarasjohkaxn--rdy-0nabfrostautsirasnoasatromsaxn--sr-aurdal-l8aflekkefjordjølsterjolsteraremarkhedmarknååmesjevuemienaamesjevuemiexn--vard-jrarollagmeråkermerakerorskogørskogxn--bdddj-mrabdákŋoluoktaxn--osyro-wuaaknoluoktatrysilskjervøymandaljondalbindalrindalmeldalsuldalorkdalsigdalalvdallærdalhurdalsirdalverdallerdallardaloppdalåseralaseralhadselkragerødivttasvuotnaoverhallasteinkjerxn--hnefoss-q1askedsmokorsettromsøxn--dyry-iravestre-totenmuseumxn--sandnessjen-ogbrahkkeravjufylkesbiblbájddarbajddarxn--laheadju-7yarennesøyxn--koluokta-7ya57hxn--hgebostad-g3aleirfjordstorfjordbalsfjordbåtsfjordbatsfjordmuosátbievátloabátkárášjohkanøtterøyxn--mjndalen-64anordkappláhppilahppialstahaugsiljanverranrøykenroykenhaldenlyngenbergenhortenhønefosshonefosstroandinbeiarnvarggatosoyroosøyrotromsoidrettmuosatbievatruovatloabatvoagattynsetnessetxn--indery-fyaskánitskanitraholtråholtxn--ystre-slidre-ujbandebusarpsborgbearduxn--karlsy-fyahordalandjorpelandjørpelanddeatnuringsakersør-odalsor-odalxn--slt-elabringerikeaudnedalnittedalnissedalhemsedalslattumsurnadalxn--blt-elabelverumstjørdalnaustdalhjartdalgjøvikfyresdalhasviknarviklarvikgjovikmalvikgamviklenvikporsgrunnstjordalengerdaldrobakdrøbakxn--msy-ula0hvestvagoyxn--vgan-qoaxn--ryken-vuaxn--lten-graxn--stfold-9xaxn--hpmir-xqaxn--lury-iramálatvuopmimalatvuopmitysværkirkenesbirkenesmoskenesbáidárxn--fjord-lraxn--rdal-poabahcavuotnabáhcavuotnaxn--frde-gralindåsbearalvahkixn--hobl-iraráhkkerávjuxn--loabt-0qavågåáltábodøsundlundraderådeetnetimeholeauregrueoddavagavegaranatanaarnasolasulaaltalekafusavangbergkvamåmliamlibokntinnroangranosenoslobodorøstroststatåmotamotivguprivøyeroyerliermossvossxn--nvuotna-hwalusterlunnermarkerhábmerhabmerhvalerfjalerxn--rholt-mratysvarbaidarfitjargaularhápmirhapmirmelhusfosnesøksnesoksnestysneshemnesevenesflesbergeidsbergtonsbergtønsberglindasxn--sndre-land-0cbnamsosxn--srum-graøystre-slidreoystre-slidrevestre-slidretrondheimbalestrandxn--langevg-jxaaustrheimxn--skjk-soavagsoyaveroysandoykarmoyfinnoytranoyvestbytranbysykkylvenxn--hyanger-q1aspjelkavikandasuoloxn--fl-ziaxn--drbak-wuastathellexn--sr-varanger-ggbtelemarkxn--bhcavuotna-s4axn--porsgu-sta26fčáhcesuolocahcesuoloakrehamnåkrehamnsandøykarmøyfinnøytranøyvågsøyaverøynamdalseidxn--lesund-huabadaddjaxn--vegrshei-c0axn--btsfjord-9zagildeskålporsanguxn--trgstad-r1anávuotnanavuotnahammerfestxn--sgne-graxn--brnny-wuacibestadharstadnarviikaevenáššivestnesgjemnessandnesagdenesrennesoyxn--avery-yuaxn--tysvr-vrabearalváhkikongsbergspydebergrandabergxn--andy-iradavvesiidaxn--krdsherad-m8aporsáŋgufredrikstadbjerkreimringeburennebuaurskog-holandnotteroyxn--vgsy-qoa0jxn--rmskog-byaskierváivelandbyglandfrolandaurlandforsandxn--bjddar-ptamidsundålesundalesundfetsundfarsundovre-eikerøvre-eikerakershusxn--moreke-juasørfoldøstfoldostfoldsorfoldhøyangerhoyangerlevangerorkangertanangerxn--vestvgy-ixa6olillesandulsteinxn--rennesy-v1agranvinskjervoyxn--klbu-woalavagisxn--h-2faxn--ryrvik-byakafjordkåfjordseljordfolkebiblxn--gjvik-wuajevnakerxn--kfjord-iuabudejjuxn--kranghke-b0axn--davvenjrga-y4axn--rland-uuaxn--ldingen-q1axn--mlselv-iuaxn--rady-iraxn--linds-prabrumunddalxn--ygarden-p1amo-i-ranaeidskogrømskogromskoghjelmelandxn--finny-yuaxn--sr-odal-q1axn--skjervy-v1aballangenkvanangenkvænangengratangenxn--hmmrfeasta-s4acvossevangensuohkanxn--rde-ulaxn--mli-tlaxn--ksnes-uuanordlandskanlandskånlandsortlandfuoiskuxn--rros-graxn--hcesuolo-7ya35bxn--eveni-0qa01gagaivuotnagáivuotnaxn--seral-lradrammenmodalenmosjoenjan-mayentorskensteigengloppenxn--snes-poamatta-varjjatxn--sr-fron-q1aomasvuotnajessheimbådåddjåxn--krager-gyaxn--kvfjord-nxaxn--asky-iraxn--snase-nraxn--bidr-5nacholtålenxn--vads-jraxn--jlster-byamosjøenxn--rst-0nastavernxn--ostery-fyaxn--oppegrd-ixaxn--sknit-yqaxn--risa-5naoppegårdskiptvetrendalenholtalenxn--mot-tlaxn--lhppi-xqaxn--holtlen-hxaxn--srreisa-q1akopervikxn--muost-0qaxn--bmlo-grahokksundkvalsundegersundxn--karmy-yuaullensakerxn--hylandet-54axn--kvitsy-fyaxn--bod-2nalangevågberlevågkristiansandxn--rsta-frahornindalstjørdalshalsenstjordalshalsensandnessjoenhámmárfeastaxn--lrdal-srasør-fronsor-fronnord-odalkristiansundmátta-várjjatvestvågøynesoddennotoddenbuskerudøygardenoygardensalangenlavangenralingenrælingenlodingenlødingenleaŋgaviikalaakesvuemieleangaviikauenorgexn--srfold-byaaskvollxn--rskog-uuaxn--nry-yla5gxn--vry-yla5ghammarfeastaxn--rhkkervju-01afxn--givuotna-8yakommunekrokstadelvanedre-eikerhagebostadhægebostadxn--berlevg-jxakviteseidxn--s-1faxn--l-1faxn--nmesjevuemie-tcbafuosskomoårekemoarekexn--lt-liacxn--jrpeland-54asvalbardoppegardholmestrandtvedestrandsogndalsokndalarendalsunndalfolldalxn--krjohka-hwab49jlyngdaletnedalnorddalsaltdalgausdalskedsmovaksdalgjesdalstordalxn--frya-hraaarbortedrangedalxn--smna-graaurskog-hølandxn--vg-yiabtjeldsundhaugesundlindesnesxn--mre-og-romsdal-qqbxn--dnna-gradyntmpheremerseineshacknetenterprisecloudmineaccomaorimāoriorgmilcriiwigennetschoolhealthkiwigovtgeekxn--mori-qsacloudnsparliamentcomedorgcompronetedugovmuseumwebsitekinservicebarsywebsitebuildereerobooktnasheimdnseero-stagetechcrscsslorigingohomecdbedeeeiemesecabgngilnlalplchfisiincnnoroptatitmtltruauhulumkdkukskjplvtrgrfrkrhrusesismycynzcznetinteduassoososcloudstgbetaaezaeuhkusjswzhatenadiarycdn77hoptozaptois-a-knightmyftpno-ipjpnddnssdpdnsspdnsbarsysweetpepperis-a-bruinsfanis-very-sweetservegameis-a-soxfanhomelinuxcdn77-secureservebbsmisconfusedwebredirectblogsitefreedesktopcouchpotatofriestoolforgeaccesscamis-lostreadmyblogsmall-webfedorapeopleserveftpis-a-celticsfaniptimemywirepotagertwmailin-dslsellsyourhomeread-booksfreeddnscable-modemis-savednflfanufcfanmlbfanstuff-4-saleendoftheinternetin-vpnmy-firewallhomeftpis-localis-a-chefboldlygoingnowherewebhopselfipkicks-assroxatunkcamdvrfedoraprojectgotdnsdvrdnsdyndnspubtlspimientahomeunixdontexistfedorainfracloudwmflabsfspagesbmoattachmentsteckidsfamilydsdnsaliasdynaliasnow-dnscloudnsdoomdnsduckdnsblogdnshomednsroutingthecloudendofinternetdsmynasip-dynamicpoivronhttpbinmyfirewallis-very-evilmysecuritycamerais-a-linux-userwmcloudis-a-geektuxfamilyis-a-candidatedoesntexistis-very-badhobby-sitegame-hostaltervistais-foundis-a-patsfandnsdojohepforgepodzonedynservcollegefanis-very-goodfrom-meis-very-niceisa-geeknerdpolacmedsldingorgcomnomgobabonetedugintabontopleskaemhlxmyboxrockyprvcydeuxfleurssolidresvibekitprodomgspdnscodebergheyflowstatichostlinkyhostmymagicblacktopsorgmilcomnomgobneteduorgcomeduiorgmilcomngonetedugovcloudns1337ngrokacorggogfamcomwebgobnetedugokgopgkpgovgosbizpasaugumicsopozpapuwmwsrprusiskwpspkppspkmpspokeoiawsawifoumsdnskokwpmuppuppsppiwwiwoowuzswkzoschrzpisdnwzmiuwwitdpssewsseumigugimoirmpinbwinbwiihupporzgwgriwupowwskrwioswuozstarostwokonsulattmpccopruszkowmyspreadshopostrodakartuzyopolegminamediaustkazgorajgoraolawailawalomzawloclradombytomjaworznotargilubinkoninzagantorunkutnokepnonakloczestsopotsanokturekplockslasksklepzarowlukowmedaidgdaorgmilrelcomnomatmgsmartneteduelkgovwawsossexbiztgorysejnytychypomorzeboleslawiechomesklepsdscloudunicloudzakopanelegnicarawa-mazbydgoszczswidnikkrasnikwloclawekbielawamragowograjeworealestatebeskidykaszubymalopolskaprzeworskswiebodzinlecznadfirmaszkolawarmiagdyniamiastakazimierz-dolnymalborkswidnicadlugolekaostrolekapodlasieelblagtravelsimplesitezachpomormielecszczecinnieruchomosciwalbrzychlezajsklublinbedzinpoznanwielunmielnooleckostarachowicedkontopowiatwroclawrybniksuwalkileborkslupskgdanskostrowwlkptarnobrzegtourismwegrowkrakowglogowyou2pilanysamailwrocinfoagroautobeepshoppriviqhslapypiszlodzcfolksecommerce-shopmazurypulawyskoczowrzeszowpomorskiezgierzkaliszolkuszlowiczostrowiecsosnowiecmazowszewodzislawbialowiezazgorzeleckatowicepabianicejelenia-gorawolominkarpaczsieradznowarudaczeladzkonskowolaskierniewiceswinoujscieturystykabieszczadycieszynketrzynolsztynbialystokbabia-goraprochowicewarszawastalowa-wolapolkowicegorlicegliwiceponiatowalimanowalubartowaugustowkobierzyceopocznognieznoszczytnokolobrzegshoparenapodhalebielskoklodzkostargardcoshipatwithplayitownnamecoorgnetedugovacorgcomproestnetedugovbiznameislaprofinfoprodrechtngrokmedaaaacacpaenglawjurbarenterbarsykeeneticavocatacctcloudnsorgcomsecplonetedugov123paginaweborgcomnetintedugovnomepublidkinbarsygovx443cloudnsorgmilcomnetedugovcooporgmilcomschnetedugovnamecomcannetlibassoaemclantmcontstoreorgcomnomrecwwwbarsyfirminfoshopartsv6stackitmyddnswebspacelima-cityacincooxorgedugovbarsybrendlyhbvpsvpsspectrumlandinghostingacppmordoviamcprecbgorgmilcomspbnetintedumsknovgovbirrasmcdirmytismircloudvladimirnalchikadygeyamarinepyatigorskmyjinobashkiriaeurodirvladikavkazna4ugroznykustanaikalmykiacldmaildagestaniransmbuildcloudcanvaliaravalrwxwixdevelopmentappwritemigrationneedleverceldatabasestackitcodereplravendbsanityonporterlovableaccoorgmilnetgovcoopmedorgcompubschnetedugovservicemecomygovorggovtvmedorgcomnetedugovinfoedgfacbmlonihkutwpsryxzbdtmacfhppmyspreadshopbrandpartiorgcomfhvpress123minsidaitcouldbeworlanbibkommunalforbundfhskiopsyskomvuxkomforbnaturbruksgymnloginlineorgcomnetedugovenscaledeuusentsurgebotdaxportorgmilcomnetgovnowteleporthashbangbearlyplatformlovablebarsyshopwarebasehoplixbarsyonlinemsf5is-agitpagewawamscofigma-govgreybullcaffeinefigmacanvaceerosoltstscwputernippybarsywirechunksupportchatgptsquareomniweopensocialcpanelplaycodefusebasenotionnovecorewpsquaredpreviewjelecyonbyensrhtklivfastvpspieboxconvexmedusajsjouwwebheyflowplatformshdocsflowyloginlinemadethissourcecraftclouderaagentalorgorgcomartedugouvunivmeorgcomnetedugovsurveysstatichfheiyumanusxs4allprojectmyfastubervibehostapp-ionosdeployagentmecoorgcomschnetedugovbizcncostoreorgmilcomneteduembaixadaconsuladokiraranohoprincipesaotomeheliohobarsystorebaseshopwaresellfyaisanityabkhaziavologdamordoviapenzalenugsochinavoiexnetspbmsknovnorth-kazakhstanashgabadkareliaarmeniageorgiavladimirnalchikivanovobukharaadygeyakhakassiakalugakrasnodarjambylaktyubinsktroitskbryanskobninskkurganazerbaijanpokrovskbashkiriatselinogradvladikavkazmurmansktulatuvamangyshlaktashkentchimkentgroznykaragandatermezarkhangelskkustanaikalmykiabalashoveast-kazakhstankaracoldagestantogliattibarsyredorgcomgobedumirenaccoorgjelasticdiscoursecleverappsschacmiincogoornetonlineshopcogoorgmilcomwebnicnetintedugovbiznametestcoorgmilcomnomnetedugovorangecloudpersoindorgcomfinnatnetgovensmincomtourismintlinfox0611orgmilcomnetedugovquickconnectvpnplusnettprequalifymeaddrmyaddrntdllwadlnctvavdrk12orgmilpolbeltelcomwebgennetedutskkepgovbbsbiznameinfocoorgmilcompronetedugovbiznameinfobetter-thanworse-thansakurafromdyndnson-the-webmymailerorgmilurlcomneteduidvgovmydnsgameclubebizmeneacsccogotvorhotelmilmobiinfovodteiflgplkmsmsbcckhincndnvncoztltmkckppzpdprvcvkvlvcrkrkscxuzchernovtsyrivneyaltaodesavolynrovnolutskltdinforgcomnetedugovbizvinnicazhitomirternopilpoltavakropyvnytskyizaporizhzhiasevastopolsebastopoluzhgoroduzhhorodkharkovkharkivvinnytsiakhmelnytskyizaporizhzhecrimeaodessazhytomyrnikolaevcherkassydonetskluganskluhanskkirovogradivano-frankivskchernivtsikrymkievkyivlvivsumyzakarpattiamykolaivcherkasychernigovkhersonchernihivdnipropetrovskdnepropetrovskkhmelnitskiyneacsccogoorusorgmilcomedugovmyspreadshopno-ipbarsybarsyonlinelayershiftnh-servretrosnubapicampaignservicelugaffinitylotteryweeklylotteryraffleentrygluglugsmeaccoindependent-inquestnimsitecopropymntltdorgplcschnetgovnhsbarsyindependent-commissionindependent-reviewpolicepublic-inquiryindependent-panelconnhospindependent-inquiryroyal-commissionoraclegovcloudappscck12libaws-govccphxcclibpvtparochchtrcck12libcceatonk12coglibtecgendstmusann-arborwashtenawcck12glghcck12sealibforksolympiabainbridge-islkeyporthoquiamyarrow-pointcentraliaport-townsendsequimport-ludlowrentonsilverdalebremertonredmondsheltonbellevueport-orchardport-angeleskingstonchehalisaberdeengig-harborseattlepoulsboidmdndsddemenegacalamaiavawapailalflnmdcncscohnhmihiviwiriinmntnmocoutvtctmtgunjokakwvnvprarorasmskstxwynykyazisadninsnngosrvis-byservernamepointtoenscaledland-4-salefreeddnsstuff-4-saleazure-apinoipdatabricksappscloudnsgolffanheliohostazurewebsitesgvorgmilcomgubneteducoorgcomnetd0egvorgmilcomnetedugovmydnsiacostoree12orgmilcomnomwebgobbibrectecnetintedugovraremprendefirminfoartseducok12orgcomnethidnsadidacaionioapsonlahanamhanoicamauhueorgcompronetintedugovbizbacninhtayninhhoabinhnamdinhtravinhhaiphongvinhlonghaiduongquangnamquangtrithuathienhuequangninhbacgianghaugiangquangbinhsoctrangbentrethanhphohochiminhdanangkontumhatinhkhanhhoathanhhoahealthgialailaocaiyenbaibackanngheanlonganphuyenphuthocanthodaklakdongnainameinfovinhphucdongthapkiengiangtiengiangquangngailaichaulangsonlamdongdaknonghagiangangiangcaobangbinhduongninhthuanbinhthuanbaclieuthaibinhninhbinhbinhdinhtuyenquanghungyenbaria-vungtauthainguyendienbienbinhphuocschbizputerpubatomsorgcomnetedugovcloud66advisormypetsdyndnsxn--8dbq2axn--4dbgdty6cxn--5dbhl8dxn--hebda8bxn--80auxn--d1atxn--c1avgxn--o1acxn--o1achxn--90azhxn--55qx5dxn--uc0atvxn--od0algxn--wcvs22dxn--gmqw5axn--mxtq1mxn--12c1fe0brxn--h3cuzk1dixn--12co0c3b4evaxn--12cfi8ixb8lxn--o3cyx2axn--m3ch0j3axn--j1adpxn--90amcxn--90a1afxn--h1ahnxn--j1ael8bxn--h1alizxn--c1avgxn--j1aefxn--80aaa0cvacxn--41acaffeineexeopentunnelbotdashtelebitorgtmaccoagricorgmilnomwebnicngonetaltedugovlawnisschoolgrondaraccoorgmilcomschnetedugovbizinfoprg1-zeropseurekatritonstackitlimazeropsaccoorgmilgovяспборгкоммскбизмирсамаракрымсочиакодпроргобрупрצהלממשלישובאקדמיהองค์กรธุรกิจรัฐบาลศึกษาทหารเน็ต教育網絡組織公司政府個人닷넷한국澳门新闻澳門联通家電嘉里招聘通販닷컴삼성コムგეбгрфеюadcdbdgdidmdsdtdaebedeeegeiejekemenepereseveyegabacalamanauavapaqasazacfbfafgfnfpfwftfbgcgagggegkgngmgsgpgvgtgugilmlnlalclglplsltlhmimjmkmmmomambmcmdmfmgmzmpmsmtmgbbblbsbecccacnclcmcvctcscmhkhghchbhthphshlinikifigiaibicivisikninhnmncnbngnsnpnvntnjoionomobocoaofodorosotoptstttytatbtetgtithtmtltrusuvuaucueuguhulumunufjdjbjtjsjlkmkhkfkdkcktkukskpkgpmpnpkpjpgqaqmqiqsvtvcvbvmvlvrwpwtwzwbwcwawgwkwmwtrsrprgrfrercrbrarnrmrlrkrirhrwsusrssspsgsesbsaslsmsissxmxaxcxuypysylymykygybycyuztzsznzmzkzdzczbzazελευ世界台灣购物公益点看臺灣网络書籍在线网站手机机构大拿游戏信息台湾谷歌慈善商标香港中国餐厅网址中國商城食品微博政务移动集团公司八卦商店健康网店政府时尚佛山中信娱乐广东企业homedepotengineeringاماراتrepublicankuokgroupversicherungchannelcitadelxn--pgbs0dhxn--b4w605ferdstatebankwebsitexn--mgb9awbf亚马逊淡马锡alibabaxn--ngbc5azdxn--mgbbh1axn--45br5cyltoshibabuildworldcloudtradeguideplacespacedancemoviephoneprimesmilebiblestyleappleazurestoreskypegripexn--l1accdrivelottehorsehouseleasechasereisestadahondaomegaaetnaamicaninjanokiamediadeltavodkaedekaosakapizzaslingemailgmailtirolshelltmallfinallegaltotalhotelamfamforumrehabmusicciticricohcoachwatchboschearthfaithirishmiamiarchidubaiguccipraxiみんなストアセールcanonsalononionnikonepsonkoelngreensevencrownikanoradioaudioweiboglobopromogalloyahoociscorodeovideomangobingotokyovolvolottokyotophotosmartsportquesttrusthyattjetztadultcymrubaidutushuxn--kprw13dubankclickblackmerckgroupsharpcheapnowtvxn--h2brj9cקוםհայоргсрбмонкомбелмкдқазрусукрمصرقطرعربكومdadcfdmedwedredphdthdbidpidkrdmsdltdiceonewmeglemoerwecfageacbanbambaaaammakianraspacpaaxawtfbcgaegongingaigvigorgdogdhlmilrilonlaolloluoljllcalgalnflafltelsrlfrllplkimibmcamcombommomifmabbjcbscbwebcabnabtabmlbpubabcbbcnecincpncllcstcwtcpwcnyckfhbzhovhmoiskiobisbitcifyituipinvinwinxincbnbcnmanfangdnmenrenkpnmtnyunrunfununobiojioriohbogmofooboooooacoecoceongoproartistottnttbbtcateatlatvetpetbetnethktmitfitintjothotgotdotbotprueduicujnjyouinknhktdkappsapgapmapdnptopgopllpjmpzipvipripesqtrvdtvitvdevmovgovhivnrwlawsewnewbmwwownowhowdvrftrmtrsfrbarcartvscrseusawsupsubssbsadsddsldssasbmsmlsxxxboxfoxgmxtjxsextaxbuyflydiysoyjoyskypaydaygayxyzanzbizwebersenerpokerlameractortatarsolarລາວคอมไทยtourslocusnexuslexusgiftsbeatsboatspartspressglassswissकॉमनेटtiresgivescodeshomesgamestunesshoescardswalesloansvegastoolsdealsautosparisファッションworkssucksrocksxeroxforexfedexpartylillymoneystudyrugbytoraytoday中文网xn--unup4y天主教飞利浦新加坡enterprises我爱你嘉里大酒店christmasxn--fct429kholdingsxn--8y0a063axn--mgbx4cd0ablifestyleabogadoallstatenetbankكاثوليكxn--s9brj9cxn--gk3at1ebestbuycharityxn--55qx5dmicrosoftpropertybasketballhomegoodscorsicajewelrygallerygrocerysurgerycountrybrusselsverisignferreroxn--czr694bhdfcbankcommbanksoftbankپاكستانپاکستانnextdirectالسعوديهالعليانxn--h2brj9c8cxn--80adxhksshikshaxn--mgbai9azgqp6jcuisinellabarclayscatholicxn--kpry57dcompanyxn--xhq521bblackfridayxn--mgba3a3ejtsandvikxn--d1acj3bacademydownloadمليسياxn--j1amhxn--w4r85el8fhu5dnraipirangaathletaxn--fhbeixn--mgbqly7cvafrzuerichxn--c2br7gஇலங்கைcontractorsxn--io0a7igraphicsinsurancetemasekxn--xkc2al3hye2amotorcyclesphotographydirectoryplumbingxn--vhquvclothingtrainingcleaningwilliamhilllightingxn--mgba3a4f16ashoppingcateringeducationokinawapicturesventuresproductionsxn--9et52uwalmartഭാരതംsupportrealestatecapitalonexn--nqv7fs00emaauspostfloristdentistxn--qxamgodaddybradescobargainsmitsubishikerryhotelsxn--9dbq2axn--3pxu8kimmobilienxn--fjq720axn--mgbtx2bholidaymckinseymadridbusinessbuildersxn--4gbrimмоскваالسعودیةcoffeedegreelacaixapartnersalsaceofficeabbvievoyageorangegeorgeonlinechromemobilekindlegoogleoraclecircleschulesecureinsurexn--mgba7c0bbn0aestatexn--mgbc0a9azcgcruisehangoutxn--vuq861bxn--42c2d9arexrothfirestoneuniversityxn--nnx388alifeinsuranceextraspaceонлайнvermögensberatersoftwarexn--fiqs8sxn--mgbab2bdxn--w4rs40ltiendaभारतम्africatoyotaotsukasakuracameracreditcardnagoyaconsultingnetworktheatermonsterprogressivepioneerxn--55qw42gracingdatingvotingvikinglivinggivingxn--bck1b9a5dre4cbrotherweatherjoburgفلسطينlplfinancialxn--clchc0ea0b2g2a9gcdfutbolschoolsocialglobaldentalwoodsidechanelairtelmatteltravelrealtorwebcamstreamభారత్unicomalstomxn--nodexn--6frz82gmuseumfurniturexn--rvc1e0am3exn--mix891faccenturexn--11b4c3dismailineustardiscountquebeccomsecclinicservicesxn--y9a3aqxn--c1avgswatchchurchsearchالاردنmarketingcontacthealthmonashshoujisanofitaipeiamericanexpresssuzukiアマゾンクラウドポイントbhartiグーグルxn--mgberp4a5d4armemorialxn--1qqw23alondonmormoninstitutevisionbostonnortoncouponmaisonamazonvirginberlindesigndurbanolayannissananquanhitachikaufengardenreisenbayerntechnologydatsunxn--90a3aclatinocasinostudiophysioxn--ngbe9e0apharmacytattootaobaoaramcoexpertreportabbottdirectselectimamatfairwindspictettargetmarketintuittravelersinsurancecreditdupontryukyusuppliesxn--tckwebnpparibasschmidtmerckmsdyodobashirestaurantbridgestonecricketxn--fpcrj9c3dbostikbroadwayattorneylefrakemerckxn--fiq228c5hscareersfarmerswinnersflowersxn--wgbh1cguitarsxn--54b7fta0ccxn--p1acfmakeupgalluplandroverxn--kcrx77d1x4agoldpointbauhausxn--mgbayh7gpahiphopplaystationxn--mgba3a4fraxn--eckvdtc9dhyundaixn--gckr3f0fistanbulticketsmarketsflightschintaireviewsxn--3e0b707ewindowsxn--fiqz9sfinancialxn--fzys8d69uvgmابوظبيdiscoverreviewবাংলাxn--5su34j936bgsgmoscowobserverapartmentsдетиارامكوсайтeurovisionxn--i1b6b1a6a2exn--xkc2dl3a5ee0hتونسموقعبارتڀارتشبكةعمانبيتكعراقreadkredbondlandbandfundfoodprodgoldfordtubecafesafelifeggeeieeefreefagepagegugezonewinememenamegamesaleablebikenikelikecarecbreherefiresaveloveliveblueartedatesitevotecaseluxebofamodaltdaasdatiaayogasinavanashiaasiajavabbvatevavivadatazaraarpacasavisasncfprofmaifsurfgolfdvagsongbingpingwangkpmggoogblogpohlfailcooldellcalldeallidlsarlfilmteamroomfarmimdbarabclubhdfcicbchsbcgmbhrichtechfishdishcashminiernikddiaudiwikimobitaxicitikiwidesiqponskinloanakdnwienopenporncerntownimmolimoolloinfonicofidolegosaxozeroaerovivoautovotomotofastbestresthostpostnextlgbtchatseatgiftmeetdietreitmintrentgentspotscotguruitausohumenucyoubanklinkpinkdclktalksilkbookseekworkrsvpaarpjeepshopcoophelpcamppccwshowbeerstarruhrflirweirhaircarsparsjprshausplusnewstipstoysjobskidsfanspicsdocsxboxamexsexynavycitysonyarmyallybabyplaydeliverybuzzgbizlamborghiniphilipsලංකාಭಾರತfitnessexpresslanxesspfizercenterwalterlawyersoccercareerkosherbrokerlockerdealerdoctorauthorxn--mgbqly7c0a67fbcvermögensberatungjaguarxn--pssy2uxn--hxt814eflickrrepairrogersairbusxn--mgbai9a5eva00beventsyachtsxn--t60b56aভাৰতভারতभारतभारोतviajeshermeshughesxn--j1aefसंगठनvillasଭାରତclaimshotelsભારતzapposphotosjuegoscondostatamotorsgratistennisਭਾਰਤtkmaxxtjmaxxschaeffleryandexxn--80aswgrealtysafetybeautyluxuryxn--3ds443gsupplyfamilyxn--o3cw4hhockeysydneyxn--90aenissayalipayenergycomputeragencyxn--rovu88b電訊盈科xn--gecrj9cstatefarmaccountantaquarelleolayangroup香格里拉xn--p1ai组织机构xn--1ck2e1bxn--mgbt3dhdschwarzموريتانياabudhabinowruzkomatsufujitsuhospitalxn--80asehdbxn--mgbtf8flxn--j6w193gxn--yfro4i67oprudentialxn--flw351ecruisescoursesrecipesxn--e1a4cferrarixn--ses554gxn--wgbl6awatchesstaplessinglesxn--mgbcpq6gpa1axn--otu796dpropertiescreditunionxn--mgbah1a3hjkrdstockholmhisamitsuالسعوديةstcgroupdomainsoriginscouponsbloombergclubmedfroganslimitedxn--80aqecdr1aexposedinternationalequipmentbarclaycardxn--q7ce6axn--mgbi4ecexpprotectionassociatesconstructionxn--cck2b3bxn--45q11candroidfoundationישראלxn--mgbca7dzdocliniqueboutiqueengineerxn--qxa6asystemsfirmdalefashionauctionxn--nqv7finfinitirentalsreliancetradingweddingfishinghostinggentingbookingcookingxn--3hcrj9cgraingerxn--czrs0tdemocratsamsungyokohamaxn--h2breg3evexn--nyqy26alundbeckmelbournevacationssolutionsfrontierxn--vermgensberatung-pwbmanagementxn--cg4bkixn--mgb2ddeslincolnhamburgsandvikcoromantblockbusterairforcebarefootxn--4dbrk0ceinvestmentsfeedbackcommunityxn--ngbrxالبحرينdiamondsamsterdamhealthcareredumbrellaxn--mxtq1mxn--2scrj9cagakhanxn--mgbpl2fhкатоликcaravanசிங்கப்பூர்richardlimortgageamericanfamilyxn--fzc2c9e2cscholarshipssaarlandxn--imr513nvlaanderensamsclubgoodyearkitchenஇந்தியாweatherchannelallfinanzxn--kput3iالسعودیۃxn--90aisxn--efvy88hالجزائرxn--mgbaam7a8hexchangejpmorganxn--tiq49xqyjfidelitysecurityxn--mk1bu44cwanggouxn--fiq64bxn--6qq986b3xlxn--mgbbh1a71exn--80ao21amarshallsxn--5tzm5gtravelerspanasoniclatrobeyoutubeaccountantsxn--rhqv96gxn--cckwcxetdanalyticsxn--ygbi2ammxبازاربھارتسوريةorganicfreseniusسورياxn--9krt00axn--qcka1pmcxn--jlq480n2rgdeloittesciencefinancexn--jvr189mxn--30rr7yhomesensehotmailbaseballfootballleclercboehringerxn--q9jyb4cxn--mix082fاليمنهمراهpolitieسودانايرانایرانnetflixyamaxunxn--lgbbat1ad8jcollegestoragecapetowncolognekerrypropertiesxn--mgbgu82axn--ogbpf8flxn--czru2dwhoswhociprianilasallexn--g2xx48cforsalebanamexaudiblexn--vermgensberater-ctbxn--zfr164bericssonvanguardxn--45brj9cindustriestheatremarriottxn--3bst00mcomparexn--mgberp4a5d4a87gcapitaldigitalالمغربbarcelonashangrilaxn--d1alfcalvinkleinwwwcitysapporokawasakinagoyasendaikobekitakyushuyokohamackjp", fc = 671, gc = 675, yc = String.prototype.charCodeAt, zo = Ze.length, Do = ua.length, $o = new Uint32Array(Do), aa = new Uint32Array(Do), ss = new Int32Array(zo).fill(-1);
for (let t = 0, e = 0; t < zo; t += 1)
  for (let a = la[t]; a < la[t + 1]; a += 1) {
    $o[a] = e;
    const s = e + ua[a];
    let n = 5381;
    for (let o = s - 1; o >= e; o -= 1)
      n = n * 33 ^ as.charCodeAt(o);
    aa[a] = n >>> 0, ua[a] === 1 && as.charCodeAt(e) === 42 && (ss[t] = a), e = s;
  }
let Re = -1, ns = 0, os = 0;
function pn(t, e, a, s) {
  if (ua[t] !== s)
    return !1;
  const n = $o[t];
  for (let o = 0; o < s; o += 1)
    if (as.charCodeAt(n + o) !== e.charCodeAt(a + o))
      return !1;
  return !0;
}
function mn(t, e, a, s, n) {
  let o = la[t], r = la[t + 1];
  for (; o < r; ) {
    const i = o + r >>> 1, l = aa[i];
    if (l < e)
      o = i + 1;
    else if (l > e)
      r = i;
    else {
      for (let c = i; c >= o && aa[c] === e; c -= 1)
        if (pn(c, a, s, n))
          return c;
      for (let c = i + 1; c < r && aa[c] === e; c += 1)
        if (pn(c, a, s, n))
          return c;
      return -1;
    }
  }
  return -1;
}
function fn(t, e, a) {
  let s = e, n = t.length, o = 5381;
  Re = -1;
  for (let i = t.length - 1; i >= 0; i -= 1) {
    const l = yc.call(t, i);
    if (l === 46) {
      const c = i + 1;
      let u = mn(s, o >>> 0, t, c, n - c);
      if (u === -1 && n !== c && (u = ss[s]), u === -1)
        return Re !== -1;
      s = hn[u], (Ze[s] & a) !== 0 && (Re = s, ns = c, os = n), n = i, o = 5381;
    } else
      o = o * 33 ^ l;
  }
  let r = mn(s, o >>> 0, t, 0, n);
  return r === -1 && n !== 0 && (r = ss[s]), r !== -1 && (s = hn[r], (Ze[s] & a) !== 0 && (Re = s, ns = 0, os = n)), Re !== -1;
}
function _c(t, e, a) {
  if (mc(t, e, a))
    return !1;
  const s = (e.allowPrivateDomains ? 2 : 0) | (e.allowIcannDomains ? 1 : 0);
  if (fn(t, gc, s))
    return a.isIcann = (Ze[Re] & 1) !== 0, a.isPrivate = (Ze[Re] & 2) !== 0, a.publicSuffix = t.slice(os + 1), !0;
  if (fn(t, fc, s))
    return a.isIcann = (Ze[Re] & 1) !== 0, a.isPrivate = (Ze[Re] & 2) !== 0, a.publicSuffix = t.slice(ns), !1;
  a.isIcann = !1, a.isPrivate = !1;
  const n = t.lastIndexOf(".");
  return a.publicSuffix = n === -1 ? t : t.slice(n + 1), !1;
}
const gn = dc();
function kc(t, e) {
  return hc(gn), pc(t, 3, _c, e, gn).domain;
}
function No(t, e) {
  return !!(e === t || t.indexOf(e) === 0 && (e[e.length - 1] === "/" || t.startsWith(e) && t[e.length] === "/"));
}
var yn = ["local", "example", "invalid", "localhost", "test"], bc = ["localhost", "invalid"], vc = {
  allowSpecialUseDomain: !1,
  ignoreError: !1
};
function ws(t, e = {}) {
  e = { ...vc, ...e };
  const a = t.split("."), s = a[a.length - 1], n = !!e.allowSpecialUseDomain, o = !!e.ignoreError;
  if (n && s !== void 0 && yn.includes(s)) {
    if (a.length > 1)
      return `${a[a.length - 2]}.${s}`;
    if (bc.includes(s))
      return s;
  }
  if (!o && s !== void 0 && yn.includes(s))
    throw new Error(
      `Cookie has domain set to the public suffix "${s}" which is a special use domain. To allow this, configure your CookieJar with {allowSpecialUseDomain: true, rejectPublicSuffixes: false}.`
    );
  const r = kc(t, {
    allowIcannDomains: !0,
    allowPrivateDomains: !0
  });
  if (r) return r;
}
function wc(t, e) {
  const a = ws(t, {
    allowSpecialUseDomain: e
  });
  if (!a)
    return;
  if (a == t)
    return [t];
  t.slice(-1) == "." && (t = t.slice(0, -1));
  const n = t.slice(0, -(a.length + 1)).split(".").reverse();
  let o = a;
  const r = [o];
  for (; n.length; )
    o = `${n.shift()}.${o}`, r.push(o);
  return r;
}
var Uo = class {
  constructor() {
    this.synchronous = !1;
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  findCookie(t, e, a, s) {
    throw new Error("findCookie is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  findCookies(t, e, a = !1, s) {
    throw new Error("findCookies is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  putCookie(t, e) {
    throw new Error("putCookie is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  updateCookie(t, e, a) {
    throw new Error("updateCookie is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeCookie(t, e, a, s) {
    throw new Error("removeCookie is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeCookies(t, e, a) {
    throw new Error("removeCookies is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeAllCookies(t) {
    throw new Error("removeAllCookies is not implemented");
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  getAllCookies(t) {
    throw new Error(
      "getAllCookies is not implemented (therefore jar cannot be serialized)"
    );
  }
}, xs = (t) => Object.prototype.toString.call(t), xc = (t, e) => typeof t.join != "function" ? xs(t) : (e.add(t), t.map(
  (s) => s == null || e.has(s) ? "" : Wo(s, e)
).join()), Wo = (t, e = /* @__PURE__ */ new WeakSet()) => typeof t != "object" || t === null ? String(t) : typeof t.toString == "function" ? Array.isArray(t) ? (
  // Arrays have a weird custom toString that we need to replicate
  xc(t, e)
) : (
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  String(t)
) : xs(t), rs = (t) => Wo(t);
function le(t) {
  let e, a, s;
  const n = new Promise((o, r) => {
    a = o, s = r;
  });
  return typeof t == "function" ? e = (o, r) => {
    try {
      o ? t(o) : t(null, r);
    } catch (i) {
      s(i instanceof Error ? i : new Error());
    }
  } : e = (o, r) => {
    try {
      o ? s(o) : a(r);
    } catch (i) {
      s(i instanceof Error ? i : new Error());
    }
  }, {
    promise: n,
    callback: e,
    resolve: (o) => (e(null, o), n),
    reject: (o) => (e(o), n)
  };
}
function Tt(t, e) {
  return t in e;
}
var Fo = class extends Uo {
  /**
   * Create a new {@link MemoryCookieStore}.
   */
  constructor() {
    super(), this.synchronous = !0, this.idx = /* @__PURE__ */ Object.create(null);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  findCookie(t, e, a, s) {
    const n = le(s);
    if (t == null || e == null || a == null)
      return n.resolve(void 0);
    const o = this.idx[t]?.[e]?.[a];
    return n.resolve(o);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  findCookies(t, e, a = !1, s) {
    typeof a == "function" && (s = a, a = !0);
    const n = [], o = le(s);
    if (!t)
      return o.resolve([]);
    let r;
    e ? r = function(u) {
      for (const d in u)
        if (No(e, d)) {
          const p = u[d];
          for (const h in p) {
            const _ = p[h];
            _ && n.push(_);
          }
        }
    } : r = function(u) {
      for (const d in u) {
        const p = u[d];
        for (const h in p) {
          const _ = p[h];
          _ && n.push(_);
        }
      }
    };
    const i = wc(t, a) || [t], l = this.idx;
    return i.forEach((c) => {
      const u = l[c];
      u && r(u);
    }), o.resolve(n);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  putCookie(t, e) {
    const a = le(e), { domain: s, path: n, key: o } = t;
    if (s == null || n == null || o == null)
      return a.resolve(void 0);
    const r = this.idx[s] ?? /* @__PURE__ */ Object.create(null);
    this.idx[s] = r;
    const i = r[n] ?? /* @__PURE__ */ Object.create(null);
    return r[n] = i, i[o] = t, a.resolve(void 0);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  updateCookie(t, e, a) {
    if (a) this.putCookie(e, a);
    else return this.putCookie(e);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeCookie(t, e, a, s) {
    const n = le(s);
    return delete this.idx[t]?.[e]?.[a], n.resolve(void 0);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeCookies(t, e, a) {
    const s = le(a), n = this.idx[t];
    return n && (e ? delete n[e] : delete this.idx[t]), s.resolve(void 0);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  removeAllCookies(t) {
    const e = le(t);
    return this.idx = /* @__PURE__ */ Object.create(null), e.resolve(void 0);
  }
  /**
   * @internal No doc because this is an overload that supports the implementation
   */
  getAllCookies(t) {
    const e = le(t), a = [], s = this.idx;
    return Object.keys(s).forEach((o) => {
      const r = s[o] ?? {};
      Object.keys(r).forEach((l) => {
        const c = r[l] ?? {};
        Object.keys(c).forEach((d) => {
          const p = c[d];
          p != null && a.push(p);
        });
      });
    }), a.sort((o, r) => (o.creationIndex || 0) - (r.creationIndex || 0)), e.resolve(a);
  }
};
function Oa(t) {
  return Ho(t) && t !== "";
}
function Ss(t) {
  return t === "" || t instanceof String && t.toString() === "";
}
function Ho(t) {
  return typeof t == "string" || t instanceof String;
}
function sa(t) {
  return xs(t) === "[object Object]";
}
function wt(t, e, a) {
  if (t) return;
  const s = typeof e == "function" ? e : void 0;
  let n = typeof e == "function" ? a : e;
  sa(n) || (n = "[object Object]");
  const o = new Bo(rs(n));
  if (s) s(o);
  else throw o;
}
var Bo = class extends Error {
}, Sc = "6.1.0", et = {
  SILENT: "silent",
  STRICT: "strict",
  DISABLED: "unsafe-disabled"
};
Object.freeze(et);
var Cc = `
\\[?(?:
(?:[a-fA-F\\d]{1,4}:){7}(?:[a-fA-F\\d]{1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){6}(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|:[a-fA-F\\d]{1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){5}(?::(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,2}|:)|
(?:[a-fA-F\\d]{1,4}:){4}(?:(?::[a-fA-F\\d]{1,4}){0,1}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,3}|:)|
(?:[a-fA-F\\d]{1,4}:){3}(?:(?::[a-fA-F\\d]{1,4}){0,2}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){2}(?:(?::[a-fA-F\\d]{1,4}){0,3}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,5}|:)|
(?:[a-fA-F\\d]{1,4}:){1}(?:(?::[a-fA-F\\d]{1,4}){0,4}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,6}|:)|
(?::(?:(?::[a-fA-F\\d]{1,4}){0,5}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,7}|:))
)(?:%[0-9a-zA-Z]{1,})?\\]?
`.replace(/\s*\/\/.*$/gm, "").replace(/\n/g, "").trim(), xa = new RegExp(`^${Cc}$`), Ec = "(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])", Cs = new RegExp(`^${Ec}$`);
function _n(t) {
  return new URL(`http://${t}`).hostname;
}
function da(t) {
  if (t == null)
    return;
  let e = t.trim().replace(/^\./, "");
  return xa.test(e) ? (e.startsWith("[") || (e = "[" + e), e.endsWith("]") || (e = e + "]"), _n(e).slice(1, -1)) : /[^\u0001-\u007f]/.test(e) ? _n(e) : e.toLowerCase();
}
function Ic(t) {
  return t.toUTCString();
}
var Ac = /[^\x21\x23-\x27\x2A\x2B\x2D\x2E\x30-\x39\x41-\x5A\x5E-\x7A\x7C\x7E]/, Pc = {
  parse(t) {
    if (!(t.length === 0 || Ac.test(t)))
      return t;
  }
};
function is(t) {
  if (!t)
    return;
  const e = {
    foundTime: void 0,
    foundDayOfMonth: void 0,
    foundMonth: void 0,
    foundYear: void 0
  }, a = t.split(Tc).filter((n) => n.length > 0);
  for (const n of a) {
    if (e.foundTime === void 0) {
      const [, o, r, i] = Mc.exec(n) || [];
      if (o != null && r != null && i != null) {
        const l = parseInt(o, 10), c = parseInt(r, 10), u = parseInt(i, 10);
        if (!isNaN(l) && !isNaN(c) && !isNaN(u)) {
          e.foundTime = {
            hours: l,
            minutes: c,
            seconds: u
          };
          continue;
        }
      }
    }
    if (e.foundDayOfMonth === void 0 && qc.test(n)) {
      const o = parseInt(n, 10);
      if (!isNaN(o)) {
        e.foundDayOfMonth = o;
        continue;
      }
    }
    if (e.foundMonth === void 0 && Rc.test(n)) {
      const o = jc.indexOf(n.substring(0, 3).toLowerCase());
      if (o >= 0 && o <= 11) {
        e.foundMonth = o;
        continue;
      }
    }
    if (e.foundYear === void 0 && Lc.test(n)) {
      const o = parseInt(n, 10);
      if (!isNaN(o)) {
        e.foundYear = o;
        continue;
      }
    }
  }
  if (e.foundYear !== void 0 && e.foundYear >= 70 && e.foundYear <= 99 && (e.foundYear += 1900), e.foundYear !== void 0 && e.foundYear >= 0 && e.foundYear <= 69 && (e.foundYear += 2e3), e.foundDayOfMonth === void 0 || e.foundMonth === void 0 || e.foundYear === void 0 || e.foundTime === void 0 || e.foundDayOfMonth < 1 || e.foundDayOfMonth > 31 || e.foundYear < 1601 || e.foundTime.hours > 23 || e.foundTime.minutes > 59 || e.foundTime.seconds > 59)
    return;
  const s = new Date(
    Date.UTC(
      e.foundYear,
      e.foundMonth,
      e.foundDayOfMonth,
      e.foundTime.hours,
      e.foundTime.minutes,
      e.foundTime.seconds
    )
  );
  if (!(s.getUTCFullYear() !== e.foundYear || s.getUTCMonth() !== e.foundMonth || s.getUTCDate() !== e.foundDayOfMonth))
    return s;
}
var jc = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec"
], Tc = /[\x09\x20-\x2F\x3B-\x40\x5B-\x60\x7B-\x7E]/, Mc = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/, qc = /^[0-9]{1,2}(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/, Rc = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[\x00-\xFF]*$/i, Lc = /^[\x30-\x39]{2,4}(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/, Oc = /^[\x21\x23-\x2B\x2D-\x3A\x3C-\x5B\x5D-\x7E]+$/, zc = /[\x20-\x3A\x3C-\x7E]+/, kn = /[\x00-\x1F]/, bn = [`
`, "\r", "\0"];
function Dc(t) {
  if (Ss(t)) return t;
  for (let e = 0; e < bn.length; e++) {
    const a = bn[e], s = a ? t.indexOf(a) : -1;
    s !== -1 && (t = t.slice(0, s));
  }
  return t;
}
function $c(t, e) {
  t = Dc(t);
  let a = t.indexOf("=");
  if (e)
    a === 0 && (t = t.substring(1), a = t.indexOf("="));
  else if (a <= 0)
    return;
  let s, n;
  if (a <= 0 ? (s = "", n = t.trim()) : (s = t.slice(0, a).trim(), n = t.slice(a + 1).trim()), kn.test(s) || kn.test(n))
    return;
  const o = new pe();
  return o.key = s, o.value = n, o;
}
function Nc(t, e) {
  if (Ss(t) || !Ho(t))
    return;
  t = t.trim();
  const a = t.indexOf(";"), s = a === -1 ? t : t.slice(0, a), n = $c(s, e?.loose ?? !1);
  if (!n)
    return;
  if (a === -1)
    return n;
  const o = t.slice(a + 1).trim();
  if (o.length === 0)
    return n;
  const r = o.split(";");
  for (const i of r) {
    const l = i.trim();
    if (l.length === 0)
      continue;
    const c = l.indexOf("=");
    let u, d;
    switch (c === -1 ? (u = l, d = null) : (u = l.slice(0, c), d = l.slice(c + 1)), u = u.trim().toLowerCase(), d && (d = d.trim()), u) {
      case "expires":
        if (d) {
          const p = is(d);
          p && (n.expires = p);
        }
        break;
      case "max-age":
        if (d && /^-?[0-9]+$/.test(d)) {
          const p = parseInt(d, 10);
          n.setMaxAge(p);
        }
        break;
      case "domain":
        if (d) {
          const p = d.trim().replace(/^\./, "");
          p && (n.domain = p.toLowerCase());
        }
        break;
      case "path":
        n.path = d && d[0] === "/" ? d : null;
        break;
      case "secure":
        n.secure = !0;
        break;
      case "httponly":
        n.httpOnly = !0;
        break;
      case "samesite":
        switch (d ? d.toLowerCase() : "") {
          case "strict":
            n.sameSite = "strict";
            break;
          case "lax":
            n.sameSite = "lax";
            break;
          case "none":
            n.sameSite = "none";
            break;
          default:
            n.sameSite = void 0;
            break;
        }
        break;
      default:
        n.extensions = n.extensions || [], n.extensions.push(l);
        break;
    }
  }
  return n;
}
function vn(t) {
  if (!t || Ss(t))
    return;
  let e;
  if (typeof t == "string")
    try {
      e = JSON.parse(t);
    } catch {
      return;
    }
  else
    e = t;
  const a = new pe();
  return pe.serializableProperties.forEach((s) => {
    if (e && typeof e == "object" && Tt(s, e)) {
      const n = e[s];
      if (n === void 0 || Tt(s, ne) && n === ne[s])
        return;
      switch (s) {
        case "key":
        case "value":
        case "sameSite":
          typeof n == "string" && (a[s] = n);
          break;
        case "expires":
        case "creation":
        case "lastAccessed":
          typeof n == "number" || typeof n == "string" || n instanceof Date ? a[s] = e[s] == "Infinity" ? "Infinity" : new Date(n) : n === null && (a[s] = null);
          break;
        case "maxAge":
          (typeof n == "number" || n === "Infinity" || n === "-Infinity") && (a[s] = n);
          break;
        case "domain":
        case "path":
          (typeof n == "string" || n === null) && (a[s] = n);
          break;
        case "secure":
        case "httpOnly":
          typeof n == "boolean" && (a[s] = n);
          break;
        case "extensions":
          Array.isArray(n) && n.every((o) => typeof o == "string") && (a[s] = n);
          break;
        case "hostOnly":
        case "pathIsDefault":
          (typeof n == "boolean" || n === null) && (a[s] = n);
          break;
      }
    }
  }), a;
}
var ne = {
  // the order in which the RFC has them:
  key: "",
  value: "",
  expires: "Infinity",
  maxAge: null,
  domain: null,
  path: null,
  secure: !1,
  httpOnly: !1,
  extensions: null,
  // set by the CookieJar:
  hostOnly: null,
  pathIsDefault: null,
  creation: null,
  lastAccessed: null,
  sameSite: void 0
}, Wt = class Se {
  /**
   * Create a new Cookie instance.
   * @public
   * @param options - The attributes to set on the cookie
   */
  constructor(e = {}) {
    this.key = e.key ?? ne.key, this.value = e.value ?? ne.value, this.expires = e.expires ?? ne.expires, this.maxAge = e.maxAge ?? ne.maxAge, this.domain = e.domain ?? ne.domain, this.path = e.path ?? ne.path, this.secure = e.secure ?? ne.secure, this.httpOnly = e.httpOnly ?? ne.httpOnly, this.extensions = e.extensions ?? ne.extensions, this.creation = e.creation ?? ne.creation, this.hostOnly = e.hostOnly ?? ne.hostOnly, this.pathIsDefault = e.pathIsDefault ?? ne.pathIsDefault, this.lastAccessed = e.lastAccessed ?? ne.lastAccessed, this.sameSite = e.sameSite ?? ne.sameSite, this.creation = e.creation ?? /* @__PURE__ */ new Date(), Object.defineProperty(this, "creationIndex", {
      configurable: !1,
      enumerable: !1,
      // important for assert.deepEqual checks
      writable: !0,
      value: ++Se.cookiesCreated
    }), this.creationIndex = Se.cookiesCreated;
  }
  [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
    const e = Date.now(), a = this.hostOnly != null ? this.hostOnly.toString() : "?", s = this.creation && this.creation !== "Infinity" ? `${String(e - this.creation.getTime())}ms` : "?", n = this.lastAccessed && this.lastAccessed !== "Infinity" ? `${String(e - this.lastAccessed.getTime())}ms` : "?";
    return `Cookie="${this.toString()}; hostOnly=${a}; aAge=${n}; cAge=${s}"`;
  }
  /**
   * For convenience in using `JSON.stringify(cookie)`. Returns a plain-old Object that can be JSON-serialized.
   *
   * @remarks
   * - Any `Date` properties (such as {@link Cookie.expires}, {@link Cookie.creation}, and {@link Cookie.lastAccessed}) are exported in ISO format (`Date.toISOString()`).
   *
   *  - Custom Cookie properties are discarded. In tough-cookie 1.x, since there was no {@link Cookie.toJSON} method explicitly defined, all enumerable properties were captured.
   *      If you want a property to be serialized, add the property name to {@link Cookie.serializableProperties}.
   */
  toJSON() {
    const e = {};
    for (const a of Se.serializableProperties) {
      const s = this[a];
      if (s !== ne[a])
        switch (a) {
          case "key":
          case "value":
          case "sameSite":
            typeof s == "string" && (e[a] = s);
            break;
          case "expires":
          case "creation":
          case "lastAccessed":
            typeof s == "number" || typeof s == "string" || s instanceof Date ? e[a] = s == "Infinity" ? "Infinity" : new Date(s).toISOString() : s === null && (e[a] = null);
            break;
          case "maxAge":
            (typeof s == "number" || s === "Infinity" || s === "-Infinity") && (e[a] = s);
            break;
          case "domain":
          case "path":
            (typeof s == "string" || s === null) && (e[a] = s);
            break;
          case "secure":
          case "httpOnly":
            typeof s == "boolean" && (e[a] = s);
            break;
          case "extensions":
            Array.isArray(s) && (e[a] = s);
            break;
          case "hostOnly":
          case "pathIsDefault":
            (typeof s == "boolean" || s === null) && (e[a] = s);
            break;
        }
    }
    return e;
  }
  /**
   * Does a deep clone of this cookie, implemented exactly as `Cookie.fromJSON(cookie.toJSON())`.
   * @public
   */
  clone() {
    return vn(this.toJSON());
  }
  /**
   * Validates cookie attributes for semantic correctness. Useful for "lint" checking any `Set-Cookie` headers you generate.
   * For now, it returns a boolean, but eventually could return a reason string.
   *
   * @remarks
   * Works for a few things, but is by no means comprehensive.
   * Checks that the cookie name is a non-empty token as defined in RFC 6265 Section 4.1.1.
   * Nameless cookies (including those parsed in loose mode or created with `new Cookie({ value })`)
   * and names containing characters outside the token grammar (such as `a b`) return `false`.
   * Parsing and storage remain permissive; this check only applies to explicit validation.
   *
   * @beta
   */
  validate() {
    if (Pc.parse(this.key) === void 0 || !this.value || !Oc.test(this.value) || this.expires != "Infinity" && !(this.expires instanceof Date) && !is(this.expires) || this.maxAge != null && this.maxAge !== "Infinity" && (this.maxAge === "-Infinity" || this.maxAge <= 0) || this.path != null && !zc.test(this.path))
      return !1;
    const e = this.cdomain();
    return !(e && (e.match(/\.$/) || ws(e) == null && !Cs.test(e) && !xa.test(e)));
  }
  /**
   * Sets the 'Expires' attribute on a cookie.
   *
   * @remarks
   * When given a `string` value it will be parsed with {@link parseDate}. If the value can't be parsed as a cookie date
   * then the 'Expires' attribute will be set to `"Infinity"`.
   *
   * @param exp - the new value for the 'Expires' attribute of the cookie.
   */
  setExpires(e) {
    e instanceof Date ? this.expires = e : this.expires = is(e) || "Infinity";
  }
  /**
   * Sets the 'Max-Age' attribute (in seconds) on a cookie.
   *
   * @remarks
   * Coerces `-Infinity` to `"-Infinity"` and `Infinity` to `"Infinity"` so it can be serialized to JSON.
   *
   * @param age - the new value for the 'Max-Age' attribute (in seconds).
   */
  setMaxAge(e) {
    e === 1 / 0 ? this.maxAge = "Infinity" : e === -1 / 0 ? this.maxAge = "-Infinity" : this.maxAge = e;
  }
  /**
   * Encodes to a `Cookie` header value (specifically, the {@link Cookie.key} and {@link Cookie.value} properties joined with "=").
   * @public
   */
  cookieString() {
    const e = this.value || "";
    return this.key ? `${this.key}=${e}` : e;
  }
  /**
   * Encodes to a `Set-Cookie header` value.
   * @public
   */
  toString() {
    let e = this.cookieString();
    return this.expires != "Infinity" && this.expires instanceof Date && (e += `; Expires=${Ic(this.expires)}`), this.maxAge != null && this.maxAge != 1 / 0 && (e += `; Max-Age=${String(this.maxAge)}`), this.domain && !this.hostOnly && (e += `; Domain=${this.domain}`), this.path && (e += `; Path=${this.path}`), this.secure && (e += "; Secure"), this.httpOnly && (e += "; HttpOnly"), this.sameSite && (this.sameSite.toLowerCase() === Se.sameSiteCanonical.lax.toLowerCase() ? e += `; SameSite=${Se.sameSiteCanonical.lax}` : this.sameSite.toLowerCase() === Se.sameSiteCanonical.strict.toLowerCase() ? e += `; SameSite=${Se.sameSiteCanonical.strict}` : this.sameSite.toLowerCase() === Se.sameSiteCanonical.none.toLowerCase() ? e += `; SameSite=${Se.sameSiteCanonical.none}` : e += `; SameSite=${this.sameSite}`), this.extensions && this.extensions.forEach((a) => {
      e += `; ${a}`;
    }), e;
  }
  /**
   * Computes the TTL relative to now (milliseconds).
   *
   * @remarks
   * - `Infinity` is returned for cookies without an explicit expiry
   *
   * - `0` is returned if the cookie is expired.
   *
   * - Otherwise a time-to-live in milliseconds is returned.
   *
   * @param now - passing an explicit value is mostly used for testing purposes since this defaults to the `Date.now()`
   * @public
   */
  TTL(e = Date.now()) {
    if (this.maxAge != null && typeof this.maxAge == "number")
      return this.maxAge <= 0 ? 0 : this.maxAge * 1e3;
    const a = this.expires;
    return a === "Infinity" ? 1 / 0 : (a?.getTime() ?? e) - (e || Date.now());
  }
  /**
   * Computes the absolute unix-epoch milliseconds that this cookie expires.
   *
   * The "Max-Age" attribute takes precedence over "Expires" (as per the RFC). The {@link Cookie.lastAccessed} attribute
   * (or the `now` parameter if given) is used to offset the {@link Cookie.maxAge} attribute.
   *
   * If Expires ({@link Cookie.expires}) is set, that's returned.
   *
   * @param now - can be used to provide a time offset (instead of {@link Cookie.lastAccessed}) to use when calculating the "Max-Age" value
   */
  expiryTime(e) {
    if (this.maxAge != null) {
      if (this.maxAge === "Infinity")
        return 1 / 0;
      const a = e || this.lastAccessed || /* @__PURE__ */ new Date(), s = typeof this.maxAge == "number" ? this.maxAge : -1 / 0, n = s <= 0 ? -1 / 0 : s * 1e3;
      return a === "Infinity" ? 1 / 0 : a.getTime() + n;
    }
    return this.expires == "Infinity" ? 1 / 0 : this.expires ? this.expires.getTime() : void 0;
  }
  /**
   * Similar to {@link Cookie.expiryTime}, computes the absolute unix-epoch milliseconds that this cookie expires and returns it as a Date.
   *
   * The "Max-Age" attribute takes precedence over "Expires" (as per the RFC). The {@link Cookie.lastAccessed} attribute
   * (or the `now` parameter if given) is used to offset the {@link Cookie.maxAge} attribute.
   *
   * If Expires ({@link Cookie.expires}) is set, that's returned.
   *
   * @param now - can be used to provide a time offset (instead of {@link Cookie.lastAccessed}) to use when calculating the "Max-Age" value
   */
  expiryDate(e) {
    const a = this.expiryTime(e);
    return a == 1 / 0 ? /* @__PURE__ */ new Date(2147483647e3) : a == -1 / 0 ? /* @__PURE__ */ new Date(0) : a == null ? void 0 : new Date(a);
  }
  /**
   * Indicates if the cookie has been persisted to a store or not.
   * @public
   */
  isPersistent() {
    return this.maxAge != null || this.expires != "Infinity";
  }
  /**
   * Calls {@link canonicalDomain} with the {@link Cookie.domain} property.
   * @public
   */
  canonicalizedDomain() {
    return da(this.domain);
  }
  /**
   * Alias for {@link Cookie.canonicalizedDomain}
   * @public
   */
  cdomain() {
    return da(this.domain);
  }
  /**
   * Parses a string into a Cookie object.
   *
   * @remarks
   * Note: when parsing a `Cookie` header it must be split by ';' before each Cookie string can be parsed.
   *
   * @example
   * ```
   * // parse a `Set-Cookie` header
   * const setCookieHeader = 'a=bcd; Expires=Tue, 18 Oct 2011 07:05:03 GMT'
   * const cookie = Cookie.parse(setCookieHeader)
   * cookie.key === 'a'
   * cookie.value === 'bcd'
   * cookie.expires === new Date(Date.parse('Tue, 18 Oct 2011 07:05:03 GMT'))
   * ```
   *
   * @example
   * ```
   * // parse a `Cookie` header
   * const cookieHeader = 'name=value; name2=value2; name3=value3'
   * const cookies = cookieHeader.split(';').map(Cookie.parse)
   * cookies[0].name === 'name'
   * cookies[0].value === 'value'
   * cookies[1].name === 'name2'
   * cookies[1].value === 'value2'
   * cookies[2].name === 'name3'
   * cookies[2].value === 'value3'
   * ```
   *
   * @param str - The `Set-Cookie` header or a Cookie string to parse.
   * @param options - Configures `strict` or `loose` mode for cookie parsing
   */
  static parse(e, a) {
    return Nc(e, a);
  }
  /**
   * Does the reverse of {@link Cookie.toJSON}.
   *
   * @remarks
   * Any Date properties (such as .expires, .creation, and .lastAccessed) are parsed via Date.parse, not tough-cookie's parseDate, since ISO timestamps are being handled at this layer.
   *
   * @example
   * ```
   * const json = JSON.stringify({
   *   key: 'alpha',
   *   value: 'beta',
   *   domain: 'example.com',
   *   path: '/foo',
   *   expires: '2038-01-19T03:14:07.000Z',
   * })
   * const cookie = Cookie.fromJSON(json)
   * cookie.key === 'alpha'
   * cookie.value === 'beta'
   * cookie.domain === 'example.com'
   * cookie.path === '/foo'
   * cookie.expires === new Date(Date.parse('2038-01-19T03:14:07.000Z'))
   * ```
   *
   * @param str - An unparsed JSON string or a value that has already been parsed as JSON
   */
  static fromJSON(e) {
    return vn(e);
  }
};
Wt.cookiesCreated = 0;
Wt.sameSiteLevel = {
  strict: 3,
  lax: 2,
  none: 1
};
Wt.sameSiteCanonical = {
  strict: "Strict",
  lax: "Lax",
  none: "None"
};
Wt.serializableProperties = [
  "key",
  "value",
  "expires",
  "maxAge",
  "domain",
  "path",
  "secure",
  "httpOnly",
  "extensions",
  "hostOnly",
  "pathIsDefault",
  "creation",
  "lastAccessed",
  "sameSite"
];
var pe = Wt, wn = 2147483647e3;
function xn(t, e) {
  let a;
  const s = t.path ? t.path.length : 0;
  if (a = (e.path ? e.path.length : 0) - s, a !== 0)
    return a;
  const o = t.creation && t.creation instanceof Date ? t.creation.getTime() : wn, r = e.creation && e.creation instanceof Date ? e.creation.getTime() : wn;
  return a = o - r, a !== 0 || (a = (t.creationIndex || 0) - (e.creationIndex || 0)), a;
}
function Uc(t) {
  if (!t || t.slice(0, 1) !== "/")
    return "/";
  if (t === "/")
    return t;
  const e = t.lastIndexOf("/");
  return e === 0 ? "/" : t.slice(0, e);
}
var Wc = /(?:^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}$)|(?:^(?:(?:[a-f\d]{1,4}:){7}(?:[a-f\d]{1,4}|:)|(?:[a-f\d]{1,4}:){6}(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|:[a-f\d]{1,4}|:)|(?:[a-f\d]{1,4}:){5}(?::(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,2}|:)|(?:[a-f\d]{1,4}:){4}(?:(?::[a-f\d]{1,4}){0,1}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,3}|:)|(?:[a-f\d]{1,4}:){3}(?:(?::[a-f\d]{1,4}){0,2}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,4}|:)|(?:[a-f\d]{1,4}:){2}(?:(?::[a-f\d]{1,4}){0,3}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,5}|:)|(?:[a-f\d]{1,4}:){1}(?:(?::[a-f\d]{1,4}){0,4}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,6}|:)|(?::(?:(?::[a-f\d]{1,4}){0,5}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,7}|:)))$)/;
function Sn(t, e, a) {
  if (t == null || e == null)
    return;
  let s, n;
  if (s = t, n = e, s == null || n == null)
    return;
  if (s == n)
    return !0;
  const o = s.lastIndexOf(n);
  return o <= 0 || s.length !== n.length + o || s.substring(o - 1, o) !== "." ? !1 : !Wc.test(s);
}
function Fc(t) {
  const e = t.split(".");
  return e.length === 4 && e[0] !== void 0 && parseInt(e[0], 10) === 127;
}
function Hc(t) {
  return t === "::1";
}
function Bc(t) {
  return t.endsWith(".localhost");
}
function Gc(t) {
  const e = t.toLowerCase();
  return e === "localhost" || Bc(e);
}
function Kc(t) {
  return t.length >= 2 && t.startsWith("[") && t.endsWith("]") ? t.substring(1, t.length - 1) : t;
}
function Cn(t, e = !0) {
  let a;
  if (typeof t == "string")
    try {
      a = new URL(t);
    } catch {
      return !1;
    }
  else
    a = t;
  const s = a.protocol.replace(":", "").toLowerCase(), n = Kc(a.hostname).replace(/\.+$/, "");
  return s === "https" || s === "wss" ? !0 : e ? Cs.test(n) ? Fc(n) : xa.test(n) ? Hc(n) : Gc(n) : !1;
}
var Vc = {
  loose: !1,
  sameSiteContext: void 0,
  ignoreError: !1,
  http: !0
}, En = {
  http: !0,
  expire: !0,
  allPaths: !1,
  sameSiteContext: void 0,
  sort: void 0
}, za = 'Invalid sameSiteContext option for getCookies(); expected one of "strict", "lax", or "none"';
function In(t) {
  if (t && typeof t == "object" && "hostname" in t && typeof t.hostname == "string" && "pathname" in t && typeof t.pathname == "string" && "protocol" in t && typeof t.protocol == "string") {
    let e = t.pathname;
    try {
      e = decodeURI(e);
    } catch {
    }
    return {
      hostname: t.hostname,
      pathname: e,
      protocol: t.protocol
    };
  } else if (typeof t == "string") {
    const e = new URL(t);
    let a = e.pathname;
    try {
      a = decodeURI(a);
    } catch {
    }
    return {
      hostname: e.hostname,
      pathname: a,
      protocol: e.protocol
    };
  } else
    throw new Bo("`url` argument is not a string or URL.");
}
function An(t) {
  const e = t.toLowerCase();
  if (e === "none" || e === "lax" || e === "strict")
    return e;
}
function Yc(t) {
  return !(typeof t.key == "string" && t.key.startsWith("__Secure-")) || t.secure;
}
function Jc(t) {
  return !(typeof t.key == "string" && t.key.startsWith("__Host-")) || !!(t.secure && t.hostOnly && t.path != null && t.path === "/" && !t.pathIsDefault);
}
function Vt(t) {
  const e = t.toLowerCase();
  switch (e) {
    case et.STRICT:
    case et.SILENT:
    case et.DISABLED:
      return e;
    default:
      return et.SILENT;
  }
}
var Qc = class Pt {
  /**
   * Creates a new `CookieJar` instance.
   *
   * @remarks
   * - If a custom store is not passed to the constructor, an in-memory store ({@link MemoryCookieStore} will be created and used.
   * - If a boolean value is passed as the `options` parameter, this is equivalent to passing `{ rejectPublicSuffixes: <value> }`
   *
   * @param store - a custom {@link Store} implementation (defaults to {@link MemoryCookieStore})
   * @param options - configures how cookies are processed by the cookie jar
   */
  constructor(e, a) {
    typeof a == "boolean" && (a = { rejectPublicSuffixes: a }), this.rejectPublicSuffixes = a?.rejectPublicSuffixes ?? !0, this.enableLooseMode = a?.looseMode ?? !1, this.allowSpecialUseDomain = a?.allowSpecialUseDomain ?? !0, this.allowSecureOnLocal = a?.allowSecureOnLocal ?? !0, this.enforceSecureOriginOnStorage = a?.enforceSecureOriginOnStorage ?? !0, this.prefixSecurity = Vt(
      a?.prefixSecurity ?? "silent"
    ), this.store = e ?? new Fo();
  }
  callSync(e) {
    if (!this.store.synchronous)
      throw new Error(
        "CookieJar store is not synchronous; use async API instead."
      );
    let a = null, s;
    try {
      e.call(this, (n, o) => {
        a = n, s = o;
      });
    } catch (n) {
      a = n;
    }
    if (a) throw a;
    return s;
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  setCookie(e, a, s, n) {
    typeof s == "function" && (n = s, s = void 0);
    const o = le(n), r = o.callback;
    let i;
    try {
      if (typeof a == "string" && wt(
        Oa(a),
        n,
        rs(s)
      ), i = In(a), typeof a == "function")
        return o.reject(new Error("No URL was specified"));
      if (typeof s == "function" && (s = Vc), wt(typeof r == "function", r), !Oa(e) && !sa(e) && e instanceof String && e.length == 0)
        return o.resolve(void 0);
    } catch (f) {
      return o.reject(f);
    }
    const l = da(i.hostname) ?? null, c = s?.loose || this.enableLooseMode;
    let u = null;
    if (s?.sameSiteContext && (u = An(s.sameSiteContext), !u))
      return o.reject(new Error(za));
    if (typeof e == "string" || e instanceof String) {
      const f = pe.parse(e.toString(), { loose: c });
      if (!f) {
        const g = new Error("Cookie failed to parse");
        return s?.ignoreError ? o.resolve(void 0) : o.reject(g);
      }
      e = f;
    } else if (!(e instanceof pe)) {
      const f = new Error(
        "First argument to setCookie must be a Cookie object or string"
      );
      return s?.ignoreError ? o.resolve(void 0) : o.reject(f);
    }
    const d = s?.now || /* @__PURE__ */ new Date();
    if (this.rejectPublicSuffixes && e.domain)
      try {
        const f = e.cdomain();
        if ((typeof f == "string" ? ws(f, {
          allowSpecialUseDomain: this.allowSpecialUseDomain,
          ignoreError: s?.ignoreError
        }) : null) == null && !Cs.test(f ?? "") && !xa.test(f ?? "")) {
          const b = new Error("Cookie has domain set to a public suffix");
          return s?.ignoreError ? o.resolve(void 0) : o.reject(b);
        }
      } catch (f) {
        return s?.ignoreError ? o.resolve(void 0) : (
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
          o.reject(f)
        );
      }
    if (e.domain) {
      if (!Sn(l ?? void 0, e.cdomain() ?? void 0)) {
        const f = new Error(
          `Cookie not in this host's domain. Cookie:${e.cdomain() ?? "null"} Request:${l ?? "null"}`
        );
        return s?.ignoreError ? o.resolve(void 0) : o.reject(f);
      }
      e.hostOnly == null && (e.hostOnly = !1);
    } else
      e.hostOnly = !0, e.domain = l;
    if ((!e.path || e.path[0] !== "/") && (e.path = Uc(i.pathname), e.pathIsDefault = !0), this.enforceSecureOriginOnStorage && e.secure && !Cn(a, this.allowSecureOnLocal)) {
      const f = new Error(
        "Cookie is Secure but this is not a secure connection"
      );
      return s?.ignoreError ? o.resolve(void 0) : o.reject(f);
    }
    if (s?.http === !1 && e.httpOnly) {
      const f = new Error("Cookie is HttpOnly and this isn't an HTTP API");
      return s.ignoreError ? o.resolve(void 0) : o.reject(f);
    }
    if (e.sameSite !== "none" && e.sameSite !== void 0 && u && u === "none") {
      const f = new Error(
        "Cookie is SameSite but this is a cross-origin request"
      );
      return s?.ignoreError ? o.resolve(void 0) : o.reject(f);
    }
    const p = this.prefixSecurity === et.SILENT;
    if (!(this.prefixSecurity === et.DISABLED)) {
      let f = !1, g;
      if (Yc(e) ? Jc(e) || (f = !0, g = "Cookie has __Host prefix but either Secure or HostOnly attribute is not set or Path is not '/'") : (f = !0, g = "Cookie has __Secure prefix but Secure attribute is not set"), f)
        return s?.ignoreError || p ? o.resolve(void 0) : o.reject(new Error(g));
    }
    const _ = this.store;
    _.updateCookie || (_.updateCookie = async function(f, g, b) {
      return this.putCookie(g).then(
        () => b?.(null),
        (x) => b?.(x)
      );
    });
    const C = function(g, b) {
      if (g) {
        r(g);
        return;
      }
      const x = function(y) {
        y ? r(y) : typeof e == "string" ? r(null, void 0) : r(null, e);
      };
      if (b) {
        if (s && "http" in s && s.http === !1 && b.httpOnly) {
          g = new Error("old Cookie is HttpOnly and this isn't an HTTP API"), s.ignoreError ? r(null, void 0) : r(g);
          return;
        }
        e instanceof pe && (e.creation = b.creation, e.creationIndex = b.creationIndex, e.lastAccessed = d, _.updateCookie(b, e, x));
      } else
        e instanceof pe && (e.creation = e.lastAccessed = d, _.putCookie(e, x));
    };
    return _.findCookie(e.domain, e.path, e.key, C), o.promise;
  }
  /**
   * Synchronously attempt to set the {@link Cookie} in the {@link CookieJar}.
   *
   * <strong>Note:</strong> Only works if the configured {@link Store} is also synchronous.
   *
   * @remarks
   * - If successfully persisted, the {@link Cookie} will have updated
   *     {@link Cookie.creation}, {@link Cookie.lastAccessed} and {@link Cookie.hostOnly}
   *     properties.
   *
   * - As per the RFC, the {@link Cookie.hostOnly} flag is set if there was no `Domain={value}`
   *     attribute on the cookie string. The {@link Cookie.domain} property is set to the
   *     fully-qualified hostname of `currentUrl` in this case. Matching this cookie requires an
   *     exact hostname match (not a {@link domainMatch} as per usual)
   *
   * @param cookie - The cookie object or cookie string to store. A string value will be parsed into a cookie using {@link Cookie.parse}.
   * @param url - The domain to store the cookie with.
   * @param options - Configuration settings to use when storing the cookie.
   * @public
   */
  setCookieSync(e, a, s) {
    const n = s ? this.setCookie.bind(this, e, a, s) : this.setCookie.bind(this, e, a);
    return this.callSync(n);
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  getCookies(e, a, s) {
    typeof a == "function" ? (s = a, a = En) : a === void 0 && (a = En);
    const n = le(s), o = n.callback;
    let r;
    try {
      typeof e == "string" && wt(Oa(e), o, e), r = In(e), wt(
        sa(a),
        o,
        rs(a)
      ), wt(typeof o == "function", o);
    } catch (g) {
      return n.reject(g);
    }
    const i = da(r.hostname), l = r.pathname || "/", c = Cn(
      e,
      this.allowSecureOnLocal
    );
    let u = 0;
    if (a.sameSiteContext) {
      const g = An(a.sameSiteContext);
      if (g == null)
        return n.reject(new Error(za));
      if (u = pe.sameSiteLevel[g], !u)
        return n.reject(new Error(za));
    }
    const d = a.http ?? !0, p = Date.now(), h = a.expire ?? !0, _ = a.allPaths ?? !1, C = this.store;
    function f(g) {
      if (g.hostOnly) {
        if (g.domain != i)
          return !1;
      } else if (!Sn(i ?? void 0, g.domain ?? void 0))
        return !1;
      if (!_ && typeof g.path == "string" && !No(l, g.path) || g.secure && !c || g.httpOnly && !d)
        return !1;
      if (u) {
        let x;
        if (g.sameSite === "lax" ? x = pe.sameSiteLevel.lax : g.sameSite === "strict" ? x = pe.sameSiteLevel.strict : x = pe.sameSiteLevel.none, x > u)
          return !1;
      }
      const b = g.expiryTime();
      return h && b != null && b <= p ? (C.removeCookie(g.domain, g.path, g.key, () => {
      }), !1) : !0;
    }
    return C.findCookies(
      i,
      _ ? null : l,
      this.allowSpecialUseDomain,
      (g, b) => {
        if (g) {
          o(g);
          return;
        }
        if (b == null) {
          o(null, []);
          return;
        }
        b = b.filter(f), "sort" in a && a.sort !== !1 && (b = b.sort(xn));
        const x = /* @__PURE__ */ new Date();
        for (const y of b)
          y.lastAccessed = x;
        o(null, b);
      }
    ), n.promise;
  }
  /**
   * Synchronously retrieve the list of cookies that can be sent in a Cookie header for the
   * current URL.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   *
   * @remarks
   * - The array of cookies returned will be sorted according to {@link cookieCompare}.
   *
   * - The {@link Cookie.lastAccessed} property will be updated on all returned cookies.
   *
   * @param url - The domain to store the cookie with.
   * @param options - Configuration settings to use when retrieving the cookies.
   */
  getCookiesSync(e, a) {
    return this.callSync(this.getCookies.bind(this, e, a)) ?? [];
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  getCookieString(e, a, s) {
    typeof a == "function" && (s = a, a = void 0);
    const n = le(s), o = function(r, i) {
      r ? n.callback(r) : n.callback(
        null,
        i?.sort(xn).map((l) => l.cookieString()).join("; ")
      );
    };
    return this.getCookies(e, a, o), n.promise;
  }
  /**
   * Synchronous version of `.getCookieString()`. Accepts the same options as `.getCookies()` but returns a string suitable for a
   * `Cookie` header rather than an Array.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   *
   * @param url - The domain to store the cookie with.
   * @param options - Configuration settings to use when retrieving the cookies.
   */
  getCookieStringSync(e, a) {
    return this.callSync(
      a ? this.getCookieString.bind(this, e, a) : this.getCookieString.bind(this, e)
    ) ?? "";
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  getSetCookieStrings(e, a, s) {
    typeof a == "function" && (s = a, a = void 0);
    const n = le(
      s
    ), o = function(r, i) {
      r ? n.callback(r) : n.callback(
        null,
        i?.map((l) => l.toString())
      );
    };
    return this.getCookies(e, a, o), n.promise;
  }
  /**
   * Synchronous version of `.getSetCookieStrings()`. Returns an array of strings suitable for `Set-Cookie` headers.
   * Accepts the same options as `.getCookies()`.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   *
   * @param url - The domain to store the cookie with.
   * @param options - Configuration settings to use when retrieving the cookies.
   */
  getSetCookieStringsSync(e, a = {}) {
    return this.callSync(this.getSetCookieStrings.bind(this, e, a)) ?? [];
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  serialize(e) {
    const a = le(e);
    let s = this.store.constructor.name;
    sa(s) && (s = null);
    const n = {
      // The version of tough-cookie that serialized this jar. Generally a good
      // practice since future versions can make data import decisions based on
      // known past behavior. When/if this matters, use `semver`.
      version: `tough-cookie@${Sc}`,
      // add the store type, to make humans happy:
      storeType: s,
      // CookieJar configuration:
      rejectPublicSuffixes: this.rejectPublicSuffixes,
      enableLooseMode: this.enableLooseMode,
      allowSpecialUseDomain: this.allowSpecialUseDomain,
      enforceSecureOriginOnStorage: this.enforceSecureOriginOnStorage,
      prefixSecurity: Vt(this.prefixSecurity),
      // this gets filled from getAllCookies:
      cookies: []
    };
    return typeof this.store.getAllCookies != "function" ? a.reject(
      new Error(
        "store does not support getAllCookies and cannot be serialized"
      )
    ) : (this.store.getAllCookies((o, r) => {
      if (o) {
        a.callback(o);
        return;
      }
      if (r == null) {
        a.callback(null, n);
        return;
      }
      n.cookies = r.map((i) => {
        const l = i.toJSON();
        return delete l.creationIndex, l;
      }), a.callback(null, n);
    }), a.promise);
  }
  /**
   * Serialize the CookieJar if the underlying store supports `.getAllCookies`.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   */
  serializeSync() {
    return this.callSync((e) => {
      this.serialize(e);
    });
  }
  /**
   * Alias of {@link CookieJar.serializeSync}. Allows the cookie to be serialized
   * with `JSON.stringify(cookieJar)`.
   */
  toJSON() {
    return this.serializeSync();
  }
  /**
   * Use the class method CookieJar.deserialize instead of calling this directly
   * @internal
   */
  _importCookies(e, a) {
    let s;
    if (e && typeof e == "object" && Tt("cookies", e) && Array.isArray(e.cookies) && (s = e.cookies), !s) {
      a(new Error("serialized jar has no cookies array"), void 0);
      return;
    }
    s = s.slice();
    const n = (o) => {
      if (o) {
        a(o, void 0);
        return;
      }
      if (Array.isArray(s)) {
        if (!s.length) {
          a(o, this);
          return;
        }
        let r;
        try {
          r = pe.fromJSON(s.shift());
        } catch (i) {
          a(i instanceof Error ? i : new Error(), void 0);
          return;
        }
        if (r === void 0) {
          n(null);
          return;
        }
        this.store.putCookie(r, n);
      }
    };
    n(null);
  }
  /**
   * @internal
   */
  _importCookiesSync(e) {
    this.callSync(this._importCookies.bind(this, e));
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  clone(e, a) {
    typeof e == "function" && (a = e, e = void 0);
    const s = le(a), n = s.callback;
    return this.serialize((o, r) => o ? s.reject(o) : Pt.deserialize(r ?? "", e, n)), s.promise;
  }
  /**
   * @internal
   */
  _cloneSync(e) {
    const a = e && typeof e != "function" ? this.clone.bind(this, e) : this.clone.bind(this);
    return this.callSync((s) => {
      a(s);
    });
  }
  /**
   * Produces a deep clone of this CookieJar. Modifications to the original do
   * not affect the clone, and vice versa.
   *
   * <strong>Note</strong>: Only works if both the configured Store and destination
   * Store are synchronous.
   *
   * @remarks
   * - When no {@link Store} is provided, a new {@link MemoryCookieStore} will be used.
   *
   * - Transferring between store types is supported so long as the source
   *     implements `.getAllCookies()` and the destination implements `.putCookie()`.
   *
   * @param newStore - The target {@link Store} to clone cookies into.
   */
  cloneSync(e) {
    if (!e)
      return this._cloneSync();
    if (!e.synchronous)
      throw new Error(
        "CookieJar clone destination store is not synchronous; use async API instead."
      );
    return this._cloneSync(e);
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  removeAllCookies(e) {
    const a = le(e), s = a.callback, n = this.store;
    return typeof n.removeAllCookies == "function" && n.removeAllCookies !== Uo.prototype.removeAllCookies ? (n.removeAllCookies(s), a.promise) : (n.getAllCookies((o, r) => {
      if (o) {
        s(o);
        return;
      }
      if (r || (r = []), r.length === 0) {
        s(null, void 0);
        return;
      }
      let i = 0;
      const l = [], c = function(d) {
        if (d && l.push(d), i++, i === r.length) {
          l[0] ? s(l[0]) : s(null, void 0);
          return;
        }
      };
      r.forEach((u) => {
        n.removeCookie(
          u.domain,
          u.path,
          u.key,
          c
        );
      });
    }), a.promise);
  }
  /**
   * Removes all cookies from the CookieJar.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   *
   * @remarks
   * - This is a new backwards-compatible feature of tough-cookie version 2.5,
   *     so not all Stores will implement it efficiently. For Stores that do not
   *     implement `removeAllCookies`, the fallback is to call `removeCookie` after
   *     `getAllCookies`.
   *
   * - If `getAllCookies` fails or isn't implemented in the Store, an error is returned.
   *
   * - If one or more of the `removeCookie` calls fail, only the first error is returned.
   */
  removeAllCookiesSync() {
    this.callSync((e) => {
      this.removeAllCookies(e);
    });
  }
  /**
   * @internal No doc because this is the overload implementation
   */
  static deserialize(e, a, s) {
    typeof a == "function" && (s = a, a = void 0);
    const n = le(s);
    let o;
    if (typeof e == "string")
      try {
        o = JSON.parse(e);
      } catch (u) {
        return n.reject(u instanceof Error ? u : new Error());
      }
    else
      o = e;
    const r = (u) => o && typeof o == "object" && Tt(u, o) ? o[u] : void 0, i = (u) => {
      const d = r(u);
      return typeof d == "boolean" ? d : void 0;
    }, l = (u) => {
      const d = r(u);
      return typeof d == "string" ? d : void 0;
    }, c = new Pt(a, {
      rejectPublicSuffixes: i("rejectPublicSuffixes"),
      looseMode: i("enableLooseMode"),
      allowSpecialUseDomain: i("allowSpecialUseDomain"),
      enforceSecureOriginOnStorage: i(
        "enforceSecureOriginOnStorage"
      ),
      prefixSecurity: Vt(
        l("prefixSecurity") ?? "silent"
      )
    });
    return c._importCookies(o, (u) => {
      if (u) {
        n.callback(u);
        return;
      }
      n.callback(null, c);
    }), n.promise;
  }
  /**
   * A new CookieJar is created and the serialized {@link Cookie} values are added to
   * the underlying store. Each {@link Cookie} is added via `store.putCookie(...)` in
   * the order in which they appear in the serialization.
   *
   * <strong>Note</strong>: Only works if the configured Store is also synchronous.
   *
   * @remarks
   * - When no {@link Store} is provided, a new {@link MemoryCookieStore} will be used.
   *
   * - As a convenience, if `strOrObj` is a string, it is passed through `JSON.parse` first.
   *
   * @param strOrObj - A JSON string or object representing the deserialized cookies.
   * @param store - The underlying store to persist the deserialized cookies into.
   */
  static deserializeSync(e, a) {
    const s = typeof e == "string" ? JSON.parse(e) : e, n = (l) => s && typeof s == "object" && Tt(l, s) ? s[l] : void 0, o = (l) => {
      const c = n(l);
      return typeof c == "boolean" ? c : void 0;
    }, r = (l) => {
      const c = n(l);
      return typeof c == "string" ? c : void 0;
    }, i = new Pt(a, {
      rejectPublicSuffixes: o("rejectPublicSuffixes"),
      looseMode: o("enableLooseMode"),
      allowSpecialUseDomain: o("allowSpecialUseDomain"),
      enforceSecureOriginOnStorage: o(
        "enforceSecureOriginOnStorage"
      ),
      prefixSecurity: Vt(
        r("prefixSecurity") ?? "silent"
      )
    });
    if (!i.store.synchronous)
      throw new Error(
        "CookieJar store is not synchronous; use async API instead."
      );
    return i._importCookiesSync(s), i;
  }
  /**
   * Alias of {@link CookieJar.deserializeSync}.
   *
   * @remarks
   * - When no {@link Store} is provided, a new {@link MemoryCookieStore} will be used.
   *
   * - As a convenience, if `strOrObj` is a string, it is passed through `JSON.parse` first.
   *
   * @param jsonString - A JSON string or object representing the deserialized cookies.
   * @param store - The underlying store to persist the deserialized cookies into.
   */
  static fromJSON(e, a) {
    return Pt.deserializeSync(e, a);
  }
};
/*!
 * Copyright (c) 2015-2020, Salesforce.com, Inc.
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 * this list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 * this list of conditions and the following disclaimer in the documentation
 * and/or other materials provided with the distribution.
 *
 * 3. Neither the name of Salesforce.com nor the names of its contributors may
 * be used to endorse or promote products derived from this software without
 * specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 */
function Xc(t) {
  try {
    return JSON.parse(t);
  } catch {
    return;
  }
}
class Zc {
  #e = "__msw-cookie-store__";
  #t;
  #a;
  constructor() {
    mo() || ae(
      typeof localStorage < "u",
      "Failed to create a CookieStore: `localStorage` is not available in this environment. This is likely an issue with your environment, which has been detected as browser (or browser-like) environment and must implement global browser APIs correctly."
    ), this.#a = new Fo(), this.#a.idx = this.getCookieStoreIndex(), this.#t = new Qc(this.#a);
  }
  getCookies(e) {
    return this.#t.getCookiesSync(e);
  }
  async setCookie(e, a) {
    await this.#t.setCookie(e, a), this.persist();
  }
  getCookieStoreIndex() {
    if (typeof localStorage > "u" || typeof localStorage.getItem != "function")
      return {};
    const e = localStorage.getItem(this.#e);
    if (e == null)
      return {};
    const a = Xc(e);
    if (a == null)
      return {};
    const s = {};
    for (const n of a) {
      const o = pe.fromJSON(n);
      o != null && o.domain != null && o.path != null && (s[o.domain] ||= {}, s[o.domain][o.path] ||= {}, s[o.domain][o.path][o.key] = o);
    }
    return s;
  }
  persist() {
    if (typeof localStorage > "u" || typeof localStorage.setItem != "function")
      return;
    const e = [], { idx: a } = this.#a;
    for (const s in a)
      for (const n in a[s])
        for (const o in a[s][n])
          e.push(a[s][n][o].toJSON());
    localStorage.setItem(this.#e, JSON.stringify(e));
  }
}
const Go = new Zc();
async function el(t, e) {
  const a = To(e);
  a && await Go.setCookie(a, t.url);
}
const tl = "x-msw-intention";
function al(t) {
  return !!t.headers.get("accept")?.includes("msw/passthrough");
}
function sl(t) {
  return t.status === 302 && t.headers.get(tl) === "passthrough";
}
function nl(t) {
  const e = t.headers.get("accept");
  if (e) {
    const a = e.replace(/(,\s+)?msw\/passthrough/, "");
    a ? t.headers.set("accept", a) : t.headers.delete("accept");
  }
}
function ol(t) {
  for (var e = [], a = 0; a < t.length; ) {
    var s = t[a];
    if (s === "*" || s === "+" || s === "?") {
      e.push({ type: "MODIFIER", index: a, value: t[a++] });
      continue;
    }
    if (s === "\\") {
      e.push({ type: "ESCAPED_CHAR", index: a++, value: t[a++] });
      continue;
    }
    if (s === "{") {
      e.push({ type: "OPEN", index: a, value: t[a++] });
      continue;
    }
    if (s === "}") {
      e.push({ type: "CLOSE", index: a, value: t[a++] });
      continue;
    }
    if (s === ":") {
      for (var n = "", o = a + 1; o < t.length; ) {
        var r = t.charCodeAt(o);
        if (
          // `0-9`
          r >= 48 && r <= 57 || // `A-Z`
          r >= 65 && r <= 90 || // `a-z`
          r >= 97 && r <= 122 || // `_`
          r === 95
        ) {
          n += t[o++];
          continue;
        }
        break;
      }
      if (!n)
        throw new TypeError("Missing parameter name at ".concat(a));
      e.push({ type: "NAME", index: a, value: n }), a = o;
      continue;
    }
    if (s === "(") {
      var i = 1, l = "", o = a + 1;
      if (t[o] === "?")
        throw new TypeError('Pattern cannot start with "?" at '.concat(o));
      for (; o < t.length; ) {
        if (t[o] === "\\") {
          l += t[o++] + t[o++];
          continue;
        }
        if (t[o] === ")") {
          if (i--, i === 0) {
            o++;
            break;
          }
        } else if (t[o] === "(" && (i++, t[o + 1] !== "?"))
          throw new TypeError("Capturing groups are not allowed at ".concat(o));
        l += t[o++];
      }
      if (i)
        throw new TypeError("Unbalanced pattern at ".concat(a));
      if (!l)
        throw new TypeError("Missing pattern at ".concat(a));
      e.push({ type: "PATTERN", index: a, value: l }), a = o;
      continue;
    }
    e.push({ type: "CHAR", index: a, value: t[a++] });
  }
  return e.push({ type: "END", index: a, value: "" }), e;
}
function rl(t, e) {
  e === void 0 && (e = {});
  for (var a = ol(t), s = e.prefixes, n = s === void 0 ? "./" : s, o = e.delimiter, r = o === void 0 ? "/#?" : o, i = [], l = 0, c = 0, u = "", d = function(z) {
    if (c < a.length && a[c].type === z)
      return a[c++].value;
  }, p = function(z) {
    var $ = d(z);
    if ($ !== void 0)
      return $;
    var X = a[c], H = X.type, Z = X.index;
    throw new TypeError("Unexpected ".concat(H, " at ").concat(Z, ", expected ").concat(z));
  }, h = function() {
    for (var z = "", $; $ = d("CHAR") || d("ESCAPED_CHAR"); )
      z += $;
    return z;
  }, _ = function(z) {
    for (var $ = 0, X = r; $ < X.length; $++) {
      var H = X[$];
      if (z.indexOf(H) > -1)
        return !0;
    }
    return !1;
  }, C = function(z) {
    var $ = i[i.length - 1], X = z || ($ && typeof $ == "string" ? $ : "");
    if ($ && !X)
      throw new TypeError('Must have text between two parameters, missing text after "'.concat($.name, '"'));
    return !X || _(X) ? "[^".concat(Ge(r), "]+?") : "(?:(?!".concat(Ge(X), ")[^").concat(Ge(r), "])+?");
  }; c < a.length; ) {
    var f = d("CHAR"), g = d("NAME"), b = d("PATTERN");
    if (g || b) {
      var x = f || "";
      n.indexOf(x) === -1 && (u += x, x = ""), u && (i.push(u), u = ""), i.push({
        name: g || l++,
        prefix: x,
        suffix: "",
        pattern: b || C(x),
        modifier: d("MODIFIER") || ""
      });
      continue;
    }
    var y = f || d("ESCAPED_CHAR");
    if (y) {
      u += y;
      continue;
    }
    u && (i.push(u), u = "");
    var P = d("OPEN");
    if (P) {
      var x = h(), q = d("NAME") || "", L = d("PATTERN") || "", D = h();
      p("CLOSE"), i.push({
        name: q || (L ? l++ : ""),
        pattern: q && !L ? C(x) : L,
        prefix: x,
        suffix: D,
        modifier: d("MODIFIER") || ""
      });
      continue;
    }
    p("END");
  }
  return i;
}
function il(t, e) {
  var a = [], s = Vo(t, a, e);
  return cl(s, a, e);
}
function cl(t, e, a) {
  a === void 0 && (a = {});
  var s = a.decode, n = s === void 0 ? function(o) {
    return o;
  } : s;
  return function(o) {
    var r = t.exec(o);
    if (!r)
      return !1;
    for (var i = r[0], l = r.index, c = /* @__PURE__ */ Object.create(null), u = function(p) {
      if (r[p] === void 0)
        return "continue";
      var h = e[p - 1];
      h.modifier === "*" || h.modifier === "+" ? c[h.name] = r[p].split(h.prefix + h.suffix).map(function(_) {
        return n(_, h);
      }) : c[h.name] = n(r[p], h);
    }, d = 1; d < r.length; d++)
      u(d);
    return { path: i, index: l, params: c };
  };
}
function Ge(t) {
  return t.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
function Ko(t) {
  return t && t.sensitive ? "" : "i";
}
function ll(t, e) {
  if (!e)
    return t;
  for (var a = /\((?:\?<(.*?)>)?(?!\?)/g, s = 0, n = a.exec(t.source); n; )
    e.push({
      // Use parenthesized substring match if available, index otherwise
      name: n[1] || s++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    }), n = a.exec(t.source);
  return t;
}
function ul(t, e, a) {
  var s = t.map(function(n) {
    return Vo(n, e, a).source;
  });
  return new RegExp("(?:".concat(s.join("|"), ")"), Ko(a));
}
function dl(t, e, a) {
  return hl(rl(t, a), e, a);
}
function hl(t, e, a) {
  a === void 0 && (a = {});
  for (var s = a.strict, n = s === void 0 ? !1 : s, o = a.start, r = o === void 0 ? !0 : o, i = a.end, l = i === void 0 ? !0 : i, c = a.encode, u = c === void 0 ? function($) {
    return $;
  } : c, d = a.delimiter, p = d === void 0 ? "/#?" : d, h = a.endsWith, _ = h === void 0 ? "" : h, C = "[".concat(Ge(_), "]|$"), f = "[".concat(Ge(p), "]"), g = r ? "^" : "", b = 0, x = t; b < x.length; b++) {
    var y = x[b];
    if (typeof y == "string")
      g += Ge(u(y));
    else {
      var P = Ge(u(y.prefix)), q = Ge(u(y.suffix));
      if (y.pattern)
        if (e && e.push(y), P || q)
          if (y.modifier === "+" || y.modifier === "*") {
            var L = y.modifier === "*" ? "?" : "";
            g += "(?:".concat(P, "((?:").concat(y.pattern, ")(?:").concat(q).concat(P, "(?:").concat(y.pattern, "))*)").concat(q, ")").concat(L);
          } else
            g += "(?:".concat(P, "(").concat(y.pattern, ")").concat(q, ")").concat(y.modifier);
        else {
          if (y.modifier === "+" || y.modifier === "*")
            throw new TypeError('Can not repeat "'.concat(y.name, '" without a prefix and suffix'));
          g += "(".concat(y.pattern, ")").concat(y.modifier);
        }
      else
        g += "(?:".concat(P).concat(q, ")").concat(y.modifier);
    }
  }
  if (l)
    n || (g += "".concat(f, "?")), g += a.endsWith ? "(?=".concat(C, ")") : "$";
  else {
    var D = t[t.length - 1], z = typeof D == "string" ? f.indexOf(D[D.length - 1]) > -1 : D === void 0;
    n || (g += "(?:".concat(f, "(?=").concat(C, "))?")), z || (g += "(?=".concat(f, "|").concat(C, ")"));
  }
  return new RegExp(g, Ko(a));
}
function Vo(t, e, a) {
  return t instanceof RegExp ? ll(t, e) : Array.isArray(t) ? ul(t, e, a) : dl(t, e, a);
}
const pl = /[?|#].*$/g;
function Yo(t) {
  return t.endsWith("?") ? t : t.replace(pl, "");
}
function ml(t) {
  return /^([a-z][a-z\d+\-.]*:)?\/\//i.test(t);
}
function fl(t, e) {
  if (ml(t) || t.startsWith("*"))
    return t;
  const a = e || typeof location < "u" && location.href;
  return a ? (
    // Encode and decode the path to preserve escaped characters.
    decodeURI(new URL(encodeURI(t), a).href)
  ) : t;
}
function gl(t, e) {
  if (t instanceof RegExp)
    return t;
  const a = fl(t, e);
  return Yo(a);
}
function yl(t) {
  return t.replace(
    /([:a-zA-Z_-]*)(\*{1,2})+/g,
    (e, a, s) => {
      const n = "(.*)";
      return a ? a.startsWith(":") ? `${a}${s}` : `${a}${n}` : n;
    }
  ).replace(/([^/])(:)(?=(?:\d+|\(\.\*\))(?=\/|$))/, "$1\\$2").replace(/^([^/]+)(:)(?=\/\/)/, "$1\\$2");
}
function _l(t, e, a) {
  const s = gl(e, a), n = typeof s == "string" ? yl(s) : s, o = Ci(t), r = il(n, { decode: decodeURIComponent })(o), i = r && r.params || {};
  return {
    matches: r !== !1,
    params: i
  };
}
function kl(t) {
  const e = /* @__PURE__ */ new Date();
  return `${e.getHours().toString().padStart(2, "0")}:${e.getMinutes().toString().padStart(2, "0")}:${e.getSeconds().toString().padStart(2, "0")}`;
}
function bl(t) {
  return t != null && typeof t == "object" && !Array.isArray(t);
}
const vl = /* @__PURE__ */ Symbol("kConnect"), wl = /* @__PURE__ */ Symbol("kAutoConnect"), xl = /* @__PURE__ */ Symbol("kSiblingHandlers");
function Sl(t) {
  return Reflect.get(t, xl) || [];
}
function Da(t) {
  const e = {}, a = (s, n) => {
    const o = e[s] ||= [];
    o.includes(n) || o.push(n);
  };
  for (const s of t) {
    a(s.kind, s);
    for (const n of Sl(s))
      a(n.kind, n);
  }
  return e;
}
class Jo {
  getInitialState(e) {
    ae(
      this.#e(e),
      Q.formatMessage(
        "Failed to apply given request handlers: invalid input. Did you forget to spread the request handlers Array?"
      )
    );
    const a = Da(e);
    return {
      initialHandlers: a,
      handlers: { ...a }
    };
  }
  currentHandlers() {
    return Object.values(this.getState().handlers).flat().filter((e) => e != null);
  }
  getHandlersByKind(e) {
    return this.getState().handlers[e] || [];
  }
  use(e) {
    if (ae(
      this.#e(e),
      Q.formatMessage(
        '[MSW] Failed to call "use()" with the given request handlers: invalid input. Did you forget to spread the array of request handlers?'
      )
    ), e.length === 0)
      return;
    const { handlers: a } = this.getState(), s = Da(e);
    for (const n in s) {
      const o = s[n], r = a[n];
      a[n] = r ? [...o, ...r] : o;
    }
    this.setState({ handlers: a });
  }
  reset(e) {
    ae(
      e.length > 0 ? this.#e(e) : !0,
      Q.formatMessage(
        "Failed to replace initial handlers during reset: invalid handlers. Did you forget to spread the handlers array?"
      )
    );
    for (const n of this.currentHandlers())
      "reset" in n && n.reset();
    const { initialHandlers: a } = this.getState();
    if (e.length === 0) {
      this.setState({
        handlers: { ...a }
      });
      return;
    }
    const s = Da(e);
    this.setState({
      initialHandlers: s,
      handlers: { ...s }
    });
  }
  restore() {
    for (const e of this.currentHandlers())
      "restore" in e && e.restore();
  }
  #e(e) {
    return e.every((a) => !Array.isArray(a));
  }
}
class Cl extends Jo {
  #e;
  #t;
  constructor(e) {
    super();
    const a = this.getInitialState(e);
    this.#t = a.initialHandlers, this.#e = a.handlers;
  }
  getState() {
    return {
      initialHandlers: this.#t,
      handlers: this.#e
    };
  }
  setState(e) {
    e.initialHandlers && (this.#t = e.initialHandlers), e.handlers && (this.#e = e.handlers);
  }
}
class Oe extends gt {
  requestId;
  request;
  constructor(e, a) {
    super(e, {}), this.requestId = a.requestId, this.request = a.request;
  }
}
class Qo extends gt {
  requestId;
  request;
  response;
  constructor(e, a) {
    super(e, {}), this.requestId = a.requestId, this.request = a.request, this.response = a.response;
  }
}
class El extends gt {
  error;
  requestId;
  request;
  constructor(e, a) {
    super(e, {}), this.error = a.error, this.requestId = a.requestId, this.request = a.request;
  }
}
class Sa extends po {
  constructor(e) {
    const a = e.id || ko();
    super("http", { id: a, request: e.request });
  }
  getHandlers(e) {
    return e.getHandlersByKind("request");
  }
  async getUnhandledMessage() {
    const { request: e } = this.data, a = new URL(e.url), s = wo(a) + a.search, n = e.body == null ? null : await e.clone().text();
    return `intercepted a request without a matching request handler:${`

  • ${e.method} ${s}

${n ? `  • Request body: ${n}

` : ""}`}If you still wish to intercept this unhandled request, please create a request handler for it.
Read more: https://mswjs.io/docs/http/intercepting-requests`;
  }
  async resolve(e, a, s) {
    const { id: n, request: o } = this.data, r = s?.quiet ? null : o.clone();
    if (this.events.emit(new Oe("request:start", { requestId: n, request: o })), al(o))
      return this.events.emit(new Oe("request:end", { requestId: n, request: o })), this.passthrough(), null;
    const [i, l] = await ii(() => Qi({
      requestId: n,
      request: o,
      handlers: e,
      resolutionContext: {
        baseUrl: s?.baseUrl?.toString(),
        quiet: s?.quiet
      }
    }));
    if (i != null)
      return this.events.emit(
        new El("unhandledException", {
          error: i,
          requestId: n,
          request: o
        })
      ) || (console.error(i), Q.error(
        'Encountered an unhandled exception during the handler lookup for "%s %s". Please see the original error above.',
        o.method,
        o.url
      )), this.errorWith(i), null;
    if (l == null)
      return this.events.emit(
        new Oe("request:unhandled", {
          requestId: n,
          request: o
        })
      ), await ha(this, a).then(
        () => this.passthrough(),
        (h) => this.errorWith(h)
      ), this.events.emit(
        new Oe("request:end", {
          requestId: n,
          request: o
        })
      ), !1;
    const { response: c, handler: u, parsedResult: d } = l;
    if (this.events.emit(
      new Oe("request:match", {
        requestId: n,
        request: o
      })
    ), c == null)
      return this.events.emit(
        new Oe("request:end", {
          requestId: n,
          request: o
        })
      ), this.passthrough(), null;
    if (sl(c))
      return this.events.emit(
        new Oe("request:end", {
          requestId: n,
          request: o
        })
      ), this.passthrough(), null;
    const p = s?.quiet ? null : c.clone();
    return await el(o, c), this.respondWith(c), this.events.emit(
      new Oe("request:end", {
        requestId: n,
        request: o
      })
    ), s?.quiet || u.log({
      request: r,
      response: p,
      parsedResult: d
    }), !0;
  }
}
async function ha(t, e) {
  const a = async (n) => {
    if (n === "bypass")
      return;
    const o = await t.getUnhandledMessage();
    switch (n) {
      case "warn":
        return Q.warn("Warning: %s", o);
      case "error":
        return Q.error("Error: %s", o);
    }
  }, s = async (n) => {
    if (ae.as(
      Ka,
      n === "bypass" || n === "warn" || n === "error",
      /**
       * @fixme Rename "onUnhandledRequest" to "onUnhandledFrame" in the error message
       * with the next major release.
       */
      Q.formatMessage(
        'Failed to react to an unhandled network frame: unknown strategy "%s". Please provide one of the supported strategies ("bypass", "warn", "error") or a custom callback function as the value of the "onUnhandledRequest" option.',
        n
      )
    ), n !== "bypass" && (await a(n), n === "error"))
      return Promise.reject(
        new Ka(
          Q.formatMessage(
            'Cannot bypass a request when using the "error" strategy for the "onUnhandledRequest" option.'
          )
        )
      );
  };
  if (typeof e == "function")
    return e({
      frame: t,
      defaults: {
        warn: a.bind(null, "warn"),
        /**
         * @note The defaults only print the corresponding messages now.
         * They do not affect the frame resolution (e.g. do not error the frame).
         * That is only for backward compatibility reasons. In the future, these should
         * be an alias to `applyStrategy.bind(null, 'error')` instead.
         */
        error: a.bind(null, "error")
      }
    });
  if (!(t instanceof Sa && si(t.data.request)))
    return s(e);
}
function Il(t) {
  const e = [...t];
  return Object.freeze(e), e;
}
class Al {
  subscriptions = [];
  dispose() {
    let e;
    const a = [];
    for (; e = this.subscriptions.shift(); )
      try {
        e();
      } catch (s) {
        s instanceof Error && a.push(s);
      }
    a.length > 0 && console.error(
      new AggregateError(
        a,
        Q.formatMessage(
          "Failed to dispose of some side effects. This is likely an issue with MSW, please report it on GitHub: https://github.com/mswjs/msw/issues"
        )
      )
    );
  }
}
function Pn(t) {
  const e = [];
  for (const a of t)
    a instanceof Promise && e.push(a);
  if (e.length > 0)
    return Promise.all(e).then(() => {
    });
}
var cs = /* @__PURE__ */ ((t) => (t[t.DISABLED = 0] = "DISABLED", t[t.ENABLED = 1] = "ENABLED", t))(cs || {});
function Pl(t) {
  let e = 0;
  const a = new _s(), s = new Al(), n = (i) => i instanceof Jo ? i : new Cl(i || []);
  let o = {
    ...t
  }, r = n(o.handlers);
  return {
    get readyState() {
      return e;
    },
    events: a,
    configure(i) {
      ae(
        e === 0,
        'Failed to call "configure()" on the network: cannot configure an already enabled network.'
      ), i.handlers && !Object.is(i.handlers, o.handlers) && (r = n(i.handlers)), o = {
        ...o,
        ...i
      };
    },
    enable() {
      ae(
        e === 0,
        'Failed to call "enable" on the network: already enabled'
      ), e = 1;
      const i = { active: !0 };
      s.subscriptions.push(() => {
        i.active = !1;
      });
      const l = o.sources.map((c) => (ks.prototype.disable.call(c), c.on("frame", async ({ frame: u }) => {
        u.events.on("*", (p) => {
          i.active && a.emit(p);
        });
        const d = u.getHandlers(r);
        await u.resolve(
          d,
          o.onUnhandledFrame || "warn",
          o.context
        );
      }), c.enable()));
      return Pn(l);
    },
    disable() {
      return ae(
        e === 1,
        'Failed to call "disable" on the network: already disabled'
      ), e = 0, s.dispose(), Pn(
        o.sources.map((i) => i.disable())
      );
    },
    use(...i) {
      r.use(i);
    },
    resetHandlers(...i) {
      r.reset(i);
    },
    restoreHandlers() {
      r.restore();
    },
    listHandlers() {
      return Il(r.currentHandlers());
    }
  };
}
async function jl(t, e, ...a) {
  const s = t.listeners(e);
  if (s.length !== 0)
    for (const n of s) await n.apply(t, a);
}
var Tl = class {
  #e = /* @__PURE__ */ new Map();
  applyPatch(e, a, s) {
    const n = this.#e.get(e);
    ae(!n?.has(a), `Failed to replace a global value at "${String(a)}": already replaced.`);
    const o = Xo(e, a);
    if (typeof o > "u")
      return console.warn(`Failed to replace a global value at "${String(a)}": not a global value.`), () => {
      };
    if (o.descriptor.configurable) Object.defineProperty(e, a, {
      value: s(e[a]),
      enumerable: !0,
      configurable: !0
    });
    else if (o.descriptor.writable) e[a] = s(e[a]);
    else throw new Error(`Failed to patch a non-configurable non-writable property "${a.toString()}"`);
    const r = () => {
      const i = this.#e.get(e);
      i?.has(a) && (o.owner === e ? Object.defineProperty(o.owner, a, o.descriptor) : Reflect.deleteProperty(e, a), i.delete(a), i.size === 0 && this.#e.delete(e));
    };
    return n ? n.set(a, r) : this.#e.set(e, /* @__PURE__ */ new Map([[a, r]])), r;
  }
  restoreAllPatches() {
    const e = [];
    for (const [, a] of this.#e) for (const [, s] of a) try {
      s();
    } catch (n) {
      if (n instanceof Error) e.push(n);
      else throw n;
    }
    if (e.length > 0) throw new AggregateError(e, "FOO!");
  }
};
const Ml = new Tl();
function Xo(t, e) {
  let a = t, s;
  for (; a; ) {
    if (s = Object.getOwnPropertyDescriptor(a, e), s) return {
      owner: a,
      descriptor: s
    };
    a = Object.getPrototypeOf(a);
  }
}
function ql(t) {
  const e = Xo(globalThis, t);
  if (typeof e > "u") return !1;
  const { descriptor: a } = e;
  return typeof a.get == "function" && typeof a.get() > "u" || typeof a.get > "u" && a.value == null ? !1 : typeof a.set > "u" && !a.configurable ? (console.error(`[MSW] Failed to apply interceptor: the global \`${t}\` property is non-configurable. This is likely an issue with your environment. If you are using a framework, please open an issue about this in their repository.`), !1) : !0;
}
function ie(t, e) {
  return Object.defineProperties(e, {
    target: {
      value: t,
      enumerable: !0,
      writable: !0
    },
    currentTarget: {
      value: t,
      enumerable: !0,
      writable: !0
    }
  }), e;
}
const ut = Symbol("kCancelable"), Ee = Symbol("kDefaultPrevented");
var Es = class extends MessageEvent {
  constructor(e, a) {
    super(e, a), this[ut] = !!a.cancelable, this[Ee] = !1;
  }
  get cancelable() {
    return this[ut];
  }
  set cancelable(e) {
    this[ut] = e;
  }
  get defaultPrevented() {
    return this[Ee];
  }
  set defaultPrevented(e) {
    this[Ee] = e;
  }
  preventDefault() {
    this.cancelable && !this[Ee] && (this[Ee] = !0);
  }
}, Ca = class extends Event {
  constructor(e, a = {}) {
    super(e, a), this.code = a.code === void 0 ? 0 : a.code, this.reason = a.reason === void 0 ? "" : a.reason, this.wasClean = a.wasClean === void 0 ? !1 : a.wasClean;
  }
}, jn = class extends Ca {
  constructor(e, a = {}) {
    super(e, a), this[ut] = !!a.cancelable, this[Ee] = !1;
  }
  get cancelable() {
    return this[ut];
  }
  set cancelable(e) {
    this[ut] = e;
  }
  get defaultPrevented() {
    return this[Ee];
  }
  set defaultPrevented(e) {
    this[Ee] = e;
  }
  preventDefault() {
    this.cancelable && !this[Ee] && (this[Ee] = !0);
  }
};
const xt = Symbol("kEmitter"), Yt = Symbol("kBoundListener");
var Rl = class {
  constructor(e, a) {
    this.socket = e, this.transport = a, this.id = ko(), this.url = new URL(e.url), this[xt] = new EventTarget(), this.transport.addEventListener("outgoing", (s) => {
      const n = ie(this.socket, new Es("message", {
        data: s.data,
        origin: s.origin,
        cancelable: !0
      }));
      this[xt].dispatchEvent(n), n.defaultPrevented && s.preventDefault();
    }), this.transport.addEventListener("close", (s) => {
      this[xt].dispatchEvent(ie(this.socket, new Ca("close", s)));
    });
  }
  /**
  * Listen for the outgoing events from the connected WebSocket client.
  */
  addEventListener(e, a, s) {
    if (!Reflect.has(a, Yt)) {
      const n = a.bind(this.socket);
      Object.defineProperty(a, Yt, {
        value: n,
        enumerable: !1,
        configurable: !1
      });
    }
    this[xt].addEventListener(e, Reflect.get(a, Yt), s);
  }
  /**
  * Removes the listener for the given event.
  */
  removeEventListener(e, a, s) {
    this[xt].removeEventListener(e, Reflect.get(a, Yt), s);
  }
  /**
  * Send data to the connected client.
  */
  send(e) {
    this.transport.send(e);
  }
  /**
  * Close the WebSocket connection.
  * @param {number} code A status code (see https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1).
  * @param {string} reason A custom connection close reason.
  */
  close(e, a) {
    this.transport.close(e, a);
  }
};
const Tn = "InvalidAccessError: close code out of user configurable range", pa = Symbol("kPassthroughPromise"), Zo = Symbol("kOnSend"), zt = Symbol("kClose");
var Ll = class extends EventTarget {
  static {
    this.CONNECTING = 0;
  }
  static {
    this.OPEN = 1;
  }
  static {
    this.CLOSING = 2;
  }
  static {
    this.CLOSED = 3;
  }
  constructor(e, a) {
    super(), this.CONNECTING = 0, this.OPEN = 1, this.CLOSING = 2, this.CLOSED = 3, this._onopen = null, this._onmessage = null, this._onerror = null, this._onclose = null, this.url = vo(e), this.protocol = "", this.extensions = "", this.binaryType = "blob", this.readyState = this.CONNECTING, this.bufferedAmount = 0, this[pa] = new wi(), queueMicrotask(async () => {
      await this[pa] || (this.protocol = typeof a == "string" ? a : Array.isArray(a) && a.length > 0 ? a[0] : "", this.readyState === this.CONNECTING && (this.readyState = this.OPEN, this.dispatchEvent(ie(this, new Event("open")))));
    });
  }
  set onopen(e) {
    this.removeEventListener("open", this._onopen), this._onopen = e, e !== null && this.addEventListener("open", e);
  }
  get onopen() {
    return this._onopen;
  }
  set onmessage(e) {
    this.removeEventListener("message", this._onmessage), this._onmessage = e, e !== null && this.addEventListener("message", e);
  }
  get onmessage() {
    return this._onmessage;
  }
  set onerror(e) {
    this.removeEventListener("error", this._onerror), this._onerror = e, e !== null && this.addEventListener("error", e);
  }
  get onerror() {
    return this._onerror;
  }
  set onclose(e) {
    this.removeEventListener("close", this._onclose), this._onclose = e, e !== null && this.addEventListener("close", e);
  }
  get onclose() {
    return this._onclose;
  }
  /**
  * @see https://websockets.spec.whatwg.org/#ref-for-dom-websocket-send%E2%91%A0
  */
  send(e) {
    if (this.readyState === this.CONNECTING)
      throw this.close(), new DOMException("InvalidStateError");
    this.readyState === this.CLOSING || this.readyState === this.CLOSED || (this.bufferedAmount += Ol(e), queueMicrotask(() => {
      this.bufferedAmount = 0, this[Zo]?.(e);
    }));
  }
  close(e = 1e3, a) {
    ae(e, Tn), ae(e === 1e3 || e >= 3e3 && e <= 4999, Tn), this[zt](e, a);
  }
  [zt](e = 1e3, a, s = !0) {
    this.readyState === this.CLOSING || this.readyState === this.CLOSED || (this.readyState = this.CLOSING, queueMicrotask(() => {
      this.readyState = this.CLOSED, this.dispatchEvent(ie(this, new Ca("close", {
        code: e,
        reason: a,
        wasClean: s
      }))), this._onopen = null, this._onmessage = null, this._onerror = null, this._onclose = null;
    }));
  }
  addEventListener(e, a, s) {
    return super.addEventListener(e, a, s);
  }
  removeEventListener(e, a, s) {
    return super.removeEventListener(e, a, s);
  }
};
function Ol(t) {
  return typeof t == "string" ? t.length : t instanceof Blob ? t.size : t.byteLength;
}
const ze = Symbol("kEmitter"), Jt = Symbol("kBoundListener"), $a = Symbol("kSend");
var zl = class {
  constructor(e, a, s) {
    this.client = e, this.transport = a, this.createConnection = s, this[ze] = new EventTarget(), this.mockCloseController = new AbortController(), this.realCloseController = new AbortController(), this.transport.addEventListener("outgoing", (n) => {
      typeof this.realWebSocket > "u" || queueMicrotask(() => {
        n.defaultPrevented || this[$a](n.data);
      });
    }), this.transport.addEventListener("incoming", this.handleIncomingMessage.bind(this));
  }
  /**
  * The `WebSocket` instance connected to the original server.
  * Accessing this before calling `server.connect()` will throw.
  */
  get socket() {
    return ae(this.realWebSocket, 'Cannot access "socket" on the original WebSocket server object: the connection is not open. Did you forget to call `server.connect()`?'), this.realWebSocket;
  }
  /**
  * Open connection to the original WebSocket server.
  */
  connect() {
    ae(!this.realWebSocket || this.realWebSocket.readyState !== WebSocket.OPEN, 'Failed to call "connect()" on the original WebSocket instance: the connection already open');
    const e = this.createConnection();
    e.binaryType = this.client.binaryType, e.addEventListener("open", (a) => {
      this[ze].dispatchEvent(ie(this.realWebSocket, new Event("open", a)));
    }, { once: !0 }), e.addEventListener("message", (a) => {
      this.transport.dispatchEvent(ie(this.realWebSocket, new MessageEvent("incoming", {
        data: a.data,
        origin: a.origin
      })));
    }), this.client.addEventListener("close", (a) => {
      this.handleMockClose(a);
    }, { signal: this.mockCloseController.signal }), e.addEventListener("close", (a) => {
      this.handleRealClose(a);
    }, { signal: this.realCloseController.signal }), e.addEventListener("error", () => {
      const a = ie(e, new Event("error", { cancelable: !0 }));
      this[ze].dispatchEvent(a), a.defaultPrevented || this.client.dispatchEvent(ie(this.client, new Event("error")));
    }), this.realWebSocket = e;
  }
  /**
  * Listen for the incoming events from the original WebSocket server.
  */
  addEventListener(e, a, s) {
    if (!Reflect.has(a, Jt)) {
      const n = a.bind(this.client);
      Object.defineProperty(a, Jt, {
        value: n,
        enumerable: !1
      });
    }
    this[ze].addEventListener(e, Reflect.get(a, Jt), s);
  }
  /**
  * Remove the listener for the given event.
  */
  removeEventListener(e, a, s) {
    this[ze].removeEventListener(e, Reflect.get(a, Jt), s);
  }
  /**
  * Send data to the original WebSocket server.
  * @example
  * server.send('hello')
  * server.send(new Blob(['hello']))
  * server.send(new TextEncoder().encode('hello'))
  */
  send(e) {
    this[$a](e);
  }
  [$a](e) {
    const { realWebSocket: a } = this;
    if (ae(a, 'Failed to call "server.send()" for "%s": the connection is not open. Did you forget to call "server.connect()"?', this.client.url), !(a.readyState === WebSocket.CLOSING || a.readyState === WebSocket.CLOSED)) {
      if (a.readyState === WebSocket.CONNECTING) {
        a.addEventListener("open", () => {
          a.send(e);
        }, { once: !0 });
        return;
      }
      a.send(e);
    }
  }
  /**
  * Close the actual server connection.
  */
  close() {
    const { realWebSocket: e } = this;
    ae(e, 'Failed to close server connection for "%s": the connection is not open. Did you forget to call "server.connect()"?', this.client.url), this.realCloseController.abort(), !(e.readyState === WebSocket.CLOSING || e.readyState === WebSocket.CLOSED) && (e.close(), queueMicrotask(() => {
      this[ze].dispatchEvent(ie(this.realWebSocket, new jn("close", {
        code: 1e3,
        cancelable: !0
      })));
    }));
  }
  handleIncomingMessage(e) {
    const a = ie(e.target, new Es("message", {
      data: e.data,
      origin: e.origin,
      cancelable: !0
    }));
    this[ze].dispatchEvent(a), a.defaultPrevented || this.client.dispatchEvent(ie(
      /**
      * @note Bind the forwarded original server events
      * to the mock WebSocket instance so it would
      * dispatch them straight away.
      */
      this.client,
      new MessageEvent("message", {
        data: e.data,
        origin: e.origin
      })
    ));
  }
  handleMockClose(e) {
    this.realWebSocket && this.realWebSocket.close();
  }
  handleRealClose(e) {
    this.mockCloseController.abort();
    const a = ie(this.realWebSocket, new jn("close", {
      code: e.code,
      reason: e.reason,
      wasClean: e.wasClean,
      cancelable: !0
    }));
    this[ze].dispatchEvent(a), a.defaultPrevented || this.client[zt](e.code, e.reason);
  }
}, Dl = class extends EventTarget {
  constructor(e) {
    super(), this.socket = e, this.socket.addEventListener("close", (a) => {
      this.dispatchEvent(ie(this.socket, new Ca("close", a)));
    }), this.socket[Zo] = (a) => {
      this.dispatchEvent(ie(this.socket, new Es("outgoing", {
        data: a,
        origin: this.socket.url,
        cancelable: !0
      })));
    };
  }
  addEventListener(e, a, s) {
    return super.addEventListener(e, a, s);
  }
  dispatchEvent(e) {
    return super.dispatchEvent(e);
  }
  send(e) {
    queueMicrotask(() => {
      if (this.socket.readyState === this.socket.CLOSING || this.socket.readyState === this.socket.CLOSED) return;
      const a = () => {
        this.socket.dispatchEvent(ie(
          /**
          * @note Setting this event's "target" to the
          * WebSocket override instance is important.
          * This way it can tell apart original incoming events
          * (must be forwarded to the transport) from the
          * mocked message events like the one below
          * (must be dispatched on the client instance).
          */
          this.socket,
          new MessageEvent("message", {
            data: e,
            origin: this.socket.url
          })
        ));
      };
      this.socket.readyState === this.socket.CONNECTING ? this.socket.addEventListener("open", () => {
        a();
      }, { once: !0 }) : a();
    });
  }
  close(e, a) {
    this.socket[zt](e, a);
  }
};
(class er extends _o {
  static {
    this.symbol = Symbol.for("websocket-interceptor");
  }
  constructor() {
    super(er.symbol);
  }
  checkEnvironment() {
    return ql("WebSocket");
  }
  setup() {
    const e = this.logger.extend("setup"), a = new Proxy(globalThis.WebSocket, { construct: (s, n, o) => {
      const [r, i] = n, l = () => Reflect.construct(s, n, o), c = new Ll(r, i), u = new Dl(c);
      return queueMicrotask(async () => {
        try {
          const d = new zl(c, u, l), p = this.emitter.listenerCount("connection") > 0;
          await jl(this.emitter, "connection", {
            client: new Rl(c, u),
            server: d,
            info: { protocols: i }
          }), p ? c[pa].resolve(!1) : (c[pa].resolve(!0), d.connect(), d.addEventListener("open", () => {
            c.dispatchEvent(ie(c, new Event("open"))), d.realWebSocket && (c.protocol = d.realWebSocket.protocol);
          }));
        } catch (d) {
          d instanceof Error && (c.dispatchEvent(new Event("error")), c.readyState !== WebSocket.CLOSING && c.readyState !== WebSocket.CLOSED && c[zt](1011, d.message, !1), console.error(d));
        }
      }), c;
    } });
    e.info("patching global WebSocket..."), this.subscriptions.push(Ml.applyPatch(globalThis, "WebSocket", () => a)), e.info("global WebSocket patched!", globalThis.WebSocket.name);
  }
});
class $l extends gt {
  url;
  protocols;
  constructor(e, a) {
    super(e, {}), this.url = a.url, this.protocols = a.protocols;
  }
}
class Nl extends gt {
  url;
  protocols;
  error;
  constructor(e, a) {
    super(e, {}), this.url = a.url, this.protocols = a.protocols, this.error = a.error;
  }
}
class tr extends po {
  constructor(e) {
    super("ws", {
      connection: e.connection
    });
  }
  getHandlers(e) {
    return e.getHandlersByKind("websocket");
  }
  async resolve(e, a, s) {
    const { connection: n } = this.data;
    if (this.events.emit(
      new $l("connection", {
        url: n.client.url,
        protocols: n.info.protocols
      })
    ), e.length === 0)
      return await ha(this, a).then(
        () => this.passthrough(),
        (r) => this.errorWith(r)
      ), !1;
    let o = !1;
    for (const r of e) {
      const i = await r.run(n, {
        baseUrl: s?.baseUrl?.toString(),
        /**
         * @note Do not emit the "connection" event when running the handler.
         * Use the run only to get the resolved connection object.
         */
        [wl]: !1
      });
      if (!i)
        continue;
      o = !0;
      const l = s?.quiet ? void 0 : r.log(n);
      try {
        r[vl](i) || l?.();
      } catch (c) {
        throw this.events.emit(
          new Nl("unhandledException", {
            error: c,
            url: n.client.url,
            protocols: n.info.protocols
          })
        ) || (console.error(c), Q.error(
          'Encountered an unhandled exception during the handler lookup for "%s". Please see the original error above.',
          n.client.url
        )), c;
      }
    }
    return o ? !0 : (await ha(this, a).then(
      () => this.passthrough(),
      (r) => this.errorWith(r)
    ), !1);
  }
  async getUnhandledMessage() {
    const { connection: e } = this.data;
    return `intercepted a WebSocket connection without a matching event handler:${`

  • ${e.client.url}

`}If you still wish to intercept this unhandled connection, please create an event handler for it.
Read more: https://mswjs.io/docs/websocket`;
  }
}
class ar extends ks {
  #e;
  #t;
  constructor(e) {
    super(), this.#e = new Si({
      name: "interceptor-source",
      interceptors: e.interceptors
    }), this.#t = /* @__PURE__ */ new Map();
  }
  enable() {
    this.#e.apply(), this.#e.on("request", this.#a.bind(this)).on("response", this.#n.bind(this)).on("connection", this.#s.bind(this));
  }
  disable() {
    super.disable(), this.#e.dispose(), this.#t.clear();
  }
  async #a({
    requestId: e,
    request: a,
    controller: s
  }) {
    const n = new Ul({
      id: e,
      request: a,
      controller: s
    });
    this.#t.set(e, n), await this.queue(n);
  }
  async #n({
    requestId: e,
    request: a,
    response: s,
    isMockedResponse: n
  }) {
    const o = this.#t.get(e);
    this.#t.delete(e), o != null && queueMicrotask(() => {
      try {
        o.events.emit(
          new Qo(
            n ? "response:mocked" : "response:bypass",
            {
              requestId: e,
              request: a,
              response: s
            }
          )
        );
      } finally {
        o.events.removeAllListeners();
      }
    });
  }
  async #s(e) {
    await this.queue(
      new Wl({
        connection: e
      })
    );
  }
}
class Ul extends Sa {
  #e;
  constructor(e) {
    super({
      id: e.id,
      request: e.request
    }), this.#e = e.controller;
  }
  passthrough() {
    nl(this.data.request);
  }
  respondWith(e) {
    e && this.#e.respondWith(e);
  }
  errorWith(e) {
    if (e instanceof Response)
      return this.respondWith(e);
    throw e instanceof Ka && this.#e.errorWith(e), e;
  }
}
class Wl extends tr {
  constructor(e) {
    super({ connection: e.connection }), e.connection.client.addEventListener(
      "close",
      () => {
        this.events.removeAllListeners();
      },
      {
        once: !0
      }
    );
  }
  errorWith(e) {
    if (e instanceof Error) {
      const { client: a } = this.data.connection, s = new Event("error");
      Object.defineProperty(s, "cause", {
        enumerable: !0,
        configurable: !1,
        value: e
      }), a.socket.dispatchEvent(s);
    }
  }
  passthrough() {
    this.data.connection.server.connect();
  }
}
function Fl(t) {
  return ({ frame: e, defaults: a }) => {
    const s = t();
    if (s != null) {
      if (typeof s == "function") {
        const n = e instanceof Sa ? e.data.request : e instanceof tr ? new Request(e.data.connection.client.url, {
          headers: {
            connection: "upgrade",
            upgrade: "websocket"
          }
        }) : null;
        return ae(
          n != null,
          'Failed to coerce a network frame to a legacy `onUnhandledRequest` strategy: unknown frame protocol "%s"',
          e.protocol
        ), s(n, {
          warning: a.warn,
          error: a.error
        });
      }
      return ha(e, s);
    }
  };
}
function Hl(t) {
  return {
    status: t.status,
    statusText: t.statusText,
    headers: Object.fromEntries(t.headers.entries())
  };
}
var Bl = /(%?)(%([sdijo]))/g;
function Gl(t, e) {
  switch (e) {
    case "s":
      return t;
    case "d":
    case "i":
      return Number(t);
    case "j":
      return JSON.stringify(t);
    case "o": {
      if (typeof t == "string")
        return t;
      const a = JSON.stringify(t);
      return a === "{}" || a === "[]" || /^\[object .+?\]$/.test(a) ? t : a;
    }
  }
}
function Ft(t, ...e) {
  if (e.length === 0)
    return t;
  let a = 0, s = t.replace(
    Bl,
    (n, o, r, i) => {
      const l = e[a], c = Gl(l, i);
      return o ? n : (a++, c);
    }
  );
  return a < e.length && (s += ` ${e.slice(a).join(" ")}`), s = s.replace(/%{2,2}/g, "%"), s;
}
var Kl = 2;
function Vl(t) {
  if (!t.stack)
    return;
  const e = t.stack.split(`
`);
  e.splice(1, Kl), t.stack = e.join(`
`);
}
var Yl = class extends Error {
  constructor(t, ...e) {
    super(t), this.message = t, this.name = "Invariant Violation", this.message = Ft(t, ...e), Vl(this);
  }
}, se = (t, e, ...a) => {
  if (!t)
    throw new Yl(e, ...a);
};
se.as = (t, e, a, ...s) => {
  if (!e) {
    const n = s.length === 0 ? a : Ft(a, ...s);
    let o;
    try {
      o = Reflect.construct(t, [
        n
      ]);
    } catch {
      o = t(n);
    }
    throw o;
  }
};
function Is() {
  if (typeof navigator < "u" && navigator.product === "ReactNative")
    return !0;
  if (typeof process < "u") {
    const t = process.type;
    return t === "renderer" || t === "worker" ? !1 : !!(process.versions && process.versions.node);
  }
  return !1;
}
var Jl = Object.defineProperty, Ql = (t, e) => {
  for (var a in e)
    Jl(t, a, { get: e[a], enumerable: !0 });
}, ls = {};
Ql(ls, {
  blue: () => Zl,
  gray: () => us,
  green: () => tu,
  red: () => eu,
  yellow: () => Xl
});
function Xl(t) {
  return `\x1B[33m${t}\x1B[0m`;
}
function Zl(t) {
  return `\x1B[34m${t}\x1B[0m`;
}
function us(t) {
  return `\x1B[90m${t}\x1B[0m`;
}
function eu(t) {
  return `\x1B[31m${t}\x1B[0m`;
}
function tu(t) {
  return `\x1B[32m${t}\x1B[0m`;
}
var Ea = Is(), sr = class {
  constructor(t) {
    this.name = t, this.prefix = `[${this.name}]`;
    const e = Mn("DEBUG"), a = Mn("LOG_LEVEL");
    e === "1" || e === "true" || typeof e < "u" && this.name.startsWith(e) ? (this.debug = St(a, "debug") ? we : this.debug, this.info = St(a, "info") ? we : this.info, this.success = St(a, "success") ? we : this.success, this.warning = St(a, "warning") ? we : this.warning, this.error = St(a, "error") ? we : this.error) : (this.info = we, this.success = we, this.warning = we, this.error = we, this.only = we);
  }
  prefix;
  extend(t) {
    return new sr(`${this.name}:${t}`);
  }
  /**
   * Print a debug message.
   * @example
   * logger.debug('no duplicates found, creating a document...')
   */
  debug(t, ...e) {
    this.logEntry({
      level: "debug",
      message: us(t),
      positionals: e,
      prefix: this.prefix,
      colors: {
        prefix: "gray"
      }
    });
  }
  /**
   * Print an info message.
   * @example
   * logger.info('start parsing...')
   */
  info(t, ...e) {
    this.logEntry({
      level: "info",
      message: t,
      positionals: e,
      prefix: this.prefix,
      colors: {
        prefix: "blue"
      }
    });
    const a = new au();
    return (s, ...n) => {
      a.measure(), this.logEntry({
        level: "info",
        message: `${s} ${us(`${a.deltaTime}ms`)}`,
        positionals: n,
        prefix: this.prefix,
        colors: {
          prefix: "blue"
        }
      });
    };
  }
  /**
   * Print a success message.
   * @example
   * logger.success('successfully created document')
   */
  success(t, ...e) {
    this.logEntry({
      level: "info",
      message: t,
      positionals: e,
      prefix: `✔ ${this.prefix}`,
      colors: {
        timestamp: "green",
        prefix: "green"
      }
    });
  }
  /**
   * Print a warning.
   * @example
   * logger.warning('found legacy document format')
   */
  warning(t, ...e) {
    this.logEntry({
      level: "warning",
      message: t,
      positionals: e,
      prefix: `⚠ ${this.prefix}`,
      colors: {
        timestamp: "yellow",
        prefix: "yellow"
      }
    });
  }
  /**
   * Print an error message.
   * @example
   * logger.error('something went wrong')
   */
  error(t, ...e) {
    this.logEntry({
      level: "error",
      message: t,
      positionals: e,
      prefix: `✖ ${this.prefix}`,
      colors: {
        timestamp: "red",
        prefix: "red"
      }
    });
  }
  /**
   * Execute the given callback only when the logging is enabled.
   * This is skipped in its entirety and has no runtime cost otherwise.
   * This executes regardless of the log level.
   * @example
   * logger.only(() => {
   *   logger.info('additional info')
   * })
   */
  only(t) {
    t();
  }
  createEntry(t, e) {
    return {
      timestamp: /* @__PURE__ */ new Date(),
      level: t,
      message: e
    };
  }
  logEntry(t) {
    const {
      level: e,
      message: a,
      prefix: s,
      colors: n,
      positionals: o = []
    } = t, r = this.createEntry(e, a), i = n?.timestamp || "gray", l = n?.prefix || "gray", c = {
      timestamp: ls[i],
      prefix: ls[l]
    };
    this.getWriter(e)(
      [c.timestamp(this.formatTimestamp(r.timestamp))].concat(s != null ? c.prefix(s) : []).concat(qn(a)).join(" "),
      ...o.map(qn)
    );
  }
  formatTimestamp(t) {
    return `${t.toLocaleTimeString(
      "en-GB"
    )}:${t.getMilliseconds()}`;
  }
  getWriter(t) {
    switch (t) {
      case "debug":
      case "success":
      case "info":
        return su;
      case "warning":
        return nu;
      case "error":
        return ou;
    }
  }
}, au = class {
  startTime;
  endTime;
  deltaTime;
  constructor() {
    this.startTime = performance.now();
  }
  measure() {
    this.endTime = performance.now();
    const t = this.endTime - this.startTime;
    this.deltaTime = t.toFixed(2);
  }
}, we = () => {
};
function su(t, ...e) {
  if (Ea) {
    process.stdout.write(Ft(t, ...e) + `
`);
    return;
  }
  console.log(t, ...e);
}
function nu(t, ...e) {
  if (Ea) {
    process.stderr.write(Ft(t, ...e) + `
`);
    return;
  }
  console.warn(t, ...e);
}
function ou(t, ...e) {
  if (Ea) {
    process.stderr.write(Ft(t, ...e) + `
`);
    return;
  }
  console.error(t, ...e);
}
function Mn(t) {
  return Ea ? process.env[t] : globalThis[t]?.toString();
}
function St(t, e) {
  return t !== void 0 && t !== e;
}
function qn(t) {
  return typeof t > "u" ? "undefined" : t === null ? "null" : typeof t == "string" ? t : typeof t == "object" ? JSON.stringify(t) : t.toString();
}
var ru = class extends Error {
  constructor(t, e, a) {
    super(
      `Possible EventEmitter memory leak detected. ${a} ${e.toString()} listeners added. Use emitter.setMaxListeners() to increase limit`
    ), this.emitter = t, this.type = e, this.count = a, this.name = "MaxListenersExceededWarning";
  }
}, nr = class {
  static listenerCount(t, e) {
    return t.listenerCount(e);
  }
  constructor() {
    this.events = /* @__PURE__ */ new Map(), this.maxListeners = nr.defaultMaxListeners, this.hasWarnedAboutPotentialMemoryLeak = !1;
  }
  _emitInternalEvent(t, e, a) {
    this.emit(
      t,
      e,
      a
    );
  }
  _getListeners(t) {
    return Array.prototype.concat.apply([], this.events.get(t)) || [];
  }
  _removeListener(t, e) {
    const a = t.indexOf(e);
    return a > -1 && t.splice(a, 1), [];
  }
  _wrapOnceListener(t, e) {
    const a = (...s) => (this.removeListener(t, a), e.apply(this, s));
    return Object.defineProperty(a, "name", { value: e.name }), a;
  }
  setMaxListeners(t) {
    return this.maxListeners = t, this;
  }
  /**
   * Returns the current max listener value for the `Emitter` which is
   * either set by `emitter.setMaxListeners(n)` or defaults to
   * `Emitter.defaultMaxListeners`.
   */
  getMaxListeners() {
    return this.maxListeners;
  }
  /**
   * Returns an array listing the events for which the emitter has registered listeners.
   * The values in the array will be strings or Symbols.
   */
  eventNames() {
    return Array.from(this.events.keys());
  }
  /**
   * Synchronously calls each of the listeners registered for the event named `eventName`,
   * in the order they were registered, passing the supplied arguments to each.
   * Returns `true` if the event has listeners, `false` otherwise.
   *
   * @example
   * const emitter = new Emitter<{ hello: [string] }>()
   * emitter.emit('hello', 'John')
   */
  emit(t, ...e) {
    const a = this._getListeners(t);
    return a.forEach((s) => {
      s.apply(this, e);
    }), a.length > 0;
  }
  addListener(t, e) {
    this._emitInternalEvent("newListener", t, e);
    const a = this._getListeners(t).concat(e);
    if (this.events.set(t, a), this.maxListeners > 0 && this.listenerCount(t) > this.maxListeners && !this.hasWarnedAboutPotentialMemoryLeak) {
      this.hasWarnedAboutPotentialMemoryLeak = !0;
      const s = new ru(
        this,
        t,
        this.listenerCount(t)
      );
      console.warn(s);
    }
    return this;
  }
  on(t, e) {
    return this.addListener(t, e);
  }
  once(t, e) {
    return this.addListener(
      t,
      this._wrapOnceListener(t, e)
    );
  }
  prependListener(t, e) {
    const a = this._getListeners(t);
    if (a.length > 0) {
      const s = [e].concat(a);
      this.events.set(t, s);
    } else
      this.events.set(t, a.concat(e));
    return this;
  }
  prependOnceListener(t, e) {
    return this.prependListener(
      t,
      this._wrapOnceListener(t, e)
    );
  }
  removeListener(t, e) {
    const a = this._getListeners(t);
    return a.length > 0 && (this._removeListener(a, e), this.events.set(t, a), this._emitInternalEvent("removeListener", t, e)), this;
  }
  /**
   * Alias for `emitter.removeListener()`.
   *
   * @example
   * emitter.off('hello', listener)
   */
  off(t, e) {
    return this.removeListener(t, e);
  }
  removeAllListeners(t) {
    return t ? this.events.delete(t) : this.events.clear(), this;
  }
  /**
   * Returns a copy of the array of listeners for the event named `eventName`.
   */
  listeners(t) {
    return Array.from(this._getListeners(t));
  }
  /**
   * Returns the number of listeners listening to the event named `eventName`.
   */
  listenerCount(t) {
    return this._getListeners(t).length;
  }
  rawListeners(t) {
    return this.listeners(t);
  }
}, or = nr;
or.defaultMaxListeners = 10;
var iu = "x-interceptors-internal-request-id";
function Rn(t) {
  return globalThis[t] || void 0;
}
function cu(t, e) {
  globalThis[t] = e;
}
function lu(t) {
  delete globalThis[t];
}
var xe = /* @__PURE__ */ (function(t) {
  return t.INACTIVE = "INACTIVE", t.APPLYING = "APPLYING", t.APPLIED = "APPLIED", t.DISPOSING = "DISPOSING", t.DISPOSED = "DISPOSED", t;
})({}), As = class {
  constructor(t) {
    this.symbol = t, this.readyState = xe.INACTIVE, this.emitter = new or(), this.subscriptions = [], this.logger = new sr(t.description), this.emitter.setMaxListeners(0), this.logger.info("constructing the interceptor...");
  }
  /**
  * Determine if this interceptor can be applied
  * in the current environment.
  */
  checkEnvironment() {
    return !0;
  }
  /**
  * Apply this interceptor to the current process.
  * Returns an already running interceptor instance if it's present.
  */
  apply() {
    const t = this.logger.extend("apply");
    if (t.info("applying the interceptor..."), this.readyState === xe.APPLIED) {
      t.info("intercepted already applied!");
      return;
    }
    if (!this.checkEnvironment()) {
      t.info("the interceptor cannot be applied in this environment!");
      return;
    }
    this.readyState = xe.APPLYING;
    const e = this.getInstance();
    if (e) {
      t.info("found a running instance, reusing..."), this.on = (a, s) => (t.info('proxying the "%s" listener', a), e.emitter.addListener(a, s), this.subscriptions.push(() => {
        e.emitter.removeListener(a, s), t.info('removed proxied "%s" listener!', a);
      }), this), this.readyState = xe.APPLIED;
      return;
    }
    t.info("no running instance found, setting up a new instance..."), this.setup(), this.setInstance(), this.readyState = xe.APPLIED;
  }
  /**
  * Setup the module augments and stubs necessary for this interceptor.
  * This method is not run if there's a running interceptor instance
  * to prevent instantiating an interceptor multiple times.
  */
  setup() {
  }
  /**
  * Listen to the interceptor's public events.
  */
  on(t, e) {
    const a = this.logger.extend("on");
    return this.readyState === xe.DISPOSING || this.readyState === xe.DISPOSED ? (a.info("cannot listen to events, already disposed!"), this) : (a.info('adding "%s" event listener:', t, e), this.emitter.on(t, e), this);
  }
  once(t, e) {
    return this.emitter.once(t, e), this;
  }
  off(t, e) {
    return this.emitter.off(t, e), this;
  }
  removeAllListeners(t) {
    return this.emitter.removeAllListeners(t), this;
  }
  /**
  * Disposes of any side-effects this interceptor has introduced.
  */
  dispose() {
    const t = this.logger.extend("dispose");
    if (this.readyState === xe.DISPOSED) {
      t.info("cannot dispose, already disposed!");
      return;
    }
    if (t.info("disposing the interceptor..."), this.readyState = xe.DISPOSING, !this.getInstance()) {
      t.info("no interceptors running, skipping dispose...");
      return;
    }
    if (this.clearInstance(), t.info("global symbol deleted:", Rn(this.symbol)), this.subscriptions.length > 0) {
      t.info("disposing of %d subscriptions...", this.subscriptions.length);
      for (const e of this.subscriptions) e();
      this.subscriptions = [], t.info("disposed of all subscriptions!", this.subscriptions.length);
    }
    this.emitter.removeAllListeners(), t.info("destroyed the listener!"), this.readyState = xe.DISPOSED;
  }
  getInstance() {
    const t = Rn(this.symbol);
    return this.logger.info("retrieved global instance:", t?.constructor?.name), t;
  }
  setInstance() {
    cu(this.symbol, this), this.logger.info("set global instance!", this.symbol.description);
  }
  clearInstance() {
    lu(this.symbol), this.logger.info("cleared global instance!", this.symbol.description);
  }
};
function Ps() {
  return Math.random().toString(16).slice(2);
}
function rr(t) {
  if (typeof t == "string") return rr(new URL(t, typeof location < "u" ? location.href : void 0));
  if (t.protocol === "http:" ? t.protocol = "ws:" : t.protocol === "https:" && (t.protocol = "wss:"), t.protocol !== "ws:" && t.protocol !== "wss:")
    throw new SyntaxError(`Failed to construct 'WebSocket': The URL's scheme must be either 'http', 'https', 'ws', or 'wss'. '${t.protocol}' is not allowed.`);
  if (t.hash !== "") throw new SyntaxError(`Failed to construct 'WebSocket': The URL contains a fragment identifier ('${t.hash}'). Fragment identifiers are not allowed in WebSocket URLs.`);
  return t.href;
}
async function Dt(t, e, ...a) {
  const s = t.listeners(e);
  if (s.length !== 0)
    for (const n of s) await n.apply(t, a);
}
var uu = class {
  #e = /* @__PURE__ */ new Map();
  applyPatch(t, e, a) {
    const s = this.#e.get(t);
    se(!s?.has(e), `Failed to replace a global value at "${String(e)}": already replaced.`);
    const n = ir(t, e);
    if (typeof n > "u")
      return console.warn(`Failed to replace a global value at "${String(e)}": not a global value.`), () => {
      };
    if (n.descriptor.configurable) Object.defineProperty(t, e, {
      value: a(t[e]),
      enumerable: !0,
      configurable: !0
    });
    else if (n.descriptor.writable) t[e] = a(t[e]);
    else throw new Error(`Failed to patch a non-configurable non-writable property "${e.toString()}"`);
    const o = () => {
      const r = this.#e.get(t);
      r?.has(e) && (n.owner === t ? Object.defineProperty(n.owner, e, n.descriptor) : Reflect.deleteProperty(t, e), r.delete(e), r.size === 0 && this.#e.delete(t));
    };
    return s ? s.set(e, o) : this.#e.set(t, /* @__PURE__ */ new Map([[e, o]])), o;
  }
  restoreAllPatches() {
    const t = [];
    for (const [, e] of this.#e) for (const [, a] of e) try {
      a();
    } catch (s) {
      if (s instanceof Error) t.push(s);
      else throw s;
    }
    if (t.length > 0) throw new AggregateError(t, "FOO!");
  }
}, js = new uu();
function ir(t, e) {
  let a = t, s;
  for (; a; ) {
    if (s = Object.getOwnPropertyDescriptor(a, e), s) return {
      owner: a,
      descriptor: s
    };
    a = Object.getPrototypeOf(a);
  }
}
function Ts(t) {
  const e = ir(globalThis, t);
  if (typeof e > "u") return !1;
  const { descriptor: a } = e;
  return typeof a.get == "function" && typeof a.get() > "u" || typeof a.get > "u" && a.value == null ? !1 : typeof a.set > "u" && !a.configurable ? (console.error(`[MSW] Failed to apply interceptor: the global \`${t}\` property is non-configurable. This is likely an issue with your environment. If you are using a framework, please open an issue about this in their repository.`), !1) : !0;
}
function du() {
  const t = (e, a) => {
    t.state = "pending", t.resolve = (s) => {
      if (t.state !== "pending")
        return;
      t.result = s;
      const n = (o) => (t.state = "fulfilled", o);
      return e(
        s instanceof Promise ? s : Promise.resolve(s).then(n)
      );
    }, t.reject = (s) => {
      if (t.state === "pending")
        return queueMicrotask(() => {
          t.state = "rejected";
        }), a(t.rejectionReason = s);
    };
  };
  return t;
}
var Ia = class extends Promise {
  #e;
  resolve;
  reject;
  constructor(t = null) {
    const e = du();
    super((a, s) => {
      e(a, s), t?.(e.resolve, e.reject);
    }), this.#e = e, this.resolve = this.#e.resolve, this.reject = this.#e.reject;
  }
  get state() {
    return this.#e.state;
  }
  get rejectionReason() {
    return this.#e.rejectionReason;
  }
  then(t, e) {
    return this.#t(super.then(t, e));
  }
  catch(t) {
    return this.#t(super.catch(t));
  }
  finally(t) {
    return this.#t(super.finally(t));
  }
  #t(t) {
    return Object.defineProperties(t, {
      resolve: { configurable: !0, value: this.resolve },
      reject: { configurable: !0, value: this.reject }
    });
  }
};
function ce(t, e) {
  return Object.defineProperties(e, {
    target: {
      value: t,
      enumerable: !0,
      writable: !0
    },
    currentTarget: {
      value: t,
      enumerable: !0,
      writable: !0
    }
  }), e;
}
var dt = /* @__PURE__ */ Symbol("kCancelable"), Ie = /* @__PURE__ */ Symbol("kDefaultPrevented"), Ms = class extends MessageEvent {
  constructor(t, e) {
    super(t, e), this[dt] = !!e.cancelable, this[Ie] = !1;
  }
  get cancelable() {
    return this[dt];
  }
  set cancelable(t) {
    this[dt] = t;
  }
  get defaultPrevented() {
    return this[Ie];
  }
  set defaultPrevented(t) {
    this[Ie] = t;
  }
  preventDefault() {
    this.cancelable && !this[Ie] && (this[Ie] = !0);
  }
}, Aa = class extends Event {
  constructor(t, e = {}) {
    super(t, e), this.code = e.code === void 0 ? 0 : e.code, this.reason = e.reason === void 0 ? "" : e.reason, this.wasClean = e.wasClean === void 0 ? !1 : e.wasClean;
  }
}, Ln = class extends Aa {
  constructor(t, e = {}) {
    super(t, e), this[dt] = !!e.cancelable, this[Ie] = !1;
  }
  get cancelable() {
    return this[dt];
  }
  set cancelable(t) {
    this[dt] = t;
  }
  get defaultPrevented() {
    return this[Ie];
  }
  set defaultPrevented(t) {
    this[Ie] = t;
  }
  preventDefault() {
    this.cancelable && !this[Ie] && (this[Ie] = !0);
  }
}, Ct = /* @__PURE__ */ Symbol("kEmitter"), Qt = /* @__PURE__ */ Symbol("kBoundListener"), hu = class {
  constructor(t, e) {
    this.socket = t, this.transport = e, this.id = Ps(), this.url = new URL(t.url), this[Ct] = new EventTarget(), this.transport.addEventListener("outgoing", (a) => {
      const s = ce(this.socket, new Ms("message", {
        data: a.data,
        origin: a.origin,
        cancelable: !0
      }));
      this[Ct].dispatchEvent(s), s.defaultPrevented && a.preventDefault();
    }), this.transport.addEventListener("close", (a) => {
      this[Ct].dispatchEvent(ce(this.socket, new Aa("close", a)));
    });
  }
  /**
  * Listen for the outgoing events from the connected WebSocket client.
  */
  addEventListener(t, e, a) {
    if (!Reflect.has(e, Qt)) {
      const s = e.bind(this.socket);
      Object.defineProperty(e, Qt, {
        value: s,
        enumerable: !1,
        configurable: !1
      });
    }
    this[Ct].addEventListener(t, Reflect.get(e, Qt), a);
  }
  /**
  * Removes the listener for the given event.
  */
  removeEventListener(t, e, a) {
    this[Ct].removeEventListener(t, Reflect.get(e, Qt), a);
  }
  /**
  * Send data to the connected client.
  */
  send(t) {
    this.transport.send(t);
  }
  /**
  * Close the WebSocket connection.
  * @param {number} code A status code (see https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1).
  * @param {string} reason A custom connection close reason.
  */
  close(t, e) {
    this.transport.close(t, e);
  }
}, On = "InvalidAccessError: close code out of user configurable range", ma = /* @__PURE__ */ Symbol("kPassthroughPromise"), cr = /* @__PURE__ */ Symbol("kOnSend"), $t = /* @__PURE__ */ Symbol("kClose"), pu = class extends EventTarget {
  static {
    this.CONNECTING = 0;
  }
  static {
    this.OPEN = 1;
  }
  static {
    this.CLOSING = 2;
  }
  static {
    this.CLOSED = 3;
  }
  constructor(t, e) {
    super(), this.CONNECTING = 0, this.OPEN = 1, this.CLOSING = 2, this.CLOSED = 3, this._onopen = null, this._onmessage = null, this._onerror = null, this._onclose = null, this.url = rr(t), this.protocol = "", this.extensions = "", this.binaryType = "blob", this.readyState = this.CONNECTING, this.bufferedAmount = 0, this[ma] = new Ia(), queueMicrotask(async () => {
      await this[ma] || (this.protocol = typeof e == "string" ? e : Array.isArray(e) && e.length > 0 ? e[0] : "", this.readyState === this.CONNECTING && (this.readyState = this.OPEN, this.dispatchEvent(ce(this, new Event("open")))));
    });
  }
  set onopen(t) {
    this.removeEventListener("open", this._onopen), this._onopen = t, t !== null && this.addEventListener("open", t);
  }
  get onopen() {
    return this._onopen;
  }
  set onmessage(t) {
    this.removeEventListener("message", this._onmessage), this._onmessage = t, t !== null && this.addEventListener("message", t);
  }
  get onmessage() {
    return this._onmessage;
  }
  set onerror(t) {
    this.removeEventListener("error", this._onerror), this._onerror = t, t !== null && this.addEventListener("error", t);
  }
  get onerror() {
    return this._onerror;
  }
  set onclose(t) {
    this.removeEventListener("close", this._onclose), this._onclose = t, t !== null && this.addEventListener("close", t);
  }
  get onclose() {
    return this._onclose;
  }
  /**
  * @see https://websockets.spec.whatwg.org/#ref-for-dom-websocket-send%E2%91%A0
  */
  send(t) {
    if (this.readyState === this.CONNECTING)
      throw this.close(), new DOMException("InvalidStateError");
    this.readyState === this.CLOSING || this.readyState === this.CLOSED || (this.bufferedAmount += mu(t), queueMicrotask(() => {
      this.bufferedAmount = 0, this[cr]?.(t);
    }));
  }
  close(t = 1e3, e) {
    se(t, On), se(t === 1e3 || t >= 3e3 && t <= 4999, On), this[$t](t, e);
  }
  [$t](t = 1e3, e, a = !0) {
    this.readyState === this.CLOSING || this.readyState === this.CLOSED || (this.readyState = this.CLOSING, queueMicrotask(() => {
      this.readyState = this.CLOSED, this.dispatchEvent(ce(this, new Aa("close", {
        code: t,
        reason: e,
        wasClean: a
      }))), this._onopen = null, this._onmessage = null, this._onerror = null, this._onclose = null;
    }));
  }
  addEventListener(t, e, a) {
    return super.addEventListener(t, e, a);
  }
  removeEventListener(t, e, a) {
    return super.removeEventListener(t, e, a);
  }
};
function mu(t) {
  return typeof t == "string" ? t.length : t instanceof Blob ? t.size : t.byteLength;
}
var De = /* @__PURE__ */ Symbol("kEmitter"), Xt = /* @__PURE__ */ Symbol("kBoundListener"), Na = /* @__PURE__ */ Symbol("kSend"), fu = class {
  constructor(t, e, a) {
    this.client = t, this.transport = e, this.createConnection = a, this[De] = new EventTarget(), this.mockCloseController = new AbortController(), this.realCloseController = new AbortController(), this.transport.addEventListener("outgoing", (s) => {
      typeof this.realWebSocket > "u" || queueMicrotask(() => {
        s.defaultPrevented || this[Na](s.data);
      });
    }), this.transport.addEventListener("incoming", this.handleIncomingMessage.bind(this));
  }
  /**
  * The `WebSocket` instance connected to the original server.
  * Accessing this before calling `server.connect()` will throw.
  */
  get socket() {
    return se(this.realWebSocket, 'Cannot access "socket" on the original WebSocket server object: the connection is not open. Did you forget to call `server.connect()`?'), this.realWebSocket;
  }
  /**
  * Open connection to the original WebSocket server.
  */
  connect() {
    se(!this.realWebSocket || this.realWebSocket.readyState !== WebSocket.OPEN, 'Failed to call "connect()" on the original WebSocket instance: the connection already open');
    const t = this.createConnection();
    t.binaryType = this.client.binaryType, t.addEventListener("open", (e) => {
      this[De].dispatchEvent(ce(this.realWebSocket, new Event("open", e)));
    }, { once: !0 }), t.addEventListener("message", (e) => {
      this.transport.dispatchEvent(ce(this.realWebSocket, new MessageEvent("incoming", {
        data: e.data,
        origin: e.origin
      })));
    }), this.client.addEventListener("close", (e) => {
      this.handleMockClose(e);
    }, { signal: this.mockCloseController.signal }), t.addEventListener("close", (e) => {
      this.handleRealClose(e);
    }, { signal: this.realCloseController.signal }), t.addEventListener("error", () => {
      const e = ce(t, new Event("error", { cancelable: !0 }));
      this[De].dispatchEvent(e), e.defaultPrevented || this.client.dispatchEvent(ce(this.client, new Event("error")));
    }), this.realWebSocket = t;
  }
  /**
  * Listen for the incoming events from the original WebSocket server.
  */
  addEventListener(t, e, a) {
    if (!Reflect.has(e, Xt)) {
      const s = e.bind(this.client);
      Object.defineProperty(e, Xt, {
        value: s,
        enumerable: !1
      });
    }
    this[De].addEventListener(t, Reflect.get(e, Xt), a);
  }
  /**
  * Remove the listener for the given event.
  */
  removeEventListener(t, e, a) {
    this[De].removeEventListener(t, Reflect.get(e, Xt), a);
  }
  /**
  * Send data to the original WebSocket server.
  * @example
  * server.send('hello')
  * server.send(new Blob(['hello']))
  * server.send(new TextEncoder().encode('hello'))
  */
  send(t) {
    this[Na](t);
  }
  [Na](t) {
    const { realWebSocket: e } = this;
    if (se(e, 'Failed to call "server.send()" for "%s": the connection is not open. Did you forget to call "server.connect()"?', this.client.url), !(e.readyState === WebSocket.CLOSING || e.readyState === WebSocket.CLOSED)) {
      if (e.readyState === WebSocket.CONNECTING) {
        e.addEventListener("open", () => {
          e.send(t);
        }, { once: !0 });
        return;
      }
      e.send(t);
    }
  }
  /**
  * Close the actual server connection.
  */
  close() {
    const { realWebSocket: t } = this;
    se(t, 'Failed to close server connection for "%s": the connection is not open. Did you forget to call "server.connect()"?', this.client.url), this.realCloseController.abort(), !(t.readyState === WebSocket.CLOSING || t.readyState === WebSocket.CLOSED) && (t.close(), queueMicrotask(() => {
      this[De].dispatchEvent(ce(this.realWebSocket, new Ln("close", {
        code: 1e3,
        cancelable: !0
      })));
    }));
  }
  handleIncomingMessage(t) {
    const e = ce(t.target, new Ms("message", {
      data: t.data,
      origin: t.origin,
      cancelable: !0
    }));
    this[De].dispatchEvent(e), e.defaultPrevented || this.client.dispatchEvent(ce(
      /**
      * @note Bind the forwarded original server events
      * to the mock WebSocket instance so it would
      * dispatch them straight away.
      */
      this.client,
      new MessageEvent("message", {
        data: t.data,
        origin: t.origin
      })
    ));
  }
  handleMockClose(t) {
    this.realWebSocket && this.realWebSocket.close();
  }
  handleRealClose(t) {
    this.mockCloseController.abort();
    const e = ce(this.realWebSocket, new Ln("close", {
      code: t.code,
      reason: t.reason,
      wasClean: t.wasClean,
      cancelable: !0
    }));
    this[De].dispatchEvent(e), e.defaultPrevented || this.client[$t](t.code, t.reason);
  }
}, gu = class extends EventTarget {
  constructor(t) {
    super(), this.socket = t, this.socket.addEventListener("close", (e) => {
      this.dispatchEvent(ce(this.socket, new Aa("close", e)));
    }), this.socket[cr] = (e) => {
      this.dispatchEvent(ce(this.socket, new Ms("outgoing", {
        data: e,
        origin: this.socket.url,
        cancelable: !0
      })));
    };
  }
  addEventListener(t, e, a) {
    return super.addEventListener(t, e, a);
  }
  dispatchEvent(t) {
    return super.dispatchEvent(t);
  }
  send(t) {
    queueMicrotask(() => {
      if (this.socket.readyState === this.socket.CLOSING || this.socket.readyState === this.socket.CLOSED) return;
      const e = () => {
        this.socket.dispatchEvent(ce(
          /**
          * @note Setting this event's "target" to the
          * WebSocket override instance is important.
          * This way it can tell apart original incoming events
          * (must be forwarded to the transport) from the
          * mocked message events like the one below
          * (must be dispatched on the client instance).
          */
          this.socket,
          new MessageEvent("message", {
            data: t,
            origin: this.socket.url
          })
        ));
      };
      this.socket.readyState === this.socket.CONNECTING ? this.socket.addEventListener("open", () => {
        e();
      }, { once: !0 }) : e();
    });
  }
  close(t, e) {
    this.socket[$t](t, e);
  }
}, yu = class lr extends As {
  static {
    this.symbol = /* @__PURE__ */ Symbol.for("websocket-interceptor");
  }
  constructor() {
    super(lr.symbol);
  }
  checkEnvironment() {
    return Ts("WebSocket");
  }
  setup() {
    const e = this.logger.extend("setup"), a = new Proxy(globalThis.WebSocket, { construct: (s, n, o) => {
      const [r, i] = n, l = () => Reflect.construct(s, n, o), c = new pu(r, i), u = new gu(c);
      return queueMicrotask(async () => {
        try {
          const d = new fu(c, u, l), p = this.emitter.listenerCount("connection") > 0;
          await Dt(this.emitter, "connection", {
            client: new hu(c, u),
            server: d,
            info: { protocols: i }
          }), p ? c[ma].resolve(!1) : (c[ma].resolve(!0), d.connect(), d.addEventListener("open", () => {
            c.dispatchEvent(ce(c, new Event("open"))), d.realWebSocket && (c.protocol = d.realWebSocket.protocol);
          }));
        } catch (d) {
          d instanceof Error && (c.dispatchEvent(new Event("error")), c.readyState !== WebSocket.CLOSING && c.readyState !== WebSocket.CLOSED && c[$t](1011, d.message, !1), console.error(d));
        }
      }), c;
    } });
    e.info("patching global WebSocket..."), this.subscriptions.push(js.applyPatch(globalThis, "WebSocket", () => a)), e.info("global WebSocket patched!", globalThis.WebSocket.name);
  }
};
function qs() {
  return typeof navigator < "u" && "serviceWorker" in navigator && typeof location < "u" && location.protocol !== "file:";
}
function _u() {
  try {
    const t = new ReadableStream({
      start: (a) => a.close()
    });
    return new MessageChannel().port1.postMessage(t, [t]), !0;
  } catch {
    return !1;
  }
}
function ku() {
  const t = ((e, a) => {
    t.state = "pending", t.resolve = (s) => {
      if (t.state !== "pending") return;
      t.result = s;
      const n = (o) => (t.state = "fulfilled", o);
      return e(s instanceof Promise ? s : Promise.resolve(s).then(n));
    }, t.reject = (s) => {
      if (t.state === "pending")
        return queueMicrotask(() => {
          t.state = "rejected";
        }), a(t.rejectionReason = s);
    };
  });
  return t;
}
var Et = class extends Promise {
  #e;
  resolve;
  reject;
  constructor(t = null) {
    const e = ku();
    super((a, s) => {
      e(a, s), t?.(e.resolve, e.reject);
    }), this.#e = e, this.resolve = this.#e.resolve, this.reject = this.#e.reject;
  }
  get state() {
    return this.#e.state;
  }
  get rejectionReason() {
    return this.#e.rejectionReason;
  }
  then(t, e) {
    return this.#t(super.then(t, e));
  }
  catch(t) {
    return this.#t(super.catch(t));
  }
  finally(t) {
    return this.#t(super.finally(t));
  }
  #t(t) {
    return Object.defineProperties(t, {
      resolve: {
        configurable: !0,
        value: this.resolve
      },
      reject: {
        configurable: !0,
        value: this.reject
      }
    });
  }
}, na = class ur extends Error {
  constructor(e) {
    super(e), this.name = "InterceptorError", Object.setPrototypeOf(this, ur.prototype);
  }
}, Mt = class We {
  static {
    this.PENDING = 0;
  }
  static {
    this.PASSTHROUGH = 1;
  }
  static {
    this.RESPONSE = 2;
  }
  static {
    this.ERROR = 3;
  }
  constructor(e, a) {
    this.request = e, this.source = a, this.readyState = We.PENDING, this.handled = new Ia();
  }
  get #e() {
    return this.handled;
  }
  /**
  * Perform this request as-is.
  */
  async passthrough() {
    se.as(na, this.readyState === We.PENDING, 'Failed to passthrough the "%s %s" request: the request has already been handled', this.request.method, this.request.url), this.readyState = We.PASSTHROUGH, await this.source.passthrough(), this.#e.resolve();
  }
  /**
  * Respond to this request with the given `Response` instance.
  *
  * @example
  * controller.respondWith(new Response())
  * controller.respondWith(Response.json({ id }))
  * controller.respondWith(Response.error())
  */
  respondWith(e) {
    se.as(na, this.readyState === We.PENDING, 'Failed to respond to the "%s %s" request with "%d %s": the request has already been handled (%d)', this.request.method, this.request.url, e.status, e.statusText || "OK", this.readyState), this.readyState = We.RESPONSE, this.#e.resolve(), this.source.respondWith(e);
  }
  /**
  * Error this request with the given reason.
  *
  * @example
  * controller.errorWith()
  * controller.errorWith(new Error('Oops!'))
  * controller.errorWith({ message: 'Oops!'})
  */
  errorWith(e) {
    se.as(na, this.readyState === We.PENDING, 'Failed to error the "%s %s" request with "%s": the request has already been handled (%d)', this.request.method, this.request.url, e?.toString(), this.readyState), this.readyState = We.ERROR, this.source.errorWith(e), this.#e.resolve();
  }
};
function dr(t) {
  try {
    return new URL(t), !0;
  } catch {
    return !1;
  }
}
function ds(t, e) {
  const a = Object.getOwnPropertySymbols(e).find((s) => s.description === t);
  if (a) return Reflect.get(e, a);
}
var hr = class Fe extends Request {
  static #e(e, a = {}, s) {
    return a[s] ?? (e instanceof Request ? e[s] : void 0);
  }
  /**
  * Check if the given request method is configurable.
  * @see https://fetch.spec.whatwg.org/#methods
  */
  static isConfigurableMethod(e) {
    return e !== "CONNECT" && e !== "TRACE" && e !== "TRACK";
  }
  static isMethodWithBody(e) {
    return e !== "HEAD" && e !== "GET" && Fe.isConfigurableMethod(e);
  }
  /**
  * Check if the given request `mode` is configurable.
  * @see https://fetch.spec.whatwg.org/#concept-request-mode
  */
  static isConfigurableMode(e) {
    return e !== "navigate" && e !== "websocket" && e !== "webtransport";
  }
  constructor(e, a) {
    const s = Fe.#e(e, a, "method") || "GET", n = Fe.isConfigurableMethod(s) ? s : "GET", o = a != null && "body" in a, r = Fe.isMethodWithBody(s) ? o ? { body: a.body } : {} : { body: void 0 }, i = Fe.#e(e, a, "mode") ?? void 0, l = Fe.isConfigurableMode(i) ? i : void 0;
    if (super(e, {
      ...a || {},
      method: n,
      mode: l,
      duplex: a?.duplex ?? (Fe.isMethodWithBody(s) ? "half" : void 0),
      ...r
    }), s !== n && this.#t("method", s), s === "CONNECT") {
      const c = new URL(e instanceof Request ? e.url : e);
      let u;
      c.protocol === "localhost:" ? u = c.href : u = c.pathname.replace(/^\/+/, ""), Object.defineProperty(this, "url", {
        get: () => u,
        enumerable: !0,
        configurable: !0
      });
    }
    i != null && i !== l && this.#t("mode", i);
  }
  #t(e, a) {
    const s = ds("state", this);
    s ? Reflect.set(s, e, a) : Object.defineProperty(this, e, {
      value: a,
      enumerable: !0,
      configurable: !0,
      writable: !1
    });
  }
}, zn = /* @__PURE__ */ Symbol("kStatus"), Dn = /* @__PURE__ */ Symbol("kUrl"), Ke = class Me extends Response {
  static {
    this.STATUS_CODES_WITHOUT_BODY = [
      101,
      103,
      204,
      205,
      304
    ];
  }
  static {
    this.STATUS_CODES_WITH_REDIRECT = [
      301,
      302,
      303,
      307,
      308
    ];
  }
  static isConfigurableStatusCode(e) {
    return e >= 200 && e <= 599;
  }
  static isRedirectResponse(e) {
    return Me.STATUS_CODES_WITH_REDIRECT.includes(e);
  }
  /**
  * Returns a boolean indicating whether the given response status
  * code represents a response that can have a body.
  */
  static isResponseWithBody(e) {
    return !Me.STATUS_CODES_WITHOUT_BODY.includes(e);
  }
  static setStatus(e, a) {
    const s = ds("state", a);
    s ? s.status = e : Object.defineProperty(a, "status", {
      value: e,
      enumerable: !0,
      configurable: !0,
      writable: !1
    }), Object.defineProperty(a, zn, {
      value: e,
      enumerable: !1
    });
  }
  static setUrl(e, a) {
    if (!e || e === "about:" || !dr(e)) return;
    const s = ds("state", a);
    s ? s.urlList.push(new URL(e)) : Object.defineProperty(a, "url", {
      value: e,
      enumerable: !0,
      configurable: !0,
      writable: !1
    }), Object.defineProperty(a, Dn, {
      value: e,
      enumerable: !1
    });
  }
  /**
  * Parses the given raw HTTP headers into a Fetch API `Headers` instance.
  */
  static parseRawHeaders(e) {
    const a = new Headers();
    for (let s = 0; s < e.length; s += 2) a.append(e[s], e[s + 1]);
    return a;
  }
  /**
  * Safely clones the given `Response`.
  * Coerces response clone exceptions into 500 mocked responses.
  * Handy in the environments that introduce arbitrary response
  * cloning restrictions, like "101 Switching Protocols" cloning
  * in "miniflare".
  */
  static clone(e) {
    try {
      return e.clone();
    } catch (a) {
      return Response.json(a instanceof Error ? {
        name: a.name,
        message: a.message,
        stack: a.stack
      } : {}, {
        status: 500,
        statusText: "Unclonable Response"
      });
    }
  }
  constructor(e, a = {}) {
    const s = a.status ?? 200, n = Me.isConfigurableStatusCode(s) ? s : 200, o = Me.isResponseWithBody(s) ? e : null;
    super(o, {
      status: n,
      statusText: a.statusText,
      headers: a.headers
    }), s !== n && Me.setStatus(s, this), Me.setUrl(a.url, this);
  }
  clone() {
    const e = super.clone(), a = Reflect.get(this, zn);
    a && Me.setStatus(a, e);
    const s = Reflect.get(this, Dn);
    return s && Me.setUrl(s, e), e;
  }
}, bu = /* @__PURE__ */ Symbol("kRawRequest");
function pr(t, e) {
  Reflect.set(t, bu, e);
}
var vu = new TextEncoder();
function wu(t) {
  return vu.encode(t);
}
function xu(t, e) {
  return new TextDecoder(e).decode(t);
}
function Su(t) {
  return t.buffer.slice(t.byteOffset, t.byteOffset + t.byteLength);
}
async function Cu(t) {
  try {
    return [null, await t().catch((e) => {
      throw e;
    })];
  } catch (e) {
    return [e, null];
  }
}
function Eu(t) {
  return new URL(t, location.href).href;
}
function Ua(t, e, a) {
  return [
    t.active,
    t.installing,
    t.waiting
  ].filter((r) => r != null).find((r) => a(r.scriptURL, e)) || null;
}
var Iu = async (t, e = {}, a) => {
  const s = Eu(t), n = await navigator.serviceWorker.getRegistrations().then(
    (l) => l.filter(
      (c) => Ua(c, s, a)
    )
  );
  !navigator.serviceWorker.controller && n.length > 0 && location.reload();
  const [o] = n;
  if (o)
    return o.update(), [
      Ua(
        o,
        s,
        a
      ),
      o
    ];
  const [r, i] = await Cu(async () => {
    const l = await navigator.serviceWorker.register(t, e);
    return [
      // Compare existing worker registration by its worker URL,
      // to prevent irrelevant workers to resolve here (such as Codesandbox worker).
      Ua(l, s, a),
      l
    ];
  });
  if (r) {
    if (r.message.includes("(404)")) {
      const c = new URL(e?.scope || "/", location.href);
      throw new Error(
        Q.formatMessage(`Failed to register a Service Worker for scope ('${c.href}') with script ('${s}'): Service Worker script does not exist at the given path.

Did you forget to run "npx msw init <PUBLIC_DIR>"?

Learn more about creating the Service Worker script: https://mswjs.io/docs/cli/init`)
      );
    }
    throw new Error(
      Q.formatMessage(
        `Failed to register the Service Worker:

%s`,
        r.message
      )
    );
  }
  return i;
}, $n = class {
  #e;
  #t;
  constructor() {
    this.#e = [], this.#t = /* @__PURE__ */ new Map();
  }
  get [Symbol.iterator]() {
    return this.#e[Symbol.iterator].bind(this.#e);
  }
  entries() {
    return this.#t.entries();
  }
  /**
  * Return an order-sensitive list of values by the given key.
  */
  get(t) {
    return this.#t.get(t) || [];
  }
  /**
  * Return an order-sensitive list of all values.
  */
  getAll() {
    return this.#e.map(([, t]) => t);
  }
  /**
  * Append a new value to the given key.
  */
  append(t, e) {
    this.#e.push([t, e]), this.#a(t, (a) => a.push(e));
  }
  /**
  * Prepend a new value to the given key.
  */
  prepend(t, e) {
    this.#e.unshift([t, e]), this.#a(t, (a) => a.unshift(e));
  }
  /**
  * Delete the value belonging to the given key.
  * Returns `true` if the value was present and removed, `false` otherwise.
  */
  delete(t, e) {
    if (this.size === 0) return !1;
    const a = this.#t.get(t);
    if (!a) return !1;
    const s = a.indexOf(e);
    return s === -1 ? !1 : (a.splice(s, 1), this.#e.splice(this.#e.findIndex((n) => n[0] === t && n[1] === e), 1), !0);
  }
  /**
  * Delete all values belogning to the given key.
  */
  deleteAll(t) {
    this.size !== 0 && (this.#e = this.#e.filter((e) => e[0] !== t), this.#t.delete(t));
  }
  get size() {
    return this.#e.length;
  }
  clear() {
    this.size !== 0 && (this.#e.length = 0, this.#t.clear());
  }
  #a(t, e) {
    e(this.#t.get(t) || this.#t.set(t, []).get(t));
  }
}, Zt = /* @__PURE__ */ Symbol("kDefaultPrevented"), He = /* @__PURE__ */ Symbol("kPropagationStopped"), qt = /* @__PURE__ */ Symbol("kImmediatePropagationStopped"), Au = class extends MessageEvent {
  /**
  * @note Keep a placeholder property with the return type
  * because the type must be set somewhere in order to be
  * correctly associated and inferred from the event.
  */
  #e;
  [Zt];
  [He];
  [qt];
  constructor(...t) {
    super(t[0], t[1]), this[Zt] = !1;
  }
  get defaultPrevented() {
    return this[Zt];
  }
  preventDefault() {
    super.preventDefault(), this[Zt] = !0;
  }
  stopImmediatePropagation() {
    super.stopImmediatePropagation(), this[qt] = !0;
  }
}, Pu = class {
  #e;
  #t;
  #a;
  #n;
  #s;
  #i;
  #o;
  hooks;
  constructor() {
    this.#e = new $n(), this.#t = /* @__PURE__ */ new WeakMap(), this.#a = /* @__PURE__ */ new WeakMap(), this.#n = /* @__PURE__ */ new WeakSet(), this.#s = new $n(), this.#i = /* @__PURE__ */ new WeakMap(), this.#o = /* @__PURE__ */ new WeakMap(), this.hooks = {
      on: (t, e, a) => {
        if (!a?.signal?.aborted) {
          if (a?.once) {
            const s = e, n = ((...o) => (this.#r(t, n), s(...o)));
            e = n;
          }
          if (this.#s.append(t, e), a && this.#i.set(e, a), a?.signal) {
            const { signal: s } = a, n = () => {
              this.#r(t, e);
            };
            s.addEventListener("abort", n, { once: !0 }), this.#o.set(e, () => {
              s.removeEventListener("abort", n);
            });
          }
        }
      },
      removeListener: (t, e) => {
        this.#r(t, e);
      }
    };
  }
  #r(t, e) {
    this.#s.delete(t, e);
    const a = this.#o.get(e);
    a && (a(), this.#o.delete(e));
  }
  #h(t, e) {
    const a = this.#e.delete(t, e), s = this.#a.get(e);
    return s && (s(), this.#a.delete(e)), a;
  }
  /**
  * Adds a listener for the given event type.
  */
  on(t, e, a) {
    return this.#p(t, e, a), this;
  }
  /**
  * Adds a one-time listener for the given event type.
  */
  once(t, e, a) {
    return this.on(t, e, {
      ...a || {},
      once: !0
    });
  }
  /**
  * Prepends a listener for the given event type.
  */
  earlyOn(t, e, a) {
    return this.#p(t, e, a, "prepend"), this;
  }
  /**
  * Prepends a one-time listener for the given event type.
  */
  earlyOnce(t, e, a) {
    return this.earlyOn(t, e, {
      ...a || {},
      once: !0
    });
  }
  /**
  * Emits the given typed event.
  *
  * @returns {boolean} Returns `true` if the event had any listeners, `false` otherwise.
  */
  emit(t) {
    if (this.#e.size === 0) return !1;
    const e = this.listenerCount(t.type) > 0, a = this.#c(t);
    for (const s of this.#u(t.type)) {
      if (a.event[He] != null && a.event[He] !== this)
        return a.revoke(), !1;
      if (a.event[qt]) break;
      this.#l(a.event, s);
    }
    return a.revoke(), e;
  }
  /**
  * Emits the given typed event and returns a promise that resolves
  * when all the listeners for that event have settled.
  *
  * @returns {Promise<Array<Emitter.ListenerReturnType>>} A promise that resolves
  * with the return values of all listeners.
  */
  async emitAsPromise(t) {
    if (this.#e.size === 0) return [];
    const e = [], a = this.#c(t);
    for (const s of this.#u(t.type)) {
      if (a.event[He] != null && a.event[He] !== this)
        return a.revoke(), [];
      if (a.event[qt]) break;
      const n = await Promise.resolve(this.#l(a.event, s));
      this.#d(s) || e.push(n);
    }
    return a.revoke(), Promise.allSettled(e).then((s) => s.map((n) => n.status === "fulfilled" ? n.value : n.reason));
  }
  /**
  * Emits the given event and returns a generator that yields
  * the result of each listener in the order of their registration.
  * This way, you stop exhausting the listeners once you get the expected value.
  */
  *emitAsGenerator(t) {
    if (this.#e.size === 0) return;
    const e = this.#c(t);
    for (const a of this.#u(t.type)) {
      if (e.event[He] != null && e.event[He] !== this) {
        e.revoke();
        return;
      }
      if (e.event[qt]) break;
      const s = this.#l(e.event, a);
      this.#d(a) || (yield s);
    }
    e.revoke();
  }
  /**
  * Removes a listener for the given event type.
  */
  removeListener(t, e) {
    const a = this.#t.get(e);
    if (this.#h(t, e))
      for (const s of this.#s.get("removeListener").slice()) s(t, e, a);
  }
  /**
  * Removes all listeners for the given event type.
  * If no event type is provided, removes all existing listeners.
  */
  removeAllListeners(t) {
    if (t == null) {
      for (const [a, s] of this.#e.entries()) for (; s.length > 0; ) this.removeListener(a, s[0]);
      for (const [a, s] of [...this.#s]) this.#i.get(s)?.persist || this.#r(a, s);
      return;
    }
    const e = this.listeners(t);
    for (; e.length > 0; ) this.removeListener(t, e[0]);
  }
  /**
  * Returns the list of listeners for the given event type.
  * If no even type is provided, returns all listeners.
  */
  listeners(t) {
    return t == null ? this.#e.getAll() : this.#e.get(t);
  }
  /**
  * Returns the number of listeners for the given event type.
  * If no even type is provided, returns the total number of listeners.
  */
  listenerCount(t) {
    return t == null ? this.#e.size : this.listeners(t).length;
  }
  #p(t, e, a, s = "append") {
    if (!a?.signal?.aborted) {
      for (const n of this.#s.get("newListener").slice()) n(t, e, a);
      if (t === "*" && this.#n.add(e), s === "prepend" ? this.#e.prepend(t, e) : this.#e.append(t, e), a && (this.#t.set(e, a), a.signal)) {
        const { signal: n } = a, o = () => {
          this.removeListener(t, e);
        };
        n.addEventListener("abort", o, { once: !0 }), this.#a.set(e, () => {
          n.removeEventListener("abort", o);
        });
      }
    }
  }
  #c(t) {
    const { stopPropagation: e } = t;
    return t.stopPropagation = () => {
      t[He] = this, e.call(t);
    }, {
      event: t,
      revoke() {
        t.stopPropagation = e;
      }
    };
  }
  #l(t, e) {
    for (const n of this.#s.get("beforeEmit").slice()) if (n(t) === !1) return;
    const a = e.call(this, t), s = this.#t.get(e);
    if (s?.once) {
      const n = this.#d(e) ? "*" : t.type;
      if (this.#h(n, e)) for (const o of this.#s.get("removeListener").slice()) o(n, e, s);
    }
    return a;
  }
  /**
  * Return a list of all event listeners relevant for the given event type.
  * This includes the explicit event listeners and also typeless event listeners.
  *
  * @note Snapshot the matching listeners before yielding. Listeners can add or
  * remove other listeners during emission (e.g. `earlyOn` unshifts `#list`),
  * which would otherwise shift the live iterator and re-yield prior entries.
  */
  *#u(t) {
    const e = [];
    for (const [a, s] of this.#e) (a === "*" || a === t) && e.push(s);
    yield* e;
  }
  #d(t) {
    return this.#n.has(t);
  }
}, Nn = qs(), ju = class extends Au {
  #e;
  constructor(t) {
    const e = t.data.type, a = t.data.payload;
    super(
      // @ts-expect-error Troublesome `TypedEvent` extension.
      e,
      { data: a }
    ), this.#e = t;
  }
  get ports() {
    return this.#e.ports;
  }
  /**
   * Reply directly to this event using its `MessagePort`.
   */
  postMessage(t, ...e) {
    this.#e.ports[0].postMessage(
      { type: t, data: e[0] },
      { transfer: e[1] }
    );
  }
}, Tu = class extends Pu {
  #e;
  #t;
  constructor(t) {
    super(), se(
      Nn,
      "Failed to open a WorkerChannel: Service Worker is not supported in this environment."
    ), this.#e = t.getWorker, this.#t = new AbortController(), navigator.serviceWorker.addEventListener(
      "message",
      async (e) => {
        const a = await this.#e();
        e.source != null && e.source !== a || e.data && bl(e.data) && "type" in e.data && this.emit(new ju(e));
      },
      {
        signal: this.#t.signal
      }
    );
  }
  /**
   * Send data to the Service Worker controlling this client.
   * This triggers the `message` event listener on ServiceWorkerGlobalScope.
   */
  postMessage(t) {
    se(
      Nn,
      "Failed to post message on a WorkerChannel: the Service Worker API is unavailable in this environment. This is likely an issue with MSW. Please report it on GitHub: https://github.com/mswjs/msw/issues"
    ), this.#e().then((e) => {
      e.postMessage(t);
    });
  }
  /**
   * Terminal teardown. Removes the `navigator.serviceWorker` message listener
   * and all emitter subscriptions. The channel is not usable afterwards.
   */
  terminate() {
    this.#t.abort(), this.removeAllListeners();
  }
};
function Mu(t) {
  if (!["HEAD", "GET"].includes(t.method))
    return t.body;
}
function Un(t) {
  return new Request(t.url, {
    ...t,
    body: Mu(t)
  });
}
function qu(t) {
  location.href.startsWith(t.scope) || Q.warn(
    `Cannot intercept requests on this page because it's outside of the worker's scope ("${t.scope}"). If you wish to mock API requests on this page, you must resolve this scope issue.

- (Recommended) Register the worker at the root level ("/") of your application.
- Set the "Service-Worker-Allowed" response header to allow out-of-scope workers.`
  );
}
function Ru(t, e) {
  return t.findWorker !== e.findWorker || t.serviceWorker.url !== e.serviceWorker.url || JSON.stringify(t.serviceWorker.options) !== JSON.stringify(e.serviceWorker.options);
}
var Wn = class ye extends ks {
  static #e;
  /**
   * Create a new Service Worker source or reuse an existing one.
   * These sources act as a singleton and only get recreated if the options change.
   */
  static async from(e) {
    return ye.#e == null ? ye.#e = new ye(e) : Ru(ye.#e.#t, e) && (await ye.#e.terminate(), ye.#e = new ye(e)), ye.#e;
  }
  #t;
  #a;
  #n;
  #s;
  #i;
  #o;
  #r;
  workerPromise;
  constructor(e) {
    super(), se(
      qs(),
      "Failed to use Service Worker as the network source: the Service Worker API is not supported in this environment"
    ), this.#t = e, this.#a = /* @__PURE__ */ new Map(), this.workerPromise = new Et(), this.#n = new Tu({
      getWorker: () => this.workerPromise.then(([a]) => a)
    });
  }
  async enable() {
    if (this.workerPromise.state === "fulfilled" && typeof this.#r > "u")
      return Q.warn(
        'Found a redundant "worker.start()" call. Note that starting the worker while mocking is already enabled will have no effect. Consider removing this "worker.start()" call.'
      ), this.workerPromise.then(([, n]) => n);
    this.#r = void 0, this.#n.removeAllListeners(), this.#a.clear(), this.#s = new AbortController();
    const [e, a] = await this.#h();
    if (e.state !== "activated") {
      const n = new AbortController(), o = new Et();
      o.then(() => n.abort()), e.addEventListener(
        "statechange",
        () => {
          e.state === "activated" && o.resolve();
        },
        {
          signal: n.signal
        }
      ), await o;
    }
    this.#n.postMessage("MOCK_ACTIVATE");
    const s = new Et();
    return this.#i = s, this.#n.once("MOCKING_ENABLED", (n) => {
      s.resolve(n.data.client);
    }), await s, this.#t.quiet || this.#d(), a;
  }
  disable() {
    if (typeof this.#r < "u") {
      Q.warn(
        'Found a redundant "worker.stop()" call. Notice that stopping the worker after it has already been stopped has no effect. Consider removing this "worker.stop()" call.'
      );
      return;
    }
    this.#r = Date.now(), this.#s?.abort(), this.#s = void 0, this.#n.postMessage("CLIENT_CLOSED"), this.#t.quiet || this.#m();
  }
  /**
   * Terminal teardown. Unregisters the Service Worker, tears down the channel,
   * and clears timers. Called when the singleton is being replaced with one
   * that has different options. The instance is not usable afterwards.
   */
  async terminate() {
    if (this.#o != null && (clearInterval(this.#o), this.#o = void 0), this.#a.clear(), this.#n.terminate(), this.#s?.abort(), this.#s = void 0, this.workerPromise.state === "fulfilled") {
      const [, e] = await this.workerPromise;
      await e.unregister();
    }
    ye.#e === this && (ye.#e = void 0);
  }
  async #h() {
    this.#o && clearInterval(this.#o);
    const e = this.#t.serviceWorker.url, [a, s] = await Iu(
      e,
      this.#t.serviceWorker.options,
      this.#t.findWorker || this.#l
    );
    if (a == null) {
      const n = this.#t?.findWorker ? Q.formatMessage(
        `Failed to locate the Service Worker registration using a custom "findWorker" predicate.

Please ensure that the custom predicate properly locates the Service Worker registration at "%s".
More details: https://mswjs.io/docs/api/setup-worker/start#findworker
     `,
        e
      ) : Q.formatMessage(
        `Failed to locate the Service Worker registration.

This most likely means that the worker script URL "%s" cannot resolve against the actual public hostname (%s). This may happen if your application runs behind a proxy, or has a dynamic hostname.

Please consider using a custom "serviceWorker.url" option to point to the actual worker script location, or a custom "findWorker" option to resolve the Service Worker registration manually. More details: https://mswjs.io/docs/api/setup-worker/start`,
        e,
        location.host
      );
      throw new Error(n);
    }
    return this.workerPromise.state === "pending" ? this.workerPromise.resolve([a, s]) : this.workerPromise = new Et((n) => {
      n([a, s]);
    }), this.#n.on("REQUEST", this.#p.bind(this)), this.#n.on("RESPONSE", this.#c.bind(this)), window.addEventListener(
      "beforeunload",
      () => {
        a.state !== "redundant" && this.#n.postMessage("CLIENT_CLOSED"), clearInterval(this.#o), window.postMessage({ type: "msw/worker:stop" });
      },
      {
        signal: this.#s?.signal
      }
    ), await this.#u().catch((n) => {
      Q.error(
        "Error while checking the worker script integrity. Please report this on GitHub (https://github.com/mswjs/msw/issues) and include the original error below."
      ), console.error(n);
    }), this.#o = window.setInterval(() => {
      this.#n.postMessage("KEEPALIVE_REQUEST");
    }, 5e3), this.#t.quiet || qu(s), [a, s];
  }
  async #p(e) {
    if (this.#r && e.data.interceptedAt > this.#r)
      return e.postMessage("PASSTHROUGH");
    const a = Un(e.data);
    Ot.cache.set(a, a.clone());
    const s = new Lu({
      event: e,
      request: a
    });
    this.#a.set(e.data.id, s), await this.queue(s);
  }
  async #c(e) {
    const { request: a, response: s, isMockedResponse: n } = e.data, o = this.#a.get(a.id);
    if (s.type?.includes("opaque")) {
      this.#a.delete(a.id), o?.events.removeAllListeners();
      return;
    }
    if (this.#a.delete(a.id), o == null)
      return;
    const r = Un(a), i = s.status === 0 ? Response.error() : new Ke(
      /**
       * Responses may be streams here, but when we create a response object
       * with null-body status codes, like 204, 205, 304 Response will
       * throw when passed a non-null body, so ensure it's null here
       * for those codes
       */
      Ke.isResponseWithBody(s.status) ? s.body : null,
      {
        ...s,
        /**
         * Set response URL if it's not set already.
         * @see https://github.com/mswjs/msw/issues/2030
         * @see https://developer.mozilla.org/en-US/docs/Web/API/Response/url
         */
        url: a.url
      }
    );
    try {
      o.events.emit(
        new Qo(
          n ? "response:mocked" : "response:bypass",
          {
            requestId: o.data.id,
            request: r,
            response: i,
            isMockedResponse: n
          }
        )
      );
    } finally {
      o.events.removeAllListeners();
    }
  }
  #l = (e, a) => e === a;
  async #u() {
    const e = new Et();
    return this.#n.postMessage("INTEGRITY_CHECK_REQUEST"), this.#n.once("INTEGRITY_CHECK_RESPONSE", (a) => {
      const { checksum: s, packageVersion: n } = a.data;
      s !== "03cb67ac84128e63d7cd722a6e5b7f1e" && Q.warn(
        `The currently registered Service Worker has been generated by a different version of MSW (${n}) and may not be fully compatible with the installed version.

It's recommended you update your worker script by running this command:

  • npx msw init <PUBLIC_DIR>

You can also automate this process and make the worker script update automatically upon the library installations. Read more: https://mswjs.io/docs/cli/init.`
      ), e.resolve();
    }), e;
  }
  async #d() {
    if (this.workerPromise.state === "rejected")
      return;
    se(
      this.#i != null,
      "[ServiceWorkerSource] Failed to print a start message: client confirmation not received"
    );
    const e = await this.#i, [a, s] = await this.workerPromise;
    console.groupCollapsed(
      `%c${Q.formatMessage("Mocking enabled.")}`,
      "color:orangered;font-weight:bold;"
    ), console.log(
      "%cDocumentation: %chttps://mswjs.io/docs",
      "font-weight:bold",
      "font-weight:normal"
    ), console.log("Found an issue? https://github.com/mswjs/msw/issues"), console.log("Worker script URL:", a.scriptURL), console.log("Worker scope:", s.scope), e && console.log("Client ID: %s (%s)", e.id, e.frameType), console.groupEnd();
  }
  #m() {
    console.log(
      `%c${Q.formatMessage("Mocking disabled.")}`,
      "color:orangered;font-weight:bold;"
    );
  }
}, Lu = class extends Sa {
  #e;
  constructor(t) {
    super({ request: t.request }), this.#e = t.event;
  }
  passthrough() {
    this.#e.postMessage("PASSTHROUGH");
  }
  respondWith(t) {
    t && this.#t(t);
  }
  errorWith(t) {
    if (t instanceof Response)
      return this.respondWith(t);
    Q.warn(
      `Uncaught exception in the request handler for "%s %s". This exception has been gracefully handled as a 500 response, however, it's strongly recommended to resolve this error, as it indicates a mistake in your code. If you wish to mock an error response, please see this guide: https://mswjs.io/docs/http/mocking-responses/error-responses`,
      this.data.request.method,
      this.data.request.url
    );
    const e = t instanceof Error ? t : new Error(t?.toString() || "Request failure");
    this.respondWith(
      me.json(
        {
          name: e.name,
          message: e.message,
          stack: e.stack
        },
        {
          status: 500,
          statusText: "Request Handler Error"
        }
      )
    );
  }
  async #t(t) {
    let e, a;
    const s = Hl(t);
    _u() ? (e = t.body, a = t.body == null ? void 0 : [t.body]) : e = t.body == null ? null : await t.clone().arrayBuffer(), this.#e.postMessage(
      "MOCK_RESPONSE",
      {
        ...s,
        body: e
      },
      a
    );
  }
}, mr = async (t) => {
  try {
    return { error: null, data: await t().catch((a) => {
      throw a;
    }) };
  } catch (e) {
    return { error: e, data: null };
  }
};
function fr(t, e = !1) {
  return e ? Object.prototype.toString.call(t).startsWith("[object ") : Object.prototype.toString.call(t) === "[object Object]";
}
function oa(t, e) {
  try {
    return t[e], !0;
  } catch {
    return !1;
  }
}
function Ou(t) {
  return new Response(JSON.stringify(t instanceof Error ? {
    name: t.name,
    message: t.message,
    stack: t.stack
  } : t), {
    status: 500,
    statusText: "Unhandled Exception",
    headers: { "Content-Type": "application/json" }
  });
}
function Rs(t) {
  return t != null && t instanceof Response && oa(t, "type") && t.type === "error";
}
function zu(t) {
  return fr(t, !0) && oa(t, "status") && oa(t, "statusText") && oa(t, "bodyUsed");
}
function Du(t) {
  return t == null || !(t instanceof Error) ? !1 : "code" in t && "errno" in t;
}
async function gr(t) {
  const e = async (r) => r instanceof Error ? (await t.controller.errorWith(r), !0) : Rs(r) ? (await t.controller.respondWith(r), !0) : zu(r) ? (await t.controller.respondWith(r), !0) : fr(r) ? (await t.controller.errorWith(r), !0) : !1, a = async (r) => {
    if (r instanceof na) throw o.error;
    return Du(r) ? (await t.controller.errorWith(r), !0) : r instanceof Response ? await e(r) : !1;
  }, s = new Ia(), n = () => {
    s.reject(t.request.signal?.reason);
  };
  if (t.request.signal) {
    if (t.request.signal.aborted) {
      await t.controller.errorWith(t.request.signal.reason);
      return;
    }
    t.request.signal.addEventListener("abort", n, { once: !0 });
  }
  const o = await mr(async () => {
    const r = Dt(t.emitter, "request", {
      requestId: t.requestId,
      request: t.request,
      controller: t.controller
    });
    await Promise.race([
      s,
      r,
      t.controller.handled
    ]);
  });
  if (t.request.signal?.removeEventListener("abort", n), s.state === "rejected") {
    await t.controller.errorWith(s.rejectionReason);
    return;
  }
  if (o.error) {
    if (await a(o.error)) return;
    if (t.emitter.listenerCount("unhandledException") > 0) {
      const r = new Mt(t.request, {
        passthrough() {
        },
        async respondWith(i) {
          await e(i);
        },
        async errorWith(i) {
          await t.controller.errorWith(i);
        }
      });
      if (await Dt(t.emitter, "unhandledException", {
        error: o.error,
        request: t.request,
        requestId: t.requestId,
        controller: r
      }), r.readyState !== Mt.PENDING) return;
    }
    await t.controller.respondWith(Ou(o.error));
    return;
  }
  return t.controller.readyState === Mt.PENDING ? await t.controller.passthrough() : t.controller.handled;
}
function Xe(t) {
  return Object.assign(/* @__PURE__ */ new TypeError("Failed to fetch"), { cause: t });
}
var $u = [
  "content-encoding",
  "content-language",
  "content-location",
  "content-type",
  "content-length"
], Wa = /* @__PURE__ */ Symbol("kRedirectCount");
async function Nu(t, e) {
  if (e.status !== 303 && t.body != null) return Promise.reject(Xe());
  const a = new URL(t.url);
  let s;
  try {
    s = new URL(e.headers.get("location"), t.url);
  } catch (r) {
    return Promise.reject(Xe(r));
  }
  if (!(s.protocol === "http:" || s.protocol === "https:")) return Promise.reject(Xe("URL scheme must be a HTTP(S) scheme"));
  if (Reflect.get(t, Wa) > 20) return Promise.reject(Xe("redirect count exceeded"));
  if (Object.defineProperty(t, Wa, { value: (Reflect.get(t, Wa) || 0) + 1 }), t.mode === "cors" && (s.username || s.password) && !Fn(a, s)) return Promise.reject(Xe('cross origin not allowed for request mode "cors"'));
  const n = {};
  ([301, 302].includes(e.status) && t.method === "POST" || e.status === 303 && !["HEAD", "GET"].includes(t.method)) && (n.method = "GET", n.body = null, $u.forEach((r) => {
    t.headers.delete(r);
  })), Fn(a, s) || (t.headers.delete("authorization"), t.headers.delete("proxy-authorization"), t.headers.delete("cookie"), t.headers.delete("host")), n.headers = t.headers;
  const o = await fetch(new Request(s, n));
  return Object.defineProperty(o, "redirected", {
    value: !0,
    configurable: !0
  }), o;
}
function Fn(t, e) {
  return t.origin === e.origin && t.origin === "null" || t.protocol === e.protocol && t.hostname === e.hostname && t.port === e.port;
}
var Uu = class extends TransformStream {
  constructor() {
    console.warn("[Interceptors]: Brotli decompression of response streams is not supported in the browser"), super({ transform(t, e) {
      e.enqueue(t);
    } });
  }
}, Wu = class extends TransformStream {
  constructor(t, ...e) {
    super({}, ...e);
    const a = [super.readable, ...t].reduce((s, n) => s.pipeThrough(n));
    Object.defineProperty(this, "readable", { get() {
      return a;
    } });
  }
};
function Fu(t) {
  return t.toLowerCase().split(",").map((e) => e.trim());
}
function Hu(t) {
  if (t === "") return null;
  const e = Fu(t);
  return e.length === 0 ? null : new Wu(e.reduceRight((a, s) => s === "gzip" || s === "x-gzip" ? a.concat(new DecompressionStream("gzip")) : s === "deflate" ? a.concat(new DecompressionStream("deflate")) : s === "br" ? a.concat(new Uu()) : (a.length = 0, a), []));
}
function Bu(t) {
  if (t.body === null) return null;
  const e = Hu(t.headers.get("content-encoding") || "");
  return e ? (t.body.pipeTo(e.writable), e.readable) : null;
}
var Gu = class yr extends As {
  static {
    this.symbol = /* @__PURE__ */ Symbol.for("fetch-interceptor");
  }
  constructor() {
    super(yr.symbol);
  }
  checkEnvironment() {
    return Ts("fetch");
  }
  async setup() {
    const e = this.logger.extend("setup"), a = globalThis.fetch, s = async (n, o) => {
      const r = Ps(), i = new hr(typeof n == "string" && typeof location < "u" && !dr(n) ? new URL(n, location.href) : n, o);
      n instanceof Request && pr(i, n);
      const l = new Ia(), c = new Mt(i, {
        passthrough: async () => {
          this.logger.info("request has not been handled, passthrough...");
          const u = i.clone(), { error: d, data: p } = await mr(() => a(i));
          if (d) return l.reject(d);
          if (this.logger.info("original fetch performed", p), this.emitter.listenerCount("response") > 0) {
            this.logger.info('emitting the "response" event...');
            const h = Ke.clone(p);
            await Dt(this.emitter, "response", {
              response: h,
              isMockedResponse: !1,
              request: u,
              requestId: r
            });
          }
          l.resolve(p);
        },
        respondWith: async (u) => {
          if (Rs(u)) {
            this.logger.info("request has errored!", { response: u }), l.reject(Xe(u));
            return;
          }
          this.logger.info("received mocked response!", { rawResponse: u });
          const d = new Ke(Bu(u) || u.body, {
            url: i.url,
            status: u.status,
            statusText: u.statusText,
            headers: u.headers
          });
          if (Ke.isRedirectResponse(d.status)) {
            if (i.redirect === "error") {
              l.reject(Xe("unexpected redirect"));
              return;
            }
            if (i.redirect === "follow") {
              Nu(i, d).then((p) => {
                l.resolve(p);
              }, (p) => {
                l.reject(p);
              });
              return;
            }
          }
          this.emitter.listenerCount("response") > 0 && (this.logger.info('emitting the "response" event...'), await Dt(this.emitter, "response", {
            response: Ke.clone(d),
            isMockedResponse: !0,
            request: i,
            requestId: r
          })), l.resolve(d);
        },
        errorWith: (u) => {
          this.logger.info("request has been aborted!", { reason: u }), l.reject(u);
        }
      });
      return this.logger.info("[%s] %s", i.method, i.url), this.logger.info("awaiting for the mocked response..."), this.logger.info('emitting the "request" event for %s listener(s)...', this.emitter.listenerCount("request")), await gr({
        request: i,
        requestId: r,
        emitter: this.emitter,
        controller: c
      }), l;
    };
    e.info("patching global fetch..."), this.subscriptions.push(js.applyPatch(globalThis, "fetch", () => s)), e.info("global fetch patched!", globalThis.fetch.name);
  }
};
function Ku(t, e) {
  const a = new Uint8Array(t.byteLength + e.byteLength);
  return a.set(t, 0), a.set(e, t.byteLength), a;
}
var _r = class {
  constructor(t, e) {
    this.NONE = 0, this.CAPTURING_PHASE = 1, this.AT_TARGET = 2, this.BUBBLING_PHASE = 3, this.type = "", this.srcElement = null, this.currentTarget = null, this.eventPhase = 0, this.isTrusted = !0, this.composed = !1, this.cancelable = !0, this.defaultPrevented = !1, this.bubbles = !0, this.lengthComputable = !0, this.loaded = 0, this.total = 0, this.cancelBubble = !1, this.returnValue = !0, this.type = t, this.target = e?.target || null, this.currentTarget = e?.currentTarget || null, this.timeStamp = Date.now();
  }
  composedPath() {
    return [];
  }
  initEvent(t, e, a) {
    this.type = t, this.bubbles = !!e, this.cancelable = !!a;
  }
  preventDefault() {
    this.defaultPrevented = !0;
  }
  stopPropagation() {
  }
  stopImmediatePropagation() {
  }
}, Vu = class extends _r {
  constructor(t, e) {
    super(t), this.lengthComputable = e?.lengthComputable || !1, this.composed = e?.composed || !1, this.loaded = e?.loaded || 0, this.total = e?.total || 0;
  }
}, Yu = typeof ProgressEvent < "u";
function Ju(t, e, a) {
  const s = [
    "error",
    "progress",
    "loadstart",
    "loadend",
    "load",
    "timeout",
    "abort"
  ], n = Yu ? ProgressEvent : Vu;
  return s.includes(e) ? new n(e, {
    lengthComputable: !0,
    loaded: a?.loaded || 0,
    total: a?.total || 0
  }) : new _r(e, {
    target: t,
    currentTarget: t
  });
}
function kr(t, e) {
  if (!(e in t)) return null;
  if (Object.prototype.hasOwnProperty.call(t, e)) return t;
  const a = Reflect.getPrototypeOf(t);
  return a ? kr(a, e) : null;
}
function Fa(t, e) {
  return new Proxy(t, Qu(e));
}
function Qu(t) {
  const { constructorCall: e, methodCall: a, getProperty: s, setProperty: n } = t, o = {};
  return typeof e < "u" && (o.construct = function(r, i, l) {
    const c = Reflect.construct.bind(null, r, i, l);
    return e.call(l, i, c);
  }), o.set = function(r, i, l) {
    const c = () => {
      const u = kr(r, i) || r, d = Reflect.getOwnPropertyDescriptor(u, i);
      return typeof d?.set < "u" ? (d.set.apply(r, [l]), !0) : Reflect.defineProperty(u, i, {
        writable: !0,
        enumerable: !0,
        configurable: !0,
        value: l
      });
    };
    return typeof n < "u" ? n.call(r, [i, l], c) : c();
  }, o.get = function(r, i, l) {
    const c = () => r[i], u = typeof s < "u" ? s.call(r, [i, l], c) : c();
    return typeof u == "function" ? (...d) => {
      const p = u.bind(r, ...d);
      return typeof a < "u" ? a.call(r, [i, d], p) : p();
    } : u;
  }, o;
}
function Xu(t) {
  return [
    "application/xhtml+xml",
    "application/xml",
    "image/svg+xml",
    "text/html",
    "text/xml"
  ].some((e) => t.startsWith(e));
}
function Zu(t) {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}
function e0(t, e) {
  return new Ke(Ke.isResponseWithBody(t.status) ? e : null, {
    url: t.responseURL,
    status: t.status,
    statusText: t.statusText,
    headers: t0(t.getAllResponseHeaders())
  });
}
function t0(t) {
  const e = new Headers(), a = t.split(/[\r\n]+/);
  for (const s of a) {
    if (s.trim() === "") continue;
    const [n, ...o] = s.split(": "), r = o.join(": ");
    e.append(n, r);
  }
  return e;
}
async function Hn(t) {
  const e = t.headers.get("content-length");
  return e != null && e !== "" ? Number(e) : (await t.arrayBuffer()).byteLength;
}
var It = /* @__PURE__ */ Symbol("kIsRequestHandled"), a0 = Is(), Ha = /* @__PURE__ */ Symbol("kFetchRequest"), s0 = class {
  constructor(t, e) {
    this.initialRequest = t, this.logger = e, this.method = "GET", this.url = null, this[It] = !1, this.events = /* @__PURE__ */ new Map(), this.uploadEvents = /* @__PURE__ */ new Map(), this.requestId = Ps(), this.requestHeaders = new Headers(), this.responseBuffer = new Uint8Array(), this.request = Fa(t, {
      setProperty: ([a, s], n) => {
        switch (a) {
          case "ontimeout": {
            const o = a.slice(2);
            return this.request.addEventListener(o, s), n();
          }
          default:
            return n();
        }
      },
      methodCall: ([a, s], n) => {
        switch (a) {
          case "open": {
            const [o, r] = s;
            return typeof r > "u" ? (this.method = "GET", this.url = Bn(o)) : (this.method = o, this.url = Bn(r)), this.logger = this.logger.extend(`${this.method} ${this.url.href}`), this.logger.info("open", this.method, this.url.href), n();
          }
          case "addEventListener": {
            const [o, r] = s;
            return this.registerEvent(o, r), this.logger.info("addEventListener", o, r), n();
          }
          case "setRequestHeader": {
            const [o, r] = s;
            return this.requestHeaders.set(o, r), this.logger.info("setRequestHeader", o, r), n();
          }
          case "send": {
            const [o] = s;
            this.request.addEventListener("load", () => {
              if (typeof this.onResponse < "u") {
                const l = e0(
                  this.request,
                  /**
                  * The `response` property is the right way to read
                  * the ambiguous response body, as the request's "responseType" may differ.
                  * @see https://xhr.spec.whatwg.org/#the-response-attribute
                  */
                  this.request.response
                );
                this.onResponse.call(this, {
                  response: l,
                  isMockedResponse: this[It],
                  request: i,
                  requestId: this.requestId
                });
              }
            });
            const r = typeof o == "string" ? wu(o) : o, i = this.toFetchApiRequest(r);
            this[Ha] = i.clone(), queueMicrotask(() => {
              (this.onRequest?.call(this, {
                request: i,
                requestId: this.requestId
              }) || Promise.resolve()).finally(() => {
                if (!this[It])
                  return this.logger.info("request callback settled but request has not been handled (readystate %d), performing as-is...", this.request.readyState), a0 && this.request.setRequestHeader(iu, this.requestId), n();
              });
            });
            break;
          }
          default:
            return n();
        }
      }
    }), it(this.request, "upload", Fa(this.request.upload, {
      setProperty: ([a, s], n) => {
        switch (a) {
          case "onloadstart":
          case "onprogress":
          case "onaboart":
          case "onerror":
          case "onload":
          case "ontimeout":
          case "onloadend": {
            const o = a.slice(2);
            this.registerUploadEvent(o, s);
          }
        }
        return n();
      },
      methodCall: ([a, s], n) => {
        switch (a) {
          case "addEventListener": {
            const [o, r] = s;
            return this.registerUploadEvent(o, r), this.logger.info("upload.addEventListener", o, r), n();
          }
        }
      }
    }));
  }
  registerEvent(t, e) {
    const a = (this.events.get(t) || []).concat(e);
    this.events.set(t, a), this.logger.info('registered event "%s"', t, e);
  }
  registerUploadEvent(t, e) {
    const a = (this.uploadEvents.get(t) || []).concat(e);
    this.uploadEvents.set(t, a), this.logger.info('registered upload event "%s"', t, e);
  }
  /**
  * Responds to the current request with the given
  * Fetch API `Response` instance.
  */
  async respondWith(t) {
    if (this[It] = !0, this[Ha]) {
      const s = await Hn(this[Ha]);
      this.trigger("loadstart", this.request.upload, {
        loaded: 0,
        total: s
      }), this.trigger("progress", this.request.upload, {
        loaded: s,
        total: s
      }), this.trigger("load", this.request.upload, {
        loaded: s,
        total: s
      }), this.trigger("loadend", this.request.upload, {
        loaded: s,
        total: s
      });
    }
    this.logger.info("responding with a mocked response: %d %s", t.status, t.statusText), it(this.request, "status", t.status), it(this.request, "statusText", t.statusText), it(this.request, "responseURL", this.url.href), this.request.getResponseHeader = new Proxy(this.request.getResponseHeader, { apply: (s, n, o) => {
      if (this.logger.info("getResponseHeader", o[0]), this.request.readyState < this.request.HEADERS_RECEIVED)
        return this.logger.info("headers not received yet, returning null"), null;
      const r = t.headers.get(o[0]);
      return this.logger.info('resolved response header "%s" to', o[0], r), r;
    } }), this.request.getAllResponseHeaders = new Proxy(this.request.getAllResponseHeaders, { apply: () => {
      if (this.logger.info("getAllResponseHeaders"), this.request.readyState < this.request.HEADERS_RECEIVED)
        return this.logger.info("headers not received yet, returning empty string"), "";
      const s = Array.from(t.headers.entries()).map(([n, o]) => `${n}: ${o}`).join(`\r
`);
      return this.logger.info("resolved all response headers to", s), s;
    } }), Object.defineProperties(this.request, {
      response: {
        enumerable: !0,
        configurable: !1,
        get: () => this.response
      },
      responseText: {
        enumerable: !0,
        configurable: !1,
        get: () => this.responseText
      },
      responseXML: {
        enumerable: !0,
        configurable: !1,
        get: () => this.responseXML
      }
    });
    const e = await Hn(t.clone());
    this.logger.info("calculated response body length", e), this.trigger("loadstart", this.request, {
      loaded: 0,
      total: e
    }), this.setReadyState(this.request.HEADERS_RECEIVED), this.setReadyState(this.request.LOADING);
    const a = () => {
      this.logger.info("finalizing the mocked response..."), this.setReadyState(this.request.DONE), this.trigger("load", this.request, {
        loaded: this.responseBuffer.byteLength,
        total: e
      }), this.trigger("loadend", this.request, {
        loaded: this.responseBuffer.byteLength,
        total: e
      });
    };
    if (t.body) {
      this.logger.info("mocked response has body, streaming...");
      const s = t.body.getReader(), n = async () => {
        const { value: o, done: r } = await s.read();
        if (r) {
          this.logger.info("response body stream done!"), a();
          return;
        }
        o && (this.logger.info("read response body chunk:", o), this.responseBuffer = Ku(this.responseBuffer, o), this.trigger("progress", this.request, {
          loaded: this.responseBuffer.byteLength,
          total: e
        })), n();
      };
      n();
    } else a();
  }
  responseBufferToText() {
    return xu(this.responseBuffer);
  }
  get response() {
    if (this.logger.info("getResponse (responseType: %s)", this.request.responseType), this.request.readyState !== this.request.DONE) return null;
    switch (this.request.responseType) {
      case "json": {
        const t = Zu(this.responseBufferToText());
        return this.logger.info("resolved response JSON", t), t;
      }
      case "arraybuffer": {
        const t = Su(this.responseBuffer);
        return this.logger.info("resolved response ArrayBuffer", t), t;
      }
      case "blob": {
        const t = this.request.getResponseHeader("Content-Type") || "text/plain", e = new Blob([this.responseBufferToText()], { type: t });
        return this.logger.info("resolved response Blob (mime type: %s)", e, t), e;
      }
      default: {
        const t = this.responseBufferToText();
        return this.logger.info('resolving "%s" response type as text', this.request.responseType, t), t;
      }
    }
  }
  get responseText() {
    if (se(this.request.responseType === "" || this.request.responseType === "text", "InvalidStateError: The object is in invalid state."), this.request.readyState !== this.request.LOADING && this.request.readyState !== this.request.DONE) return "";
    const t = this.responseBufferToText();
    return this.logger.info('getResponseText: "%s"', t), t;
  }
  get responseXML() {
    if (se(this.request.responseType === "" || this.request.responseType === "document", "InvalidStateError: The object is in invalid state."), this.request.readyState !== this.request.DONE) return null;
    const t = this.request.getResponseHeader("Content-Type") || "";
    return typeof DOMParser > "u" ? (console.warn("Cannot retrieve XMLHttpRequest response body as XML: DOMParser is not defined. You are likely using an environment that is not browser or does not polyfill browser globals correctly."), null) : Xu(t) ? new DOMParser().parseFromString(this.responseBufferToText(), t) : null;
  }
  errorWith(t) {
    this[It] = !0, this.logger.info("responding with an error"), this.setReadyState(this.request.DONE), this.trigger("error", this.request), this.trigger("loadend", this.request);
  }
  /**
  * Transitions this request's `readyState` to the given one.
  */
  setReadyState(t) {
    if (this.logger.info("setReadyState: %d -> %d", this.request.readyState, t), this.request.readyState === t) {
      this.logger.info("ready state identical, skipping transition...");
      return;
    }
    it(this.request, "readyState", t), this.logger.info("set readyState to: %d", t), t !== this.request.UNSENT && (this.logger.info('triggering "readystatechange" event...'), this.trigger("readystatechange", this.request));
  }
  /**
  * Triggers given event on the `XMLHttpRequest` instance.
  */
  trigger(t, e, a) {
    const s = e[`on${t}`], n = Ju(e, t, a);
    this.logger.info('trigger "%s"', t, a || ""), typeof s == "function" && (this.logger.info('found a direct "%s" callback, calling...', t), s.call(e, n));
    const o = e instanceof XMLHttpRequestUpload ? this.uploadEvents : this.events;
    for (const [r, i] of o) r === t && (this.logger.info('found %d listener(s) for "%s" event, calling...', i.length, t), i.forEach((l) => l.call(e, n)));
  }
  /**
  * Converts this `XMLHttpRequest` instance into a Fetch API `Request` instance.
  */
  toFetchApiRequest(t) {
    this.logger.info("converting request to a Fetch API Request...");
    const e = t instanceof Document ? t.documentElement.innerText : t, a = new hr(this.url.href, {
      method: this.method,
      headers: this.requestHeaders,
      credentials: this.request.withCredentials ? "include" : "same-origin",
      body: ["GET", "HEAD"].includes(this.method.toUpperCase()) ? null : e
    });
    return it(a, "headers", Fa(a.headers, { methodCall: ([s, n], o) => {
      switch (s) {
        case "append":
        case "set": {
          const [r, i] = n;
          this.request.setRequestHeader(r, i);
          break;
        }
        case "delete": {
          const [r] = n;
          console.warn(`XMLHttpRequest: Cannot remove a "${r}" header from the Fetch API representation of the "${a.method} ${a.url}" request. XMLHttpRequest headers cannot be removed.`);
          break;
        }
      }
      return o();
    } })), pr(a, this.request), this.logger.info("converted request to a Fetch API Request!", a), a;
  }
};
function Bn(t) {
  return typeof location > "u" ? new URL(t) : new URL(t.toString(), location.href);
}
function it(t, e, a) {
  Reflect.defineProperty(t, e, {
    writable: !0,
    enumerable: !0,
    value: a
  });
}
function n0({ emitter: t, logger: e }) {
  return new Proxy(globalThis.XMLHttpRequest, { construct(a, s, n) {
    e.info("constructed new XMLHttpRequest");
    const o = Reflect.construct(a, s, n), r = Object.getOwnPropertyDescriptors(a.prototype);
    for (const l in r) Reflect.defineProperty(o, l, r[l]);
    const i = new s0(o, e);
    return i.onRequest = async function({ request: l, requestId: c }) {
      const u = new Mt(l, {
        passthrough: () => {
          this.logger.info("no mocked response received, performing request as-is...");
        },
        respondWith: async (d) => {
          if (Rs(d)) {
            this.errorWith(/* @__PURE__ */ new TypeError("Network error"));
            return;
          }
          await this.respondWith(d);
        },
        errorWith: (d) => {
          this.logger.info("request errored!", { error: d }), d instanceof Error && this.errorWith(d);
        }
      });
      this.logger.info("awaiting mocked response..."), this.logger.info('emitting the "request" event for %s listener(s)...', t.listenerCount("request")), await gr({
        request: l,
        requestId: c,
        controller: u,
        emitter: t
      });
    }, i.onResponse = async function({ response: l, isMockedResponse: c, request: u, requestId: d }) {
      this.logger.info('emitting the "response" event for %s listener(s)...', t.listenerCount("response")), t.emit("response", {
        response: l,
        isMockedResponse: c,
        request: u,
        requestId: d
      });
    }, i.request;
  } });
}
var o0 = class br extends As {
  static {
    this.symbol = /* @__PURE__ */ Symbol.for("xhr-interceptor");
  }
  constructor() {
    super(br.symbol);
  }
  checkEnvironment() {
    return Ts("XMLHttpRequest");
  }
  setup() {
    const e = this.logger.extend("setup");
    e.info("patching global XMLHttpRequest..."), this.subscriptions.push(js.applyPatch(globalThis, "XMLHttpRequest", () => n0({
      emitter: this.emitter,
      logger: this.logger
    }))), e.info("global XMLHttpRequest patched!", globalThis.XMLHttpRequest.name);
  }
}, r0 = class extends ar {
  constructor(t) {
    super({
      interceptors: [new o0(), new Gu()]
    }), this.options = t;
  }
  options;
  enable() {
    super.enable(), this.options.quiet || this.#e();
  }
  disable() {
    super.disable(), this.options.quiet || this.#t();
  }
  #e() {
    console.groupCollapsed(
      `%c${Q.formatMessage("Mocking enabled (fallback mode).")}`,
      "color:orangered;font-weight:bold;"
    ), console.log(
      "%cDocumentation: %chttps://mswjs.io/docs",
      "font-weight:bold",
      "font-weight:normal"
    ), console.log("Found an issue? https://github.com/mswjs/msw/issues"), console.groupEnd();
  }
  #t() {
    console.log(
      `%c${Q.formatMessage("Mocking disabled.")}`,
      "color:orangered;font-weight:bold;"
    );
  }
}, i0 = "/mockServiceWorker.js";
function c0(...t) {
  se(
    !Is(),
    Q.formatMessage(
      "Failed to execute `setupWorker` in a non-browser environment"
    )
  );
  const e = Pl({
    sources: [],
    handlers: t
  });
  return {
    async start(a) {
      if (a?.waitUntilReady != null && Q.warn(
        'The "waitUntilReady" option has been deprecated. Please remove it from this "worker.start()" call. Follow the recommended Browser integration (https://mswjs.io/docs/integrations/browser) to eliminate any race conditions between the Service Worker registration and any requests made by your application on initial render.'
      ), e.readyState === cs.ENABLED) {
        Q.warn(
          'Found a redundant "worker.start()" call. Note that starting the worker while mocking is already enabled will have no effect. Consider removing this "worker.start()" call.'
        );
        return;
      }
      const s = qs() ? await Wn.from({
        serviceWorker: {
          url: a?.serviceWorker?.url?.toString() || i0,
          options: a?.serviceWorker?.options
        },
        findWorker: a?.findWorker,
        quiet: a?.quiet
      }) : new r0({
        quiet: a?.quiet
      });
      if (e.configure({
        sources: [
          s,
          new ar({
            interceptors: [new yu()]
          })
        ],
        onUnhandledFrame: Fl(() => a?.onUnhandledRequest || "warn"),
        context: {
          quiet: a?.quiet
        }
      }), await e.enable(), s instanceof Wn) {
        const [, n] = await s.workerPromise;
        return n;
      }
    },
    stop() {
      if (e.readyState === cs.DISABLED) {
        Q.warn(
          'Found a redundant "worker.stop()" call. Notice that stopping the worker after it has already been stopped has no effect. Consider removing this "worker.stop()" call.'
        );
        return;
      }
      e.disable(), window.postMessage({ type: "msw/worker:stop" });
    },
    events: e.events,
    use: e.use.bind(e),
    resetHandlers: e.resetHandlers.bind(e),
    restoreHandlers: e.restoreHandlers.bind(e),
    listHandlers: e.listHandlers.bind(e)
  };
}
const l0 = "cmp_admin_demo_synthetic_v2_0001", tt = "/v2", vr = "/v2/api/v2", u0 = "/v2/api/v2/cpamp", mt = "2.0.0-beta.2", Ae = "8.0.55", wr = "cli-proxy-auth", d0 = "cli-proxy-language", Gn = "cpamp_v2_demo_booted", Kn = "cpamp_v2_redirect", h0 = "enc::v2::", p0 = "cli-proxy-api-webui::secure-storage", Vn = new TextEncoder();
function m0(t, e) {
  const a = new Uint8Array(t.length);
  for (let s = 0; s < t.length; s += 1)
    a[s] = t[s] ^ e[s % e.length];
  return a;
}
function f0(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 1)
    e += String.fromCharCode(t[a]);
  return btoa(e);
}
function g0(t, e = window.location.host) {
  if (!t) return t;
  const a = Vn.encode(`${p0}|v2|${e}`), s = m0(Vn.encode(t), a);
  return `${h0}${f0(s)}`;
}
function y0(t = window.location.origin) {
  return new URL(`${vr}/cpamp`, t).toString();
}
function _0(t = window.location.origin) {
  const e = y0(t);
  return {
    state: {
      apiBase: e,
      managementKey: l0,
      rememberPassword: !0,
      serverVersion: mt,
      serverBuildDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      sessionMode: "manager_embedded",
      sessionPanelBase: e
    },
    version: 0
  };
}
function xr() {
  try {
    return localStorage.getItem(wr) !== null;
  } catch {
    return !1;
  }
}
function fa(t = window.location.origin, e = window.location.host) {
  try {
    const a = _0(t), s = JSON.stringify(a);
    localStorage.setItem(wr, g0(s, e));
  } catch {
  }
}
function k0(t = window.location.origin, e = window.location.host) {
  try {
    return sessionStorage.getItem(Gn) === "1" ? xr() : (fa(t, e), sessionStorage.setItem(Gn, "1"), !0);
  } catch {
    return fa(t, e), !0;
  }
}
function b0() {
  try {
    const e = localStorage.getItem(d0);
    if (e) {
      if (e.includes("en")) return !1;
      if (e.includes("zh")) return !0;
    }
  } catch {
  }
  const t = document.documentElement.lang || "";
  return t ? t.toLowerCase().startsWith("zh") : (navigator.language || "zh").toLowerCase().startsWith("zh");
}
const v0 = `
#cpamp-v2-demo-badge {
  position: fixed;
  right: 14px;
  bottom: 14px;
  z-index: 950;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.36);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.28);
  font: 600 12px/1.35 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  letter-spacing: 0.01em;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  transition: opacity 0.15s ease, visibility 0.15s ease;
}
#cpamp-v2-demo-badge .cpamp-demo-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.28);
  flex: none;
}
#cpamp-v2-demo-badge .cpamp-demo-label {
  white-space: nowrap;
  user-select: none;
}
#cpamp-v2-demo-badge .cpamp-demo-sep {
  width: 1px;
  height: 12px;
  background: rgba(148, 163, 184, 0.35);
  flex: none;
}
#cpamp-v2-demo-badge .cpamp-demo-action {
  appearance: none;
  border: 0;
  margin: 0;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}
#cpamp-v2-demo-badge .cpamp-demo-action:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}
#cpamp-v2-demo-badge .cpamp-demo-action.cpamp-demo-primary {
  background: rgba(16, 185, 129, 0.26);
  color: #a7f3d0;
}
#cpamp-v2-demo-badge .cpamp-demo-action.cpamp-demo-primary:hover {
  background: rgba(16, 185, 129, 0.42);
  color: #ffffff;
}
#cpamp-v2-demo-badge .cpamp-demo-reenter[hidden] {
  display: none;
}
body:has(.sidebar.open, [role="dialog"]) #cpamp-v2-demo-badge {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
@media (max-width: 640px) {
  #cpamp-v2-demo-badge {
    right: 8px;
    bottom: 8px;
    padding: 5px 8px;
    gap: 6px;
    font-size: 11px;
  }
  #cpamp-v2-demo-badge .cpamp-demo-label {
    max-width: 96px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
`;
function w0(t) {
  if (document.getElementById("cpamp-v2-demo-badge")) return;
  const e = document.createElement("style");
  e.id = "cpamp-v2-demo-badge-style", e.textContent = v0, document.head.appendChild(e);
  const a = document.createElement("div");
  a.id = "cpamp-v2-demo-badge", a.setAttribute("role", "region"), a.setAttribute("aria-label", "CPAMP v2 Beta Demo Controls");
  const s = document.createElement("span");
  s.className = "cpamp-demo-dot", s.setAttribute("aria-hidden", "true");
  const n = document.createElement("span");
  n.className = "cpamp-demo-label";
  const o = document.createElement("span");
  o.className = "cpamp-demo-sep", o.setAttribute("aria-hidden", "true");
  const r = document.createElement("button");
  r.type = "button", r.className = "cpamp-demo-action cpamp-demo-primary cpamp-demo-reenter", r.addEventListener("click", () => t.onReenter());
  const i = document.createElement("button");
  i.type = "button", i.className = "cpamp-demo-action", i.addEventListener("click", () => t.onReset());
  const l = document.createElement("a");
  l.className = "cpamp-demo-action", l.href = "/", a.append(s, n, o, r, i, l), document.body.appendChild(a);
  const c = () => {
    const d = b0();
    n.textContent = d ? "v2 Beta 演示" : "v2 Beta Demo", r.textContent = d ? "一键进入演示" : "Enter Demo", i.textContent = d ? "重置数据" : "Reset", l.textContent = d ? "1.x 演示" : "1.x Demo";
    const p = xr();
    r.hidden = p;
  };
  c(), new MutationObserver(() => c()).observe(document.documentElement, {
    attributes: !0,
    attributeFilter: ["lang"]
  }), window.setInterval(c, 1200);
}
function x0() {
  ae(
    typeof URL < "u",
    Q.formatMessage(
      `Global "URL" class is not defined. This likely means that you're running MSW in an environment that doesn't support all Node.js standard API (e.g. React Native). If that's the case, please use an appropriate polyfill for the "URL" class, like "react-native-url-polyfill".`
    )
  );
}
function S0(t, e) {
  return t.toLowerCase() === e.toLowerCase();
}
function C0(t) {
  return t < 300 ? "#69AB32" : t < 400 ? "#F0BB4B" : "#E95F5D";
}
async function E0(t) {
  const a = await t.clone().text();
  return {
    url: new URL(t.url),
    method: t.method,
    headers: Object.fromEntries(t.headers.entries()),
    body: a
  };
}
const { message: I0 } = Po;
async function A0(t) {
  const e = t.clone(), a = await e.text(), s = e.status || 200, n = e.statusText || I0[s] || "OK";
  return {
    status: s,
    statusText: n,
    headers: Object.fromEntries(e.headers.entries()),
    body: a
  };
}
var P0 = Object.create, Sr = Object.defineProperty, j0 = Object.getOwnPropertyDescriptor, Cr = Object.getOwnPropertyNames, T0 = Object.getPrototypeOf, M0 = Object.prototype.hasOwnProperty, q0 = (t, e) => function() {
  return e || (0, t[Cr(t)[0]])((e = { exports: {} }).exports, e), e.exports;
}, R0 = (t, e, a, s) => {
  if (e && typeof e == "object" || typeof e == "function")
    for (let n of Cr(e))
      !M0.call(t, n) && n !== a && Sr(t, n, { get: () => e[n], enumerable: !(s = j0(e, n)) || s.enumerable });
  return t;
}, L0 = (t, e, a) => (a = t != null ? P0(T0(t)) : {}, R0(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  Sr(a, "default", { value: t, enumerable: !0 }),
  t
)), O0 = q0({
  "node_modules/.pnpm/cookie@1.1.1/node_modules/cookie/dist/index.js"(t) {
    Object.defineProperty(t, "__esModule", { value: !0 }), t.parseCookie = l, t.parse = l, t.stringifyCookie = c, t.stringifySetCookie = u, t.serialize = u, t.parseSetCookie = d, t.stringifySetCookie = u, t.serialize = u;
    var e = /^[\u0021-\u003A\u003C\u003E-\u007E]+$/, a = /^[\u0021-\u003A\u003C-\u007E]*$/, s = /^([.]?[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i, n = /^[\u0020-\u003A\u003D-\u007E]*$/, o = /^-?\d+$/, r = Object.prototype.toString, i = /* @__PURE__ */ (() => {
      const g = function() {
      };
      return g.prototype = /* @__PURE__ */ Object.create(null), g;
    })();
    function l(g, b) {
      const x = new i(), y = g.length;
      if (y < 2)
        return x;
      const P = b?.decode || C;
      let q = 0;
      do {
        const L = h(g, q, y);
        if (L === -1)
          break;
        const D = p(g, q, y);
        if (L > D) {
          q = g.lastIndexOf(";", L - 1) + 1;
          continue;
        }
        const z = _(g, q, L);
        x[z] === void 0 && (x[z] = P(_(g, L + 1, D))), q = D + 1;
      } while (q < y);
      return x;
    }
    function c(g, b) {
      const x = b?.encode || encodeURIComponent, y = [];
      for (const P of Object.keys(g)) {
        const q = g[P];
        if (q === void 0)
          continue;
        if (!e.test(P))
          throw new TypeError(`cookie name is invalid: ${P}`);
        const L = x(q);
        if (!a.test(L))
          throw new TypeError(`cookie val is invalid: ${q}`);
        y.push(`${P}=${L}`);
      }
      return y.join("; ");
    }
    function u(g, b, x) {
      const y = typeof g == "object" ? g : { ...x, name: g, value: String(b) }, q = (typeof b == "object" ? b : x)?.encode || encodeURIComponent;
      if (!e.test(y.name))
        throw new TypeError(`argument name is invalid: ${y.name}`);
      const L = y.value ? q(y.value) : "";
      if (!a.test(L))
        throw new TypeError(`argument val is invalid: ${y.value}`);
      let D = y.name + "=" + L;
      if (y.maxAge !== void 0) {
        if (!Number.isInteger(y.maxAge))
          throw new TypeError(`option maxAge is invalid: ${y.maxAge}`);
        D += "; Max-Age=" + y.maxAge;
      }
      if (y.domain) {
        if (!s.test(y.domain))
          throw new TypeError(`option domain is invalid: ${y.domain}`);
        D += "; Domain=" + y.domain;
      }
      if (y.path) {
        if (!n.test(y.path))
          throw new TypeError(`option path is invalid: ${y.path}`);
        D += "; Path=" + y.path;
      }
      if (y.expires) {
        if (!f(y.expires) || !Number.isFinite(y.expires.valueOf()))
          throw new TypeError(`option expires is invalid: ${y.expires}`);
        D += "; Expires=" + y.expires.toUTCString();
      }
      if (y.httpOnly && (D += "; HttpOnly"), y.secure && (D += "; Secure"), y.partitioned && (D += "; Partitioned"), y.priority)
        switch (typeof y.priority == "string" ? y.priority.toLowerCase() : void 0) {
          case "low":
            D += "; Priority=Low";
            break;
          case "medium":
            D += "; Priority=Medium";
            break;
          case "high":
            D += "; Priority=High";
            break;
          default:
            throw new TypeError(`option priority is invalid: ${y.priority}`);
        }
      if (y.sameSite)
        switch (typeof y.sameSite == "string" ? y.sameSite.toLowerCase() : y.sameSite) {
          case !0:
          case "strict":
            D += "; SameSite=Strict";
            break;
          case "lax":
            D += "; SameSite=Lax";
            break;
          case "none":
            D += "; SameSite=None";
            break;
          default:
            throw new TypeError(`option sameSite is invalid: ${y.sameSite}`);
        }
      return D;
    }
    function d(g, b) {
      const x = b?.decode || C, y = g.length, P = p(g, 0, y), q = h(g, 0, P), L = q === -1 ? { name: "", value: x(_(g, 0, P)) } : {
        name: _(g, 0, q),
        value: x(_(g, q + 1, P))
      };
      let D = P + 1;
      for (; D < y; ) {
        const z = p(g, D, y), $ = h(g, D, z), X = $ === -1 ? _(g, D, z) : _(g, D, $), H = $ === -1 ? void 0 : _(g, $ + 1, z);
        switch (X.toLowerCase()) {
          case "httponly":
            L.httpOnly = !0;
            break;
          case "secure":
            L.secure = !0;
            break;
          case "partitioned":
            L.partitioned = !0;
            break;
          case "domain":
            L.domain = H;
            break;
          case "path":
            L.path = H;
            break;
          case "max-age":
            H && o.test(H) && (L.maxAge = Number(H));
            break;
          case "expires":
            if (!H)
              break;
            const Z = new Date(H);
            Number.isFinite(Z.valueOf()) && (L.expires = Z);
            break;
          case "priority":
            if (!H)
              break;
            const he = H.toLowerCase();
            (he === "low" || he === "medium" || he === "high") && (L.priority = he);
            break;
          case "samesite":
            if (!H)
              break;
            const J = H.toLowerCase();
            (J === "lax" || J === "strict" || J === "none") && (L.sameSite = J);
            break;
        }
        D = z + 1;
      }
      return L;
    }
    function p(g, b, x) {
      const y = g.indexOf(";", b);
      return y === -1 ? x : y;
    }
    function h(g, b, x) {
      const y = g.indexOf("=", b);
      return y < x ? y : -1;
    }
    function _(g, b, x) {
      let y = b, P = x;
      do {
        const q = g.charCodeAt(y);
        if (q !== 32 && q !== 9)
          break;
      } while (++y < P);
      for (; P > y; ) {
        const q = g.charCodeAt(P - 1);
        if (q !== 32 && q !== 9)
          break;
        P--;
      }
      return g.slice(y, P);
    }
    function C(g) {
      if (g.indexOf("%") === -1)
        return g;
      try {
        return decodeURIComponent(g);
      } catch {
        return g;
      }
    }
    function f(g) {
      return r.call(g) === "[object Date]";
    }
  }
}), Yn = L0(O0()), Er = Yn.default || Yn, z0 = Er.parse, D0 = Er.serialize;
function Ir(t) {
  const e = z0(t), a = {};
  for (const s in e)
    typeof e[s] < "u" && (a[s] = e[s]);
  return a;
}
function Jn() {
  return Ir(document.cookie);
}
function $0(t) {
  if (typeof document > "u" || typeof location > "u")
    return {};
  switch (t.credentials) {
    case "same-origin": {
      const e = new URL(t.url);
      return location.origin === e.origin ? Jn() : {};
    }
    case "include":
      return Jn();
    default:
      return {};
  }
}
function N0(t) {
  const e = t.headers.get("cookie"), a = e ? Ir(e) : {}, s = $0(t);
  for (const r in s)
    t.headers.append(
      "cookie",
      D0(r, s[r])
    );
  const n = Go.getCookies(t.url), o = Object.fromEntries(
    n.map((r) => [r.key, r.value])
  );
  for (const r of n)
    t.headers.append("cookie", r.toString());
  return {
    ...s,
    ...o,
    ...a
  };
}
var Be = /* @__PURE__ */ ((t) => (t.HEAD = "HEAD", t.GET = "GET", t.POST = "POST", t.PUT = "PUT", t.PATCH = "PATCH", t.OPTIONS = "OPTIONS", t.DELETE = "DELETE", t))(Be || {});
class U0 extends Ot {
  constructor(e, a, s, n) {
    const o = typeof a == "function" ? "[custom predicate]" : a;
    super({
      info: {
        header: `${e}${o ? ` ${o}` : ""}`,
        path: a,
        method: e
      },
      resolver: s,
      options: n
    }), this.checkRedundantQueryParameters();
  }
  checkRedundantQueryParameters() {
    const { method: e, path: a } = this.info;
    !a || a instanceof RegExp || typeof a == "function" || Yo(a) === a || Q.warn(
      `Found a redundant usage of query parameters in the request handler URL for "${e} ${a}". Please match against a path instead and access query parameters using "new URL(request.url).searchParams" instead. Learn more: https://mswjs.io/docs/http/intercepting-requests#querysearch-parameters`
    );
  }
  async parse(e) {
    const a = new URL(e.request.url), s = N0(e.request);
    if (typeof this.info.path == "function") {
      const o = await this.info.path({
        request: e.request,
        cookies: s
      });
      return {
        match: typeof o == "boolean" ? {
          matches: o,
          params: {}
        } : o,
        cookies: s
      };
    }
    return {
      match: this.info.path ? _l(a, this.info.path, e.resolutionContext?.baseUrl) : { matches: !1, params: {} },
      cookies: s
    };
  }
  async predicate(e) {
    const a = this.matchMethod(e.request.method), s = e.parsedResult.match.matches;
    return a && s;
  }
  matchMethod(e) {
    return this.info.method instanceof RegExp ? this.info.method.test(e) : S0(this.info.method, e);
  }
  extendResolverArgs(e) {
    return {
      params: e.parsedResult.match?.params || {},
      cookies: e.parsedResult.cookies
    };
  }
  async log(e) {
    const a = wo(e.request.url), s = await E0(e.request), n = await A0(e.response), o = C0(n.status);
    console.groupCollapsed(
      Q.formatMessage(
        `${kl()} ${e.request.method} ${a} (%c${n.status} ${n.statusText}%c)`
      ),
      `color:${o}`,
      "color:inherit"
    ), console.log("Request", s), console.log("Handler:", this), console.log("Response", n), console.groupEnd();
  }
}
function $e(t) {
  return (e, a, s = {}) => new U0(t, e, a, s);
}
const k = {
  all: $e(/.+/),
  head: $e(Be.HEAD),
  get: $e(Be.GET),
  post: $e(Be.POST),
  put: $e(Be.PUT),
  delete: $e(Be.DELETE),
  patch: $e(Be.PATCH),
  options: $e(Be.OPTIONS)
};
x0();
function m(t, e = 200, a) {
  return me.json(t, {
    status: e,
    headers: {
      "Cache-Control": "no-store",
      ...a
    }
  });
}
function O(t, e, a, s) {
  return me.json(
    {
      error: e,
      code: e,
      message: a,
      ...s ?? {}
    },
    {
      status: t,
      headers: { "Cache-Control": "no-store" }
    }
  );
}
function Rt(t, e = "text/plain; charset=utf-8", a = 200, s) {
  return new me(t, {
    status: a,
    headers: {
      "Content-Type": e,
      "Cache-Control": "no-store",
      ...s
    }
  });
}
function hs() {
  return new me(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" }
  });
}
function B(t) {
  const e = t.startsWith("/") ? t : `/${t}`;
  return `*${vr}${e}`;
}
function A(t) {
  const e = t.startsWith("/") ? t : `/${t}`;
  return `*${u0}${e}`;
}
async function U(t) {
  try {
    const e = await t.text();
    return e.trim() ? JSON.parse(e) : {};
  } catch {
    return {};
  }
}
function W0(t) {
  const e = t.headers.get("authorization") ?? t.headers.get("Authorization") ?? "", a = /^Bearer\s+(.+)$/i.exec(e.trim());
  return a ? a[1].trim() : (t.headers.get("x-management-key") ?? t.headers.get("X-Management-Key") ?? "").trim();
}
function v(t) {
  return W0(t) ? null : O(401, "unauthorized", "Missing demo authorization token");
}
function j(t) {
  return structuredClone(t);
}
function ee(t) {
  let e = 2166136261, a = 2654435769, s = 2246822507, n = 3266489909;
  for (let r = 0; r < t.length; r += 1) {
    const i = t.charCodeAt(r);
    e = Math.imul(e ^ i, 16777619) >>> 0, a = Math.imul(a ^ i + r, 668265261) >>> 0, s = Math.imul(s ^ i << 3, 374761393) >>> 0, n = Math.imul(n ^ i + 31, 2654435761) >>> 0;
  }
  return [e, a, s, n, e ^ s, a ^ n, e + a >>> 0, s + n >>> 0].map((r) => r.toString(16).padStart(8, "0")).join("");
}
function M() {
  return Date.now();
}
function Ls(t, e = Date.now()) {
  return new Date(e - t).toISOString();
}
function Je(t, e = Date.now()) {
  return new Date(e + t).toISOString();
}
function te(t, e = Date.now()) {
  return Ls(t * 6e4, e);
}
function Ce(t, e = Date.now()) {
  return Ls(t * 36e5, e);
}
function qe(t, e = Date.now()) {
  return Ls(t * 864e5, e);
}
function Ar(t) {
  const e = t.getFullYear(), a = String(t.getMonth() + 1).padStart(2, "0"), s = String(t.getDate()).padStart(2, "0");
  return `${e}-${a}-${s}`;
}
function Pr(t, e = Date.now()) {
  const a = [];
  for (let s = t - 1; s >= 0; s -= 1)
    a.push(Ar(new Date(e - s * 864e5)));
  return a;
}
function F0(t, e = Date.now()) {
  const a = [];
  for (let s = t - 1; s >= 0; s -= 1) {
    const n = new Date(e - s * 36e5), o = String(n.getMonth() + 1).padStart(2, "0"), r = String(n.getDate()).padStart(2, "0"), i = String(n.getHours()).padStart(2, "0");
    a.push(`${o}-${r} ${i}:00`);
  }
  return a;
}
function Os(t) {
  let e = t >>> 0;
  return () => {
    e = e + 1831565813 >>> 0;
    let a = Math.imul(e ^ e >>> 15, 1 | e);
    return a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a, ((a ^ a >>> 14) >>> 0) / 4294967296;
  };
}
const ga = "/v1", H0 = "inst_demo_cpamp_v2_0001", B0 = "adm_demo_cpamp_v2_0001", Qn = "op_demo_cpamp_v2_0001", G0 = "/var/lib/cpamp/cpamp.db", jr = "cpa-builtin-demo-01", ps = "sha256:8f4e2b91c0d3a76541e2f9b8c7d6e5a4031298ab76cd54ef3210fedcba987654", ms = /^[a-f0-9]{32}$/, Tr = [
  {
    id: "routing",
    prefix: "routing",
    paths: [
      "routing.strategy",
      "routing.session-affinity",
      "routing.session-affinity-ttl",
      "routing.session-affinity-subagents",
      "routing.session-affinity-rebind-on",
      "routing.force-model-prefix"
    ]
  },
  {
    id: "quota",
    prefix: "quota-exceeded",
    paths: ["quota-exceeded.switch-project", "quota-exceeded.switch-preview-model"]
  },
  {
    id: "retry",
    prefix: "routing.retry",
    paths: [
      "routing.retry.request-retry",
      "routing.retry.max-retry-credentials",
      "routing.retry.max-retry-interval"
    ]
  },
  {
    id: "cooldown",
    prefix: "routing.cooldown",
    paths: [
      "routing.cooldown.disable-cooling",
      "routing.cooldown.save-cooldown-status",
      "routing.cooldown.transient-error-cooldown-seconds"
    ]
  },
  {
    id: "oauth",
    prefix: "oauth",
    paths: ["oauth.auth-auto-refresh-workers"]
  },
  {
    id: "request",
    prefix: "requests",
    paths: [
      "requests.proxy-url",
      "requests.tls-handshake-timeout-seconds",
      "requests.passthrough-headers",
      "requests.nonstream-keepalive-interval"
    ]
  },
  {
    id: "streaming",
    prefix: "requests.streaming",
    paths: [
      "requests.streaming.keepalive-seconds",
      "requests.streaming.bootstrap-retries",
      "requests.streaming.send-keepalive-before-ft"
    ]
  },
  {
    id: "server",
    prefix: "server",
    paths: [
      "server.max-request-body-bytes",
      "server.shutdown-timeout",
      "server.commercial-mode"
    ]
  },
  {
    id: "compression",
    prefix: "server.response-compression",
    paths: [
      "server.response-compression.enabled",
      "server.response-compression.min-bytes"
    ]
  },
  {
    id: "aistudio",
    prefix: "oauth.providers.aistudio",
    paths: ["oauth.providers.aistudio.ws-auth"]
  },
  {
    id: "media",
    prefix: "multimedia",
    paths: [
      "multimedia.disable-image-generation",
      "multimedia.gpt-image-2-base-model",
      "multimedia.video-result-auth-cache-ttl"
    ]
  },
  {
    id: "live_relay",
    prefix: "oauth.providers.codex.live-media-relay",
    paths: [
      "oauth.providers.codex.live-media-relay.enabled",
      "oauth.providers.codex.live-media-relay.max-sessions",
      "oauth.providers.codex.live-media-relay.disable-private-remote-ips",
      "oauth.providers.codex.live-media-relay.public-ip",
      "oauth.providers.codex.live-media-relay.udp-port-min",
      "oauth.providers.codex.live-media-relay.udp-port-max"
    ]
  },
  {
    id: "client",
    prefix: "client.codex",
    paths: [
      "client.codex.enable-apply-patch",
      "client.codex.optimize-multi-agent-v2",
      "client.codex.web-search-result-cache.enabled",
      "client.codex.web-search-result-cache.ttl",
      "client.codex.web-search-result-cache.limit"
    ]
  },
  {
    id: "client_claude",
    prefix: "client.claude",
    paths: ["client.claude.show-codex-commentary"]
  },
  {
    id: "codex",
    prefix: "upstream.codex",
    paths: [
      "upstream.codex.response-steering",
      "upstream.codex.disable-codex-cloaking",
      "upstream.codex.stream-bootstrap-buffering",
      "upstream.codex.stream-bootstrap-timeout",
      "upstream.codex.orphan-delegation-compatibility",
      "upstream.codex.model-level-cooling",
      "upstream.codex.upstream-request-compression",
      "upstream.codex.upstream-request-compression-min-bytes",
      "upstream.codex.websocket-compression"
    ]
  },
  {
    id: "codex_oauth",
    prefix: "oauth.providers.codex",
    paths: [
      "oauth.providers.codex.signin-with-chatgpt-identifier",
      "oauth.providers.codex.header-defaults.user-agent",
      "oauth.providers.codex.header-defaults.beta-features"
    ]
  },
  {
    id: "claude",
    prefix: "upstream.claude",
    paths: [
      "upstream.claude.model-level-cooling",
      "upstream.claude.disable-claude-cloak-mode",
      "upstream.claude.disable-cloaking-model-list",
      "upstream.claude.tool-search",
      "upstream.claude.server-side-fallback",
      "upstream.claude.session-date-pin-days"
    ]
  },
  {
    id: "headers",
    prefix: "upstream.claude.header-defaults",
    paths: [
      "upstream.claude.header-defaults.user-agent",
      "upstream.claude.header-defaults.package-version",
      "upstream.claude.header-defaults.runtime-version",
      "upstream.claude.header-defaults.os",
      "upstream.claude.header-defaults.arch",
      "upstream.claude.header-defaults.timeout",
      "upstream.claude.header-defaults.timezone",
      "upstream.claude.header-defaults.stabilize-device-profile",
      "upstream.claude.header-defaults.inject-diagnostics",
      "upstream.claude.header-defaults.client-request-id",
      "upstream.claude.header-defaults.native-entrypoints",
      "upstream.claude.header-defaults.anthropic-beta-strip",
      "upstream.claude.header-defaults.anthropic-beta-append"
    ]
  },
  {
    id: "antigravity",
    prefix: "oauth.providers.antigravity",
    paths: [
      "oauth.providers.antigravity.antigravity-credits",
      "oauth.providers.antigravity.signature-cache-enabled",
      "oauth.providers.antigravity.signature-bypass-strict",
      "oauth.providers.antigravity.tos-pause-window",
      "oauth.providers.antigravity.connection-pool.enabled",
      "oauth.providers.antigravity.connection-pool.idle-conn-timeout",
      "oauth.providers.antigravity.connection-pool.max-idle-conns-per-host",
      "oauth.providers.antigravity.sensitive-words",
      "oauth.providers.antigravity.sensitive-words-replace",
      "oauth.providers.antigravity.sensitive-patterns-replace"
    ]
  },
  {
    id: "devin",
    prefix: "oauth.providers.devin",
    paths: [
      "oauth.providers.devin.sensitive-words",
      "oauth.providers.devin.sensitive-words-replace",
      "oauth.providers.devin.sensitive-patterns-replace"
    ]
  },
  {
    id: "xai",
    prefix: "upstream.xai",
    paths: ["upstream.xai.inject-x-search"]
  }
];
function K0() {
  const t = (e, a, s, n, o, r = "present", i) => ({
    path: a,
    type: s,
    kind: n,
    group: e,
    presence: r,
    value: r === "present" ? o : null,
    editable: !0
  });
  return [
    // routing
    t("routing", "routing.strategy", "string", "select", "weighted-round-robin"),
    t("routing", "routing.session-affinity", "bool", "bool", !0),
    t("routing", "routing.session-affinity-ttl", "string", "duration", "30m"),
    t("routing", "routing.session-affinity-subagents", "bool", "bool", !0),
    t("routing", "routing.session-affinity-rebind-on", "string", "select", "quota"),
    t("routing", "routing.force-model-prefix", "bool", "bool", !1),
    // quota
    t("quota", "quota-exceeded.switch-project", "bool", "bool", !0),
    t("quota", "quota-exceeded.switch-preview-model", "bool", "bool", !0),
    // retry
    t("retry", "routing.retry.request-retry", "int", "number", 3),
    t("retry", "routing.retry.max-retry-credentials", "int", "number", 4),
    t("retry", "routing.retry.max-retry-interval", "int", "number", 30),
    // cooldown
    t("cooldown", "routing.cooldown.disable-cooling", "bool", "bool", !1),
    t("cooldown", "routing.cooldown.save-cooldown-status", "bool", "bool", !0),
    t("cooldown", "routing.cooldown.transient-error-cooldown-seconds", "int", "number", 15),
    // oauth
    t("oauth", "oauth.auth-auto-refresh-workers", "int", "number", 4),
    // request
    t("request", "requests.proxy-url", "string", "url", null, "missing"),
    t("request", "requests.tls-handshake-timeout-seconds", "int", "number", 15),
    t("request", "requests.passthrough-headers", "bool", "bool", !1),
    t("request", "requests.nonstream-keepalive-interval", "int", "number", 20),
    // streaming
    t("streaming", "requests.streaming.keepalive-seconds", "int", "number", 15),
    t("streaming", "requests.streaming.bootstrap-retries", "int", "number", 2),
    t("streaming", "requests.streaming.send-keepalive-before-ft", "bool", "bool", !0),
    // server
    t("server", "server.max-request-body-bytes", "int", "number", 67108864),
    t("server", "server.shutdown-timeout", "int", "number", 30),
    t("server", "server.commercial-mode", "bool", "bool", !1),
    // compression
    t("compression", "server.response-compression.enabled", "bool", "bool", !0),
    t("compression", "server.response-compression.min-bytes", "int", "number", 1024),
    // aistudio
    t("aistudio", "oauth.providers.aistudio.ws-auth", "bool", "bool", !1),
    // media
    t("media", "multimedia.disable-image-generation", "image-mode", "select", "false"),
    t("media", "multimedia.gpt-image-2-base-model", "string", "text", "gpt-5"),
    t("media", "multimedia.video-result-auth-cache-ttl", "string", "duration", "15m"),
    // live_relay
    t("live_relay", "oauth.providers.codex.live-media-relay.enabled", "bool", "bool", !1),
    t("live_relay", "oauth.providers.codex.live-media-relay.max-sessions", "int", "number", 16),
    t(
      "live_relay",
      "oauth.providers.codex.live-media-relay.disable-private-remote-ips",
      "bool",
      "bool",
      !0
    ),
    t("live_relay", "oauth.providers.codex.live-media-relay.public-ip", "string", "text", null, "missing"),
    t("live_relay", "oauth.providers.codex.live-media-relay.udp-port-min", "int", "number", 4e4),
    t("live_relay", "oauth.providers.codex.live-media-relay.udp-port-max", "int", "number", 40100),
    // client
    t("client", "client.codex.enable-apply-patch", "bool", "bool", !0),
    t("client", "client.codex.optimize-multi-agent-v2", "bool", "bool", !0),
    t("client", "client.codex.web-search-result-cache.enabled", "bool", "bool", !0),
    t("client", "client.codex.web-search-result-cache.ttl", "string", "duration", "10m"),
    t("client", "client.codex.web-search-result-cache.limit", "int", "number", 256),
    // client_claude
    t("client_claude", "client.claude.show-codex-commentary", "bool", "bool", !1),
    // codex
    t("codex", "upstream.codex.response-steering", "bool", "bool", !1),
    t("codex", "upstream.codex.disable-codex-cloaking", "bool", "bool", !1),
    t("codex", "upstream.codex.stream-bootstrap-buffering", "bool", "bool", !0),
    t("codex", "upstream.codex.stream-bootstrap-timeout", "string", "duration", "15s"),
    t("codex", "upstream.codex.orphan-delegation-compatibility", "bool", "bool", !0),
    t("codex", "upstream.codex.model-level-cooling", "bool", "bool", !0),
    t("codex", "upstream.codex.upstream-request-compression", "bool", "bool", !0),
    t("codex", "upstream.codex.upstream-request-compression-min-bytes", "int", "number", 4096),
    t("codex", "upstream.codex.websocket-compression", "bool", "bool", !0),
    // codex_oauth
    t(
      "codex_oauth",
      "oauth.providers.codex.signin-with-chatgpt-identifier",
      "string",
      "text",
      null,
      "missing"
    ),
    t(
      "codex_oauth",
      "oauth.providers.codex.header-defaults.user-agent",
      "string",
      "text",
      "codex_cli_rs/0.38.0"
    ),
    t(
      "codex_oauth",
      "oauth.providers.codex.header-defaults.beta-features",
      "string",
      "text",
      null,
      "missing"
    ),
    // claude
    t("claude", "upstream.claude.model-level-cooling", "bool", "bool", !0),
    t("claude", "upstream.claude.disable-claude-cloak-mode", "bool", "bool", !1),
    t("claude", "upstream.claude.disable-cloaking-model-list", "bool", "bool", !1),
    t("claude", "upstream.claude.tool-search", "bool", "bool", !0),
    t("claude", "upstream.claude.server-side-fallback", "bool", "bool", !0),
    t("claude", "upstream.claude.session-date-pin-days", "int", "number", 7),
    // headers
    t(
      "headers",
      "upstream.claude.header-defaults.user-agent",
      "string",
      "text",
      "claude-cli/2.1.0 (external, cli)"
    ),
    t("headers", "upstream.claude.header-defaults.package-version", "string", "text", "2.1.0"),
    t("headers", "upstream.claude.header-defaults.runtime-version", "string", "text", "v22.14.0"),
    t("headers", "upstream.claude.header-defaults.os", "string", "text", "Linux"),
    t("headers", "upstream.claude.header-defaults.arch", "string", "text", "x64"),
    t("headers", "upstream.claude.header-defaults.timeout", "string", "duration", "600s"),
    t("headers", "upstream.claude.header-defaults.timezone", "string", "text", "UTC"),
    t("headers", "upstream.claude.header-defaults.stabilize-device-profile", "bool", "bool", !0),
    t("headers", "upstream.claude.header-defaults.inject-diagnostics", "bool", "bool", !1),
    t("headers", "upstream.claude.header-defaults.client-request-id", "string", "select", "on"),
    t("headers", "upstream.claude.header-defaults.native-entrypoints", "string-list", "string-list", [
      "claude-code"
    ]),
    t(
      "headers",
      "upstream.claude.header-defaults.anthropic-beta-strip",
      "string-list",
      "string-list",
      []
    ),
    t(
      "headers",
      "upstream.claude.header-defaults.anthropic-beta-append",
      "string-list",
      "string-list",
      ["interleaved-thinking-2025-05-14"]
    ),
    // antigravity
    t("antigravity", "oauth.providers.antigravity.antigravity-credits", "bool", "bool", !0),
    t("antigravity", "oauth.providers.antigravity.signature-cache-enabled", "bool", "bool", !0),
    t("antigravity", "oauth.providers.antigravity.signature-bypass-strict", "bool", "bool", !1),
    t("antigravity", "oauth.providers.antigravity.tos-pause-window", "string", "duration", "2h"),
    t("antigravity", "oauth.providers.antigravity.connection-pool.enabled", "bool", "bool", !0),
    t(
      "antigravity",
      "oauth.providers.antigravity.connection-pool.idle-conn-timeout",
      "string",
      "duration",
      "90s"
    ),
    t(
      "antigravity",
      "oauth.providers.antigravity.connection-pool.max-idle-conns-per-host",
      "int",
      "number",
      16
    ),
    t("antigravity", "oauth.providers.antigravity.sensitive-words", "string-list", "string-list", []),
    t("antigravity", "oauth.providers.antigravity.sensitive-words-replace", "kv-map", "kv-map", {}),
    t(
      "antigravity",
      "oauth.providers.antigravity.sensitive-patterns-replace",
      "pattern-list",
      "pattern-list",
      []
    ),
    // devin
    t("devin", "oauth.providers.devin.sensitive-words", "string-list", "string-list", []),
    t("devin", "oauth.providers.devin.sensitive-words-replace", "kv-map", "kv-map", {}),
    t("devin", "oauth.providers.devin.sensitive-patterns-replace", "pattern-list", "pattern-list", []),
    // xai
    t("xai", "upstream.xai.inject-x-search", "bool", "bool", !0)
  ];
}
function V0() {
  return [
    {
      family: "default",
      path: "requests.payload.default",
      rules: [
        {
          models: [{ name: "gpt-5*", protocol: "responses" }],
          params: { "reasoning.effort": "medium" }
        }
      ],
      writable: !0,
      readOnly: !1
    },
    {
      family: "default-raw",
      path: "requests.payload.default-raw",
      rules: [],
      writable: !0,
      readOnly: !1
    },
    {
      family: "override",
      path: "requests.payload.override",
      rules: [],
      writable: !0,
      readOnly: !1
    },
    {
      family: "override-raw",
      path: "requests.payload.override-raw",
      rules: [],
      writable: !0,
      readOnly: !1
    },
    {
      family: "replace",
      path: "requests.payload.replace",
      rules: [],
      writable: !0,
      readOnly: !1
    },
    {
      family: "filter",
      path: "requests.payload.filter",
      rules: [
        {
          models: [{ name: "claude-sonnet-4*", protocol: "claude" }],
          params: ["metadata.debug_session_tag"]
        }
      ],
      writable: !0,
      readOnly: !1
    }
  ];
}
function Y0(t) {
  return [
    {
      id: "1111111111111111111111111111a101",
      apiKeyHash: "a101000000000000000000000000000000000000000000000000000000007f3a",
      requestId: "a1011111111111111111111111111101",
      secret: `cpamp_sk_${"1".repeat(60)}7f3a`,
      maskedPreview: "cpamp_sk_…7f3a",
      createdAtMs: t - 28 * 864e5,
      managerState: "persisted",
      runtimeState: "effective_observed",
      name: "Production Gateway",
      nameRevision: 1,
      lifecycle: "active",
      origin: "workspace",
      seedWeight: 42,
      seedTopModels: [
        { model: "claude-sonnet-4-5", share: 0.48 },
        { model: "gpt-5", share: 0.34 },
        { model: "gemini-2.5-pro", share: 0.18 }
      ]
    },
    {
      id: "2222222222222222222222222222b202",
      apiKeyHash: "b202000000000000000000000000000000000000000000000000000000009c4b",
      requestId: "b2022222222222222222222222222202",
      secret: `cpamp_sk_${"2".repeat(60)}9c4b`,
      maskedPreview: "cpamp_sk_…9c4b",
      createdAtMs: t - 21 * 864e5,
      managerState: "persisted",
      runtimeState: "effective_observed",
      name: "CI Eval Runner",
      nameRevision: 1,
      lifecycle: "active",
      origin: "workspace",
      seedWeight: 22,
      seedTopModels: [
        { model: "gpt-5-codex", share: 0.56 },
        { model: "claude-haiku-4-5", share: 0.28 },
        { model: "qwen3-coder-plus", share: 0.16 }
      ]
    },
    {
      id: "3333333333333333333333333333c303",
      apiKeyHash: "c303000000000000000000000000000000000000000000000000000000004d8e",
      requestId: "c3033333333333333333333333333303",
      secret: `cpamp_sk_${"3".repeat(60)}4d8e`,
      maskedPreview: "cpamp_sk_…4d8e",
      createdAtMs: t - 16 * 864e5,
      managerState: "persisted",
      runtimeState: "effective_observed",
      name: "Claude Code Team",
      nameRevision: 1,
      lifecycle: "active",
      origin: "workspace",
      seedWeight: 24,
      seedTopModels: [
        { model: "claude-opus-4-6", share: 0.52 },
        { model: "claude-sonnet-4-5", share: 0.38 },
        { model: "gpt-5", share: 0.1 }
      ]
    },
    {
      id: "4444444444444444444444444444d404",
      apiKeyHash: "d404000000000000000000000000000000000000000000000000000000002b6c",
      requestId: "d4044444444444444444444444444404",
      secret: `sk-${"4".repeat(60)}2b6c`,
      maskedPreview: "sk-…2b6c",
      createdAtMs: t - 30 * 864e5,
      managerState: "persisted",
      runtimeState: "effective_observed",
      name: "Staging Bot",
      nameRevision: 2,
      lifecycle: "active",
      origin: "installer",
      seedWeight: 9,
      seedTopModels: [
        { model: "gemini-2.5-flash", share: 0.62 },
        { model: "kimi-k2-turbo", share: 0.38 }
      ]
    },
    {
      id: "5555555555555555555555555555e505",
      apiKeyHash: "e50500000000000000000000000000000000000000000000000000000000a9e5",
      requestId: "e5055555555555555555555555555505",
      secret: "cpa_legacy_adopted_demo_token_0005_a9e5",
      maskedPreview: "…a9e5",
      createdAtMs: t - 45 * 864e5,
      revokedAtMs: t - 9 * 864e5,
      managerState: "persisted",
      runtimeState: "revoked_observed",
      name: "Legacy Integration",
      nameRevision: 2,
      lifecycle: "superseded",
      origin: "adopted",
      seedWeight: 3,
      seedTopModels: [{ model: "gpt-4.1-mini", share: 1 }]
    }
  ];
}
function Mr() {
  const t = M();
  return {
    operationRevision: 4,
    routingRevision: 1,
    inferenceBasePath: ga,
    sharedEntry: !1,
    keys: Y0(t),
    keyOpRevision: 5,
    keyOperations: /* @__PURE__ */ new Map(),
    latestKeyOperationId: "",
    nextKeySeq: 6,
    gatewayGeneration: 7,
    gatewayFields: K0(),
    gatewayGroupOps: /* @__PURE__ */ new Map(),
    gatewayFamilies: V0(),
    gatewayOperations: /* @__PURE__ */ new Map(),
    customYaml: null,
    pluginEnabled: !0,
    pluginOperations: /* @__PURE__ */ new Map(),
    runtimeGatewayRunning: !0,
    runtimeGatewayGeneration: 1,
    runtimeOperations: /* @__PURE__ */ new Map(),
    updateChannel: "beta"
  };
}
let w = Mr();
function J0() {
  w = Mr();
}
function Ne(t) {
  return t.lifecycle === "superseded" || t.runtimeState === "revoked_observed";
}
function Xn(t, e, a) {
  if (t.seedWeight <= 0)
    return {
      calls: 0,
      success: 0,
      failure: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      lastUsedAtMs: null
    };
  const s = 864e5, n = t.revokedAtMs ? Math.min(a, t.revokedAtMs) : a, o = Math.max(e, t.createdAtMs);
  if (n <= o)
    return {
      calls: 0,
      success: 0,
      failure: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      lastUsedAtMs: t.revokedAtMs ? t.revokedAtMs - 18e4 : null
    };
  const r = Math.max(0.15, (n - o) / s), i = t.seedWeight * 14, l = Math.max(1, Math.round(i * r)), c = Math.min(l, Math.floor(l * 0.018)), u = l - c, d = l * 1840, p = l * 620, h = Math.round(d * 0.42), _ = Math.round(p * 0.24), C = d + p + _, f = Number((C / 1e6 * 4.85).toFixed(4)), g = t.revokedAtMs ? t.revokedAtMs - 24e4 : Math.max(o + 1e3, a - (1 + t.seedWeight % 9) * 6e4);
  return {
    calls: l,
    success: u,
    failure: c,
    inputTokens: d,
    outputTokens: p,
    cachedTokens: h,
    reasoningTokens: _,
    totalTokens: C,
    estimatedCostUsd: f,
    lastUsedAtMs: g
  };
}
function Qe(t) {
  return {
    id: t.id,
    requestId: t.requestId,
    maskedPreview: t.maskedPreview,
    createdAtMs: t.createdAtMs,
    ...t.lastRotatedAtMs !== void 0 ? { lastRotatedAtMs: t.lastRotatedAtMs } : {},
    ...t.revokedAtMs !== void 0 ? { revokedAtMs: t.revokedAtMs } : {},
    managerState: "persisted",
    runtimeState: t.runtimeState,
    name: t.name,
    nameRevision: t.nameRevision,
    lifecycle: t.lifecycle,
    origin: t.origin,
    ...t.operationId ? { operationId: t.operationId } : {},
    ...t.effectCode ? { effectCode: t.effectCode } : {}
  };
}
function Zn(t) {
  for (const e of t) {
    const a = e.codePointAt(0) ?? 0;
    if (a >= 0 && a <= 31 || a === 127) return !1;
  }
  return [...t].length <= 120;
}
function Pe(t, e) {
  return typeof t == "string" && ms.test(t) ? t : ee(e).slice(0, 32);
}
function eo(t, e = 864e5) {
  const a = M(), s = Number(t.searchParams.get("from_ms") ?? ""), n = Number(t.searchParams.get("to_ms") ?? "");
  if (Number.isSafeInteger(s) && Number.isSafeInteger(n) && s > 0 && n > s)
    return { fromMs: s, toMs: n };
  const o = a;
  return { fromMs: Math.max(1, o - e), toMs: o };
}
function Q0(t, e, a, s, n) {
  const r = Math.max(1e3, Math.floor((n - s) / 24)), i = Os(t), l = [];
  let c = 0;
  for (let h = 0; h < 24; h += 1) {
    const _ = e + a > 0 ? 0.35 + i() : 0;
    l.push(_), c += _;
  }
  let u = e, d = a;
  const p = [];
  for (let h = 0; h < 24; h += 1) {
    const _ = s + h * r, C = h === 23 ? n : _ + r;
    if (c <= 0) {
      p.push({ startMs: _, endMs: C, success: 0, failure: 0 });
      continue;
    }
    const f = h === 23 ? u : Math.min(u, Math.round(e * l[h] / c)), g = h === 23 ? d : Math.min(d, i() < 0.2 && d > 0 ? 1 : 0);
    u -= f, d -= g, p.push({ startMs: _, endMs: C, success: f, failure: g });
  }
  return p;
}
function to(t, e, a, s) {
  if (e <= 0 || t.seedTopModels.length === 0) return [];
  let n = e, o = a;
  return t.seedTopModels.map((r, i) => {
    const l = i === t.seedTopModels.length - 1, c = l ? n : Math.max(0, Math.round(e * r.share)), u = l ? o : Math.max(0, Math.round(a * r.share));
    return n = Math.max(0, n - c), o = Math.max(0, o - u), {
      model: r.model,
      calls: c,
      totalTokens: u,
      estimatedCostUsd: Number((s * r.share).toFixed(4))
    };
  });
}
function X0() {
  return {
    version: 1,
    identity: {
      admissionId: B0,
      installationId: H0,
      generation: "1",
      databasePath: G0,
      operationId: Qn
    },
    revision: w.operationRevision,
    adminInitialized: !0,
    productComplete: !0,
    gatewayPending: !1,
    routing: {
      operationId: Qn,
      revision: w.routingRevision,
      target: tt,
      inferenceTarget: w.inferenceBasePath,
      sharedEntry: w.sharedEntry,
      inferenceCommitted: !0,
      missingInferenceCompletionRequired: !1,
      suggestedControlBasePath: tt,
      suggestedInferenceBasePath: ga,
      stage: "committed",
      committed: !0
    },
    strategy: {
      strategy: "manage_builtin",
      targetIdentity: jr,
      targetArtifactId: ps,
      stage: "committed",
      pluginsEnabled: w.pluginEnabled
    }
  };
}
function qr(t) {
  const e = w.gatewayFields.filter((a) => a.group === t).map((a) => ({ path: a.path, presence: a.presence, value: a.value }));
  return ee(`group:${w.gatewayGeneration}:${t}:${JSON.stringify(e)}`);
}
function Rr(t) {
  return ee(
    `family:${w.gatewayGeneration}:${t.family}:${JSON.stringify(t.rules)}`
  );
}
function Lr() {
  return ee(`plugins:${w.gatewayGeneration}:${String(w.pluginEnabled)}`);
}
function Ba(t) {
  if (typeof t == "boolean" || typeof t == "number")
    return String(t);
  const e = String(t ?? "");
  return e === "" || /[:#{}[\],&*?|<>=!%@`"'\\\s]/.test(e) || e === "true" || e === "false" || e === "null" || /^-?\d+(\.\d+)?$/.test(e) ? JSON.stringify(e) : e;
}
function fs(t, e) {
  const a = "  ".repeat(e);
  if (Array.isArray(t)) {
    if (t.length === 0) return [`${a}[]`];
    const s = [];
    for (const n of t)
      n !== null && typeof n == "object" && !Array.isArray(n) ? s.push(`${a}- ${JSON.stringify(n)}`) : s.push(`${a}- ${Ba(n)}`);
    return s;
  }
  if (t !== null && typeof t == "object") {
    const s = Object.entries(t);
    if (s.length === 0) return [`${a}{}`];
    const n = [];
    for (const [o, r] of s)
      Array.isArray(r) ? r.length === 0 ? n.push(`${a}${o}: []`) : (n.push(`${a}${o}:`), n.push(...fs(r, e + 1))) : r !== null && typeof r == "object" ? Object.entries(r).length === 0 ? n.push(`${a}${o}: {}`) : (n.push(`${a}${o}:`), n.push(...fs(r, e + 1))) : n.push(`${a}${o}: ${Ba(r)}`);
    return n;
  }
  return [`${a}${Ba(t)}`];
}
function Z0() {
  if (w.customYaml !== null)
    return w.customYaml;
  const t = {}, e = (s, n) => {
    const o = s.split(".");
    let r = t;
    for (let i = 0; i < o.length - 1; i += 1) {
      const l = o[i], c = r[l];
      if (!c || typeof c != "object" || Array.isArray(c)) {
        const u = {};
        r[l] = u, r = u;
      } else
        r = c;
    }
    r[o[o.length - 1]] = j(n);
  };
  for (const s of w.gatewayFields)
    s.presence === "present" && e(s.path, s.value);
  for (const s of w.gatewayFamilies)
    s.rules.length > 0 && e(s.path, s.rules);
  return e("plugins.enabled", w.pluginEnabled), [...[
    "# Managed by CPAMP v2 (Demo Synthetic Authority)",
    `# CPA Engine v${Ae} · Generation ${w.gatewayGeneration}`,
    ""
  ], ...fs(t, 0), ""].join(`
`);
}
const zs = {
  mode: "managed",
  readable: !0,
  writable: !0,
  rulesWritable: !0
};
function ed() {
  const t = { ...zs }, e = Tr.map((n) => {
    const o = w.gatewayGroupOps.get(n.id);
    return {
      id: n.id,
      prefix: n.prefix,
      paths: [...n.paths],
      baseline: qr(n.id),
      writable: !0,
      persisted: "persisted",
      effective: "unknown",
      ...o ? { operation: j(o) } : {}
    };
  }), a = w.gatewayFields.map((n) => ({
    path: n.path,
    type: n.type,
    kind: n.kind,
    group: n.group,
    presence: n.presence,
    value: j(n.value),
    editable: n.editable,
    ...typeof n.inherit == "boolean" ? { inherit: n.inherit } : {}
  })), s = w.gatewayFamilies.map((n) => ({
    family: n.family,
    path: n.path,
    rules: j(n.rules),
    baseline: Rr(n),
    writable: n.writable,
    readOnly: n.readOnly,
    ...n.operation ? { operation: j(n.operation) } : {}
  }));
  return {
    capability: t,
    generation: String(w.gatewayGeneration),
    groups: e,
    fields: a,
    families: s,
    groupsInvalid: !1
  };
}
function ao() {
  const t = Z0();
  return {
    capability: { ...zs },
    sourceWritable: !0,
    generation: String(w.gatewayGeneration),
    baseline: ee(`source:${w.gatewayGeneration}:${t}`),
    yaml: t,
    groupsInvalid: !1,
    ...w.sourceOperation ? { operation: j(w.sourceOperation) } : {}
  };
}
function td() {
  return {
    capability: {
      mode: "managed",
      readable: !0,
      writable: !0
    },
    generation: String(w.gatewayGeneration),
    groups: [
      {
        id: "plugins",
        baseline: Lr(),
        writable: !0,
        persisted: "persisted",
        effective: "unknown",
        ...w.lastPluginOperation ? { operation: j(w.lastPluginOperation) } : {}
      }
    ],
    fields: [
      {
        path: "plugins.enabled",
        presence: "present",
        value: w.pluginEnabled
      }
    ]
  };
}
function ad() {
  const t = async (o, r) => {
    const i = v(o);
    if (i) return i;
    const l = Tr.find((_) => _.id === r);
    if (!l)
      return O(404, "invalid_config_request", `Unknown gateway config group: ${r}`);
    const c = await U(o);
    if (c.expected?.generation && c.expected.generation !== String(w.gatewayGeneration))
      return O(409, "generation_mismatch", "Gateway configuration generation changed");
    const u = qr(r);
    if (c.expected?.baseline && c.expected.baseline !== u)
      return O(409, "source_or_operation_conflict", "Gateway group baseline changed");
    const d = Array.isArray(c.edits) ? c.edits : [];
    for (const _ of d) {
      if (!_ || typeof _.path != "string") continue;
      if (_.path === "requests.proxy-url" && _.action === "set" && typeof _.value == "string" && /^https?:\/\/[^/]*@/i.test(_.value.trim()))
        return O(
          422,
          "proxy_url_credentials",
          "Inline proxy credentials are not permitted",
          { field: "requests.proxy-url" }
        );
      const C = w.gatewayFields.find(
        (f) => f.path === _.path && f.group === r
      );
      C && (_.action === "default" ? (C.presence = "missing", C.value = null) : (C.presence = "present", C.value = j(_.value ?? null)));
    }
    w.customYaml = null, w.gatewayGeneration += 1;
    const p = Pe(c.requestId, `gw-group:${r}:${w.gatewayGeneration}`), h = {
      requestId: p,
      group: r,
      target: "group",
      prefix: l.prefix,
      state: "persisted",
      http200: !0
    };
    return w.gatewayGroupOps.set(r, h), w.gatewayOperations.set(p, h), m({
      operation: h,
      effective: "unknown"
    });
  }, e = async (o, r) => {
    const i = v(o);
    if (i) return i;
    const l = w.gatewayFamilies.find((h) => h.family === r);
    if (!l)
      return O(404, "invalid_config_request", `Unknown payload rule family: ${r}`);
    const c = await U(o);
    if (c.expected?.generation && c.expected.generation !== String(w.gatewayGeneration))
      return O(409, "generation_mismatch", "Gateway configuration generation changed");
    const u = Rr(l);
    if (c.expected?.baseline && c.expected.baseline !== u)
      return O(409, "source_or_operation_conflict", "Gateway rule family baseline changed");
    l.rules = Array.isArray(c.rules) ? j(c.rules) : [], w.customYaml = null, w.gatewayGeneration += 1;
    const d = Pe(
      c.requestId,
      `gw-family:${r}:${w.gatewayGeneration}`
    ), p = {
      requestId: d,
      group: "rules",
      target: "family",
      prefix: l.path,
      state: "persisted",
      http200: !0
    };
    return l.operation = p, w.gatewayOperations.set(d, p), m({
      operation: p,
      effective: "unknown"
    });
  }, a = async (o) => {
    const r = v(o);
    if (r) return r;
    const i = await U(o), l = typeof i.yaml == "string" ? i.yaml : "";
    if (!l.trim())
      return O(422, "invalid_source_yaml", "Configuration YAML cannot be empty");
    const c = ao();
    if (i.expected?.generation && i.expected.generation !== c.generation)
      return O(409, "generation_mismatch", "Gateway configuration generation changed");
    if (i.expected?.baseline && i.expected.baseline !== c.baseline)
      return O(409, "source_or_operation_conflict", "Gateway YAML baseline changed");
    w.customYaml = l, w.gatewayGeneration += 1;
    const u = Pe(i.requestId, `gw-source:${w.gatewayGeneration}`), d = {
      requestId: u,
      group: "source",
      target: "group",
      state: "persisted",
      http200: !0
    };
    return w.sourceOperation = d, w.gatewayOperations.set(u, d), m({
      operation: d,
      effective: "unknown"
    });
  }, s = async (o) => {
    const r = v(o);
    if (r) return r;
    const i = await U(o);
    if (i.expected?.generation && i.expected.generation !== String(w.gatewayGeneration))
      return O(409, "generation_mismatch", "Plugin runtime generation changed");
    if (i.expected?.baseline && i.expected.baseline !== Lr())
      return O(409, "source_or_operation_conflict", "Plugin runtime baseline changed");
    let l = w.pluginEnabled;
    if (typeof i.enabled == "boolean")
      l = i.enabled;
    else if (Array.isArray(i.edits)) {
      const d = i.edits.find((p) => p?.path === "plugins.enabled");
      d && (l = d.action === "default" ? !1 : !!d.value);
    }
    w.pluginEnabled = l, w.customYaml = null, w.gatewayGeneration += 1;
    const c = Pe(i.requestId, `plugin-switch:${w.gatewayGeneration}`), u = {
      requestId: c,
      state: "persisted"
    };
    return w.lastPluginOperation = u, w.pluginOperations.set(c, u), m({
      operation: u,
      effective: "unknown"
    });
  }, n = async (o) => {
    const r = v(o);
    if (r) return r;
    const i = await U(o), l = (i.channel_preference ?? i.channel ?? "").trim();
    return l !== "stable" && l !== "beta" && l !== "auto" ? O(400, "invalid_channel", "Unsupported update channel preference") : (w.updateChannel = l, m({
      channel_preference: w.updateChannel,
      channel: w.updateChannel,
      updated_at: te(0)
    }));
  };
  return [
    // 1. Unauthenticated canonical probe
    k.get(B("/probe"), () => hs()),
    k.head(B("/probe"), () => hs()),
    // 2. Canonical Fresh operation snapshot
    k.get(B("/operation"), ({ request: o }) => {
      const r = v(o);
      return r || m(X0());
    }),
    // 3. Access prefix completion check
    k.get(B("/installation/access/completion"), ({ request: o }) => {
      const r = v(o);
      return r || m({
        required: !1,
        mode: "new_managed",
        controlBasePath: tt,
        inferenceBasePath: w.inferenceBasePath,
        sharedEntry: w.sharedEntry,
        inferenceCommitted: !0,
        suggestedInferenceBasePath: ga
      });
    }),
    k.post(B("/installation/access/completion"), async ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = await U(
        o
      );
      return typeof i.inferenceBasePath == "string" && i.inferenceBasePath.startsWith("/") && (w.inferenceBasePath = i.inferenceBasePath), typeof i.sharedEntry == "boolean" && (w.sharedEntry = i.sharedEntry), w.operationRevision += 1, w.routingRevision += 1, m({
        required: !1,
        mode: "new_managed",
        controlBasePath: tt,
        inferenceBasePath: w.inferenceBasePath,
        sharedEntry: w.sharedEntry,
        inferenceCommitted: !0,
        suggestedInferenceBasePath: ga
      });
    }),
    // 4. Canonical Client API Keys family (static sub-routes before `:id`)
    k.get(B("/api-keys/access-info"), ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = w.inferenceBasePath, l = w.runtimeGatewayRunning;
      return m({
        mode: "new_managed",
        managementBasePath: tt,
        inferenceBasePath: i,
        protocols: [
          {
            id: "openai",
            label: "OpenAI Chat Completions",
            basePath: i,
            examplePath: `${i}/chat/completions`
          },
          {
            id: "responses",
            label: "OpenAI Responses",
            basePath: i,
            examplePath: `${i}/responses`
          },
          {
            id: "anthropic",
            label: "Anthropic Messages",
            basePath: i,
            examplePath: `${i}/messages`
          },
          {
            id: "gemini",
            label: "Google Gemini",
            basePath: `${i}/v1beta`,
            examplePath: `${i}/v1beta/models`
          }
        ],
        ready: l,
        ...l ? {} : { code: "gateway_not_ready" }
      });
    }),
    k.get(B("/api-keys/usage-summary"), ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = new URL(o.url), { fromMs: l, toMs: c } = eo(i, 864e5), u = w.keys.map((d, p) => {
        const h = Xn(d, l, c), _ = to(
          d,
          h.calls,
          h.totalTokens,
          h.estimatedCostUsd
        ), C = Q0(
          20896 + p * 97 + Math.floor((c - l) / 36e5),
          h.success,
          h.failure,
          l,
          c
        );
        return {
          keyId: d.id,
          calls: h.calls,
          success: h.success,
          failure: h.failure,
          inputTokens: h.inputTokens,
          outputTokens: h.outputTokens,
          cachedTokens: h.cachedTokens,
          totalTokens: h.totalTokens,
          estimatedCostUsd: h.estimatedCostUsd,
          ..._.length > 0 ? { topModels: _ } : {},
          modelCount: _.length,
          recentSlots: C,
          lastUsedAtMs: h.lastUsedAtMs,
          coverage: { state: "complete", reason: "observed" }
        };
      });
      return m({
        fromMs: l,
        toMs: c,
        coverage: { state: "complete", reason: "observed" },
        items: u
      });
    }),
    k.get(B("/api-keys/operations/latest"), ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      if (w.latestKeyOperationId) {
        const i = w.keyOperations.get(w.latestKeyOperationId);
        if (i) return m(j(i));
      }
      return m({
        operation: null,
        runtimeState: "effective_observed",
        expiresAtMs: M() + 3e5,
        nextStep: ""
      });
    }),
    k.get(B("/api-keys/operations/:opId"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.opId ?? ""), c = l === "latest" && w.latestKeyOperationId ? w.keyOperations.get(w.latestKeyOperationId) : w.keyOperations.get(l);
      return m(c ? j(c) : {
        operation: null,
        runtimeState: "effective_observed",
        expiresAtMs: M() + 3e5,
        nextStep: ""
      });
    }),
    k.post(B("/api-keys/operations/:opId/continue"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.opId ?? ""), c = w.keyOperations.get(l);
      return !c || !c.operation ? O(404, "key_operation_not_found", "Key operation not found") : (c.operation.outcome = "committed", c.operation.revision = ++w.keyOpRevision, c.operation.steps = c.operation.steps.map((u) => ({
        ...u,
        state: "observed",
        returned: !0
      })), c.runtimeState = "effective_observed", c.nextStep = "", c.expiresAtMs = M() + 3e5, m(j(c)));
    }),
    k.get(B("/api-keys/requests/:requestId"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.requestId ?? ""), c = w.keys.find((u) => u.requestId === l);
      return c ? m(Qe(c)) : O(404, "key_operation_not_found", "Key request not found");
    }),
    k.get(B("/api-keys/:id/revocation/revoke"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((d) => d.id === l);
      if (!c || Ne(c))
        return m({ ready: !1, reason: "key_operation_not_found" });
      const u = w.keys.filter(
        (d) => !Ne(d) && d.runtimeState === "effective_observed"
      );
      return c.runtimeState === "effective_observed" && u.length <= 1 ? m({ ready: !1, reason: "last_effective_key" }) : m({ ready: !0, reason: "" });
    }),
    k.get(B("/api-keys/:id/revocation/:keeperId/:mode"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = String(r.keeperId ?? ""), u = String(r.mode ?? ""), d = w.keys.find((h) => h.id === l), p = w.keys.find((h) => h.id === c);
      return !d || Ne(d) || !p || Ne(p) || l === c || u !== "revoke" && u !== "replace" ? m({ ready: !1, reason: "key_operation_invalid" }) : m({ ready: !0, reason: "" });
    }),
    k.post(B("/api-keys/:id/revocation"), async ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((f) => f.id === l);
      if (!c)
        return O(404, "key_operation_not_found", "Target API key not found");
      const u = await U(o), d = u.mode === "replace" || u.mode === "add" ? u.mode : "revoke", p = typeof u.keeperId == "string" ? u.keeperId : "", h = Pe(u.requestId, `key-op:${l}:${d}:${M()}`);
      if (d === "add") {
        c.lifecycle = "active", c.runtimeState = "effective_observed", c.revokedAtMs = void 0, c.operationId = void 0, c.effectCode = void 0;
        const f = {
          operation: {
            id: h,
            targetId: c.id,
            keeperId: "",
            mode: "add",
            outcome: "committed",
            revision: ++w.keyOpRevision,
            steps: [{ name: "add", state: "observed", returned: !0 }]
          },
          runtimeState: "effective_observed",
          expiresAtMs: M() + 3e5,
          nextStep: ""
        };
        return w.keyOperations.set(h, f), w.latestKeyOperationId = h, m(f);
      }
      if (d === "replace") {
        const f = w.keys.find((b) => b.id === p && !Ne(b));
        if (!f || !ms.test(p) || p === c.id)
          return O(400, "key_operation_invalid", "Invalid replacement keeper key");
        f.lifecycle = "active", f.runtimeState = "effective_observed", f.operationId = void 0, c.lifecycle = "superseded", c.runtimeState = "revoked_observed", c.revokedAtMs = M(), c.operationId = void 0;
        const g = {
          operation: {
            id: h,
            targetId: c.id,
            keeperId: p,
            mode: "replace",
            outcome: "committed",
            revision: ++w.keyOpRevision,
            steps: [
              { name: "add", state: "observed", returned: !0 },
              { name: "revoke", state: "observed", returned: !0 }
            ]
          },
          runtimeState: "effective_observed",
          expiresAtMs: M() + 3e5,
          nextStep: ""
        };
        return w.keyOperations.set(h, g), w.latestKeyOperationId = h, m(g);
      }
      const _ = w.keys.filter(
        (f) => !Ne(f) && f.runtimeState === "effective_observed"
      );
      if (c.runtimeState === "effective_observed" && _.length <= 1)
        return O(409, "last_effective_key", "Cannot revoke the last effective API key");
      if (p && (!ms.test(p) || p === c.id))
        return O(400, "key_operation_invalid", "Invalid keeper key identifier");
      c.lifecycle = "superseded", c.runtimeState = "revoked_observed", c.revokedAtMs = M(), c.operationId = void 0;
      const C = {
        operation: {
          id: h,
          targetId: c.id,
          keeperId: p,
          mode: "revoke",
          outcome: "committed",
          revision: ++w.keyOpRevision,
          steps: [{ name: "revoke", state: "observed", returned: !0 }]
        },
        runtimeState: "effective_observed",
        expiresAtMs: M() + 3e5,
        nextStep: ""
      };
      return w.keyOperations.set(h, C), w.latestKeyOperationId = h, m(C);
    }),
    k.post(B("/api-keys/:id/regenerate"), async ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((_) => _.id === l);
      if (!c)
        return O(404, "key_operation_not_found", "API key not found");
      if (Ne(c))
        return O(409, "key_operation_conflict", "Cannot regenerate a revoked API key");
      const u = await U(o), d = Pe(u.requestId, `key-rotate:${l}:${M()}`), p = `cpamp_sk_${ee(`cpamp-demo-secret:${l}:${d}:${M()}`)}`;
      c.secret = p, c.lastRotatedAtMs = M(), c.maskedPreview = `cpamp_sk_…${p.slice(-4)}`, c.runtimeState = "effective_observed", c.operationId = void 0, c.effectCode = void 0;
      const h = {
        operation: {
          id: d,
          targetId: c.id,
          keeperId: "",
          mode: "rotate",
          outcome: "committed",
          revision: ++w.keyOpRevision,
          steps: [{ name: "rotate", state: "observed", returned: !0 }]
        },
        runtimeState: "effective_observed",
        expiresAtMs: M() + 3e5,
        nextStep: ""
      };
      return w.keyOperations.set(d, h), w.latestKeyOperationId = d, m({
        key: Qe(c),
        createdSecret: p
      });
    }),
    k.post(B("/api-keys/:id/secret"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((u) => u.id === l);
      return c ? Ne(c) ? O(409, "key_operation_conflict", "Revoked API key secret is unavailable") : m({ secret: c.secret }) : O(404, "key_operation_not_found", "API key not found");
    }),
    k.get(B("/api-keys/:id/usage"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find(($) => $.id === l);
      if (!c)
        return O(404, "key_operation_not_found", "API key not found");
      const u = new URL(o.url), { fromMs: d, toMs: p } = eo(u, 864e5), h = p - d, _ = h <= 2 * 864e5 ? 36e5 : h <= 10 * 864e5 ? 6 * 36e5 : 864e5, C = Math.max(1, Math.min(60, Math.round(h / _))), f = Xn(c, d, p), g = to(
        c,
        f.calls,
        f.totalTokens,
        f.estimatedCostUsd
      ), b = Os(parseInt(c.id.slice(-4), 16) + C * 31), x = [];
      let y = 0;
      for (let $ = 0; $ < C; $ += 1) {
        const X = f.calls > 0 ? 0.3 + b() : 0;
        x.push(X), y += X;
      }
      let P = f.calls, q = f.failure, L = f.totalTokens;
      const D = [];
      for (let $ = 0; $ < C; $ += 1) {
        const X = d + $ * _;
        if (y <= 0) {
          D.push({ bucketMs: X, calls: 0, failure: 0, totalTokens: 0 });
          continue;
        }
        const H = $ === C - 1, Z = H ? P : Math.min(P, Math.round(f.calls * x[$] / y)), he = H ? q : Math.min(Z, Math.min(q, b() < 0.18 && q > 0 ? 1 : 0)), J = H ? L : Math.min(L, Math.round(f.totalTokens * x[$] / y));
        P -= Z, q -= he, L -= J, D.push({
          bucketMs: X,
          calls: Z,
          failure: he,
          totalTokens: J
        });
      }
      const z = Math.max(1, M() - 45 * 864e5);
      return m({
        keyId: c.id,
        fromMs: d,
        toMs: p,
        bucketMs: _,
        coverage: {
          state: "complete",
          reason: "observed",
          collectingSinceMs: z,
          lastProcessedEventId: 12840,
          targetEventId: 12840
        },
        totals: f,
        ...g.length > 0 ? { topModels: g } : {},
        modelCount: g.length,
        series: D
      });
    }),
    k.get(B("/api-keys/:id"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((u) => u.id === l);
      return c ? m(Qe(c)) : O(404, "key_operation_not_found", "API key not found");
    }),
    k.put(B("/api-keys/:id"), async ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.id ?? ""), c = w.keys.find((p) => p.id === l);
      if (!c)
        return O(404, "key_operation_not_found", "API key not found");
      const u = await U(o);
      if (typeof u.name != "string")
        return O(400, "key_operation_invalid", "Key name is required");
      const d = u.name.trim();
      return Zn(d) ? u.nameRevision !== void 0 && u.nameRevision !== c.nameRevision ? O(409, "key_operation_conflict", "Key name revision changed") : (c.name = d, c.nameRevision += 1, m(Qe(c))) : O(400, "key_operation_invalid", "Invalid key name");
    }),
    k.get(B("/api-keys"), ({ request: o }) => {
      const r = v(o);
      return r || m({
        keys: w.keys.map(Qe),
        gatewayPending: !1,
        revocationAvailable: !0,
        presenceUnverified: !1
      });
    }),
    k.post(B("/api-keys"), async ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = await U(o), l = typeof i.name == "string" ? i.name.trim() : "";
      if (!Zn(l))
        return O(400, "key_operation_invalid", "Invalid key name");
      const c = Pe(
        i.requestId,
        `key-create:${w.nextKeySeq}:${M()}`
      ), u = w.keys.find((b) => b.requestId === c);
      if (u) {
        const b = {
          operation: {
            id: c,
            targetId: u.id,
            keeperId: "",
            mode: "add",
            outcome: "committed",
            revision: w.keyOpRevision,
            steps: [{ name: "add", state: "observed", returned: !0 }]
          }
        };
        return m({
          key: Qe(u),
          operation: b.operation
        });
      }
      const d = w.nextKeySeq++, p = ee(`demo-key-id:${d}:${c}`).slice(0, 32), h = `cpamp_sk_${ee(`cpamp-demo-secret:${p}:${c}:${M()}`)}`, _ = `cpamp_sk_…${h.slice(-4)}`, C = ee(h), f = {
        id: p,
        apiKeyHash: C,
        requestId: c,
        secret: h,
        maskedPreview: _,
        createdAtMs: M(),
        managerState: "persisted",
        runtimeState: "effective_observed",
        name: l,
        nameRevision: 1,
        lifecycle: "active",
        origin: "workspace",
        seedWeight: 0,
        seedTopModels: []
      };
      w.keys.unshift(f);
      const g = {
        operation: {
          id: c,
          targetId: f.id,
          keeperId: "",
          mode: "add",
          outcome: "committed",
          revision: ++w.keyOpRevision,
          steps: [{ name: "add", state: "observed", returned: !0 }]
        },
        runtimeState: "effective_observed",
        expiresAtMs: M() + 3e5,
        nextStep: ""
      };
      return w.keyOperations.set(c, g), w.latestKeyOperationId = c, m(
        {
          key: Qe(f),
          createdSecret: h,
          operation: g.operation
        },
        201
      );
    }),
    // 5. Gateway Configuration family
    k.get(B("/gateway/config/logs-capability"), ({ request: o }) => {
      const r = v(o);
      return r || m({ capability: { ...zs } });
    }),
    k.get(B("/gateway/config/source"), ({ request: o }) => {
      const r = v(o);
      return r || m(ao());
    }),
    k.post(
      B("/gateway/config/source"),
      ({ request: o }) => a(o)
    ),
    k.put(
      B("/gateway/config/source"),
      ({ request: o }) => a(o)
    ),
    k.post(B("/gateway/config/operations/:requestId/reconcile"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.requestId ?? ""), c = w.gatewayOperations.get(l), u = c ? { ...c, state: "persisted", http200: !0 } : {
        requestId: Pe(l, `reconcile:${l}`),
        group: "routing",
        target: "group",
        state: "persisted",
        http200: !0
      };
      return w.gatewayOperations.set(u.requestId, u), m({ operation: u, effective: "unknown" });
    }),
    k.get(B("/gateway/config/operations/:requestId"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.requestId ?? ""), c = w.gatewayOperations.get(l);
      return c ? m({ operation: j(c), effective: "unknown" }) : O(404, "operation_not_found", "Gateway operation not found");
    }),
    k.post(
      B("/gateway/config/groups/:groupId"),
      ({ request: o, params: r }) => t(o, String(r.groupId ?? ""))
    ),
    k.put(
      B("/gateway/config/groups/:groupId"),
      ({ request: o, params: r }) => t(o, String(r.groupId ?? ""))
    ),
    k.post(
      B("/gateway/config/rules/:family"),
      ({ request: o, params: r }) => e(o, String(r.family ?? ""))
    ),
    k.put(
      B("/gateway/config/rules/:family"),
      ({ request: o, params: r }) => e(o, String(r.family ?? ""))
    ),
    k.post(
      B("/gateway/config/families/:family"),
      ({ request: o, params: r }) => e(o, String(r.family ?? ""))
    ),
    k.put(
      B("/gateway/config/families/:family"),
      ({ request: o, params: r }) => e(o, String(r.family ?? ""))
    ),
    k.get(B("/gateway/config"), ({ request: o }) => {
      const r = v(o);
      return r || m(ed());
    }),
    // 6. Plugin Runtime Switch family
    k.post(
      B("/plugins/runtime/operations/:requestId/reconcile"),
      ({ request: o, params: r }) => {
        const i = v(o);
        if (i) return i;
        const l = String(r.requestId ?? ""), c = w.pluginOperations.get(l), u = c ? { ...c, state: "persisted" } : { requestId: Pe(l, `plugin-rec:${l}`), state: "persisted" };
        return w.pluginOperations.set(u.requestId, u), w.lastPluginOperation = u, m({ operation: u, effective: "unknown" });
      }
    ),
    k.get(B("/plugins/runtime/operations/:requestId"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.requestId ?? ""), c = w.pluginOperations.get(l);
      return c ? m({ operation: j(c), effective: "unknown" }) : O(404, "operation_not_found", "Plugin runtime operation not found");
    }),
    k.post(
      B("/plugins/runtime/groups/:groupId"),
      ({ request: o }) => s(o)
    ),
    k.put(
      B("/plugins/runtime/groups/:groupId"),
      ({ request: o }) => s(o)
    ),
    k.get(B("/plugins/runtime"), ({ request: o }) => {
      const r = v(o);
      return r || m(td());
    }),
    k.post(B("/plugins/runtime"), ({ request: o }) => s(o)),
    k.put(B("/plugins/runtime"), ({ request: o }) => s(o)),
    // 7. Embedded Runtime Supervisor family
    k.get(B("/runtime/status"), ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = w.runtimeGatewayRunning, l = {
        identity: jr,
        generation: w.runtimeGatewayGeneration,
        protocolVersion: "v8",
        state: i ? "healthy" : "offline",
        ready: i,
        version: Ae,
        writeBlocked: !i,
        artifactId: ps,
        capabilities: [
          "config.v8",
          "api_keys.v8",
          "payload_rules.v8",
          "plugins.v1",
          "usage.resp_queue"
        ],
        recovery: {
          state: i ? "armed" : "disarmed",
          attemptsRemaining: 3
        }
      };
      return m({
        mode: "embedded",
        status: i ? "healthy" : "offline",
        observedAt: new Date(M()).toISOString(),
        manager: { state: "running" },
        gateway: l,
        lastKnown: {
          ...l,
          state: "healthy",
          ready: !0
        }
      });
    }),
    k.get(B("/runtime/artifact"), ({ request: o }) => {
      const r = v(o);
      return r || m({
        schemaVersion: 1,
        required: !1,
        active: {
          artifactId: ps,
          origin: "bundled",
          version: Ae,
          activatedAt: qe(14),
          verifiedAt: Ce(1)
        }
      });
    }),
    k.get(B("/runtime/operations/:requestId"), ({ request: o, params: r }) => {
      const i = v(o);
      if (i) return i;
      const l = String(r.requestId ?? ""), c = w.runtimeOperations.get(l);
      return c ? m(j(c)) : O(404, "not_found", "Runtime operation not found");
    }),
    k.post(B("/runtime/operations"), async ({ request: o }) => {
      const r = v(o);
      if (r) return r;
      const i = await U(o), l = i.action;
      if (l !== "start" && l !== "stop" && l !== "restart")
        return O(400, "invalid_request", "Invalid runtime operation action");
      const c = typeof i.requestId == "string" && i.requestId.trim() ? i.requestId.trim() : `runtime-${M()}`;
      l === "stop" ? w.runtimeGatewayRunning = !1 : (w.runtimeGatewayRunning = !0, w.runtimeGatewayGeneration += 1);
      const u = {
        requestId: c,
        action: l,
        operationId: `rt_op_${ee(`${l}:${c}`).slice(0, 16)}`,
        state: "succeeded",
        updatedAt: new Date(M()).toISOString()
      };
      return w.runtimeOperations.set(c, u), m(j(u));
    }),
    // 8. Update channel preference
    k.get(B("/settings/update-channel"), ({ request: o }) => {
      const r = v(o);
      return r || m({
        channel_preference: w.updateChannel,
        channel: w.updateChannel
      });
    }),
    k.put(
      B("/settings/update-channel"),
      ({ request: o }) => n(o)
    ),
    k.post(
      B("/settings/update-channel"),
      ({ request: o }) => n(o)
    )
  ];
}
const V = 864e5, Y = 36e5, oe = 6e4, ra = 10 * oe, sd = 144, Nt = 30, Or = Nt * oe, Ut = [
  {
    apiKeyHash: "a101000000000000000000000000000000000000000000000000000000007f3a",
    alias: "Production Gateway",
    apiKeyId: "1111111111111111111111111111a101",
    maskedPreview: "cpamp_sk_…7f3a",
    origin: "workspace",
    lifecycle: "active",
    weight: 42
  },
  {
    apiKeyHash: "b202000000000000000000000000000000000000000000000000000000009c4b",
    alias: "CI Eval Runner",
    apiKeyId: "2222222222222222222222222222b202",
    maskedPreview: "cpamp_sk_…9c4b",
    origin: "workspace",
    lifecycle: "active",
    weight: 22
  },
  {
    apiKeyHash: "c303000000000000000000000000000000000000000000000000000000004d8e",
    alias: "Claude Code Team",
    apiKeyId: "3333333333333333333333333333c303",
    maskedPreview: "cpamp_sk_…4d8e",
    origin: "workspace",
    lifecycle: "active",
    weight: 24
  },
  {
    apiKeyHash: "d404000000000000000000000000000000000000000000000000000000002b6c",
    alias: "Staging Bot",
    apiKeyId: "4444444444444444444444444444d404",
    maskedPreview: "sk-…2b6c",
    origin: "installer",
    lifecycle: "active",
    weight: 9
  },
  {
    apiKeyHash: "e50500000000000000000000000000000000000000000000000000000000a9e5",
    alias: "Legacy Integration",
    apiKeyId: "5555555555555555555555555555e505",
    maskedPreview: "…a9e5",
    origin: "adopted",
    lifecycle: "superseded",
    weight: 3
  }
], ya = [
  {
    authFile: "claude-pro-demo-01.json",
    provider: "claude",
    authIndex: "auth_idx_claude_01",
    account: "demo-claude-pro-01@example.invalid",
    label: "Claude Pro #1",
    accountId: "org_demo_claude_01",
    planType: "pro",
    endpoint: "/v1/messages",
    executorType: "claude_oauth",
    userAgent: "ClaudeCode/2.1.0"
  },
  {
    authFile: "claude-team-demo-02.json",
    provider: "claude",
    authIndex: "auth_idx_claude_02",
    account: "demo-claude-team-02@example.invalid",
    label: "Claude Team #2",
    accountId: "org_demo_claude_02",
    planType: "team",
    endpoint: "/v1/messages",
    executorType: "claude_oauth",
    userAgent: "ClaudeCode/2.1.0"
  },
  {
    authFile: "codex-plus-demo-01.json",
    provider: "codex",
    authIndex: "auth_idx_codex_01",
    account: "demo-codex-01@example.invalid",
    label: "Codex Plus #1",
    accountId: "acct_demo_codex_01",
    planType: "plus",
    endpoint: "/v1/responses",
    executorType: "codex_oauth",
    userAgent: "CodexCLI/0.9.4"
  },
  {
    authFile: "codex-team-demo-02.json",
    provider: "codex",
    authIndex: "auth_idx_codex_02",
    account: "demo-codex-02@example.invalid",
    label: "Codex Team #2",
    accountId: "acct_demo_codex_02",
    planType: "team",
    endpoint: "/v1/responses",
    executorType: "codex_oauth",
    userAgent: "CodexCLI/0.9.4"
  },
  {
    authFile: "gemini-cli-demo-01.json",
    provider: "gemini-cli",
    authIndex: "auth_idx_gemini_01",
    account: "demo-gemini-01@example.invalid",
    label: "Gemini CLI #1",
    projectId: "acme-staging-ai-01",
    planType: "code_assist",
    endpoint: "/v1beta/models/generateContent",
    executorType: "gemini_cli",
    userAgent: "GeminiCLI/1.4.2"
  },
  {
    authFile: "antigravity-demo-01.json",
    provider: "antigravity",
    authIndex: "auth_idx_ag_01",
    account: "demo-antigravity-01@example.invalid",
    label: "Antigravity #1",
    projectId: "acme-ag-sandbox-01",
    planType: "pro",
    endpoint: "/v1internal/models:generateContent",
    executorType: "antigravity_bridge",
    userAgent: "Antigravity/1.12.0"
  },
  {
    authFile: "qwen-demo-01.json",
    provider: "qwen",
    authIndex: "auth_idx_qwen_01",
    account: "demo-qwen-01@example.invalid",
    label: "Qwen Portal #1",
    accountId: "qwen_demo_01",
    planType: "free",
    endpoint: "/v1/chat/completions",
    executorType: "qwen_oauth",
    userAgent: "OpenAI-SDK-Node/4.85.0"
  },
  {
    authFile: "kimi-demo-01.json",
    provider: "kimi",
    authIndex: "auth_idx_kimi_01",
    account: "demo-kimi-01@example.invalid",
    label: "Kimi Staging #1",
    accountId: "kimi_demo_01",
    planType: "plus",
    endpoint: "/v1/chat/completions",
    executorType: "kimi_oauth",
    userAgent: "OpenAI-SDK-Node/4.85.0"
  }
], so = [
  {
    model: "claude-sonnet-4-5",
    credIndices: [0, 1],
    baseInput: 5400,
    baseOutput: 720,
    cacheRatio: 0.58,
    reasoningRatio: 0.14,
    baseLatencyMs: 760,
    baseTtftMs: 185,
    weight: 26
  },
  {
    model: "claude-opus-4-1",
    credIndices: [0, 1],
    baseInput: 7600,
    baseOutput: 1050,
    cacheRatio: 0.52,
    reasoningRatio: 0.24,
    baseLatencyMs: 1120,
    baseTtftMs: 275,
    weight: 10
  },
  {
    model: "claude-haiku-4-5",
    credIndices: [1],
    baseInput: 2600,
    baseOutput: 380,
    cacheRatio: 0.44,
    reasoningRatio: 0,
    baseLatencyMs: 420,
    baseTtftMs: 115,
    weight: 10
  },
  {
    model: "gpt-5.4",
    credIndices: [2, 3],
    baseInput: 5200,
    baseOutput: 780,
    cacheRatio: 0.48,
    reasoningRatio: 0.28,
    baseLatencyMs: 790,
    baseTtftMs: 190,
    weight: 20
  },
  {
    model: "gpt-5.3-codex",
    credIndices: [2, 3],
    baseInput: 6800,
    baseOutput: 920,
    cacheRatio: 0.62,
    reasoningRatio: 0.32,
    baseLatencyMs: 860,
    baseTtftMs: 210,
    weight: 16
  },
  {
    model: "gemini-2.5-pro",
    credIndices: [4, 5],
    baseInput: 8200,
    baseOutput: 860,
    cacheRatio: 0.41,
    reasoningRatio: 0.22,
    baseLatencyMs: 920,
    baseTtftMs: 230,
    weight: 11
  },
  {
    model: "gemini-2.5-flash",
    credIndices: [4, 5],
    baseInput: 3400,
    baseOutput: 440,
    cacheRatio: 0.35,
    reasoningRatio: 0.08,
    baseLatencyMs: 460,
    baseTtftMs: 125,
    weight: 10
  },
  {
    model: "qwen3-coder-plus",
    credIndices: [6],
    baseInput: 4200,
    baseOutput: 580,
    cacheRatio: 0.25,
    reasoningRatio: 0.1,
    baseLatencyMs: 660,
    baseTtftMs: 160,
    weight: 4
  },
  {
    model: "deepseek-reasoner",
    credIndices: [7],
    baseInput: 4800,
    baseOutput: 740,
    cacheRatio: 0.3,
    reasoningRatio: 0.42,
    baseLatencyMs: 960,
    baseTtftMs: 240,
    weight: 4
  }
];
function gs(t) {
  const e = t - 4 * Y, a = t - 2 * V;
  return {
    "claude-sonnet-4-5": {
      prompt: 3,
      completion: 15,
      cache: 0.3,
      cacheRead: 0.3,
      cacheCreation: 3.75,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !0,
      source: "models.dev",
      sourceModelId: "anthropic/claude-sonnet-4-5",
      contextTiers: [
        {
          thresholdTokens: 2e5,
          prompt: 6,
          completion: 22.5,
          cache: 0.6,
          cacheRead: 0.6,
          cacheCreation: 7.5
        }
      ],
      updatedAtMs: e,
      syncedAtMs: e
    },
    "claude-opus-4-1": {
      prompt: 15,
      completion: 75,
      cache: 1.5,
      cacheRead: 1.5,
      cacheCreation: 18.75,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !0,
      source: "models.dev",
      sourceModelId: "anthropic/claude-opus-4-1",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "claude-haiku-4-5": {
      prompt: 1,
      completion: 5,
      cache: 0.1,
      cacheRead: 0.1,
      cacheCreation: 1.25,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !0,
      source: "models.dev",
      sourceModelId: "anthropic/claude-haiku-4-5",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gpt-5.4": {
      prompt: 2.5,
      completion: 15,
      cache: 0.25,
      cacheRead: 0.25,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "models.dev",
      sourceModelId: "openai/gpt-5.4",
      serviceTiers: [
        {
          mode: "responses",
          serviceTier: "priority",
          prompt: 5,
          completion: 30,
          cache: 0.5,
          cacheRead: 0.5,
          promptConfigured: !0,
          completionConfigured: !0
        }
      ],
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gpt-5.3-codex": {
      prompt: 1.75,
      completion: 14,
      cache: 0.175,
      cacheRead: 0.175,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "models.dev",
      sourceModelId: "openai/gpt-5.3-codex",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gpt-5": {
      prompt: 1.25,
      completion: 10,
      cache: 0.125,
      cacheRead: 0.125,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "litellm",
      sourceModelId: "gpt-5",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gpt-5-mini": {
      prompt: 0.25,
      completion: 2,
      cache: 0.025,
      cacheRead: 0.025,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "litellm",
      sourceModelId: "gpt-5-mini",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gemini-2.5-pro": {
      prompt: 1.25,
      completion: 10,
      cache: 0.125,
      cacheRead: 0.125,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "models.dev",
      sourceModelId: "google/gemini-2.5-pro",
      contextTiers: [
        {
          thresholdTokens: 2e5,
          prompt: 2.5,
          completion: 15,
          cache: 0.25,
          cacheRead: 0.25
        }
      ],
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gemini-2.5-flash": {
      prompt: 0.3,
      completion: 2.5,
      cache: 0.03,
      cacheRead: 0.03,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "models.dev",
      sourceModelId: "google/gemini-2.5-flash",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "gemini-2.5-flash-lite": {
      prompt: 0.1,
      completion: 0.4,
      cache: 0.01,
      cacheRead: 0.01,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "litellm",
      sourceModelId: "gemini-2.5-flash-lite",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "deepseek-chat": {
      prompt: 0.27,
      completion: 1.1,
      cache: 0.07,
      cacheRead: 0.07,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "openrouter",
      sourceModelId: "deepseek/deepseek-chat",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "deepseek-reasoner": {
      prompt: 0.55,
      completion: 2.19,
      cache: 0.14,
      cacheRead: 0.14,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "openrouter",
      sourceModelId: "deepseek/deepseek-reasoner",
      updatedAtMs: e,
      syncedAtMs: e
    },
    "qwen3-coder-plus": {
      prompt: 0.85,
      completion: 3.4,
      cache: 0.17,
      cacheRead: 0.17,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "manual",
      sourceModelId: "qwen/qwen3-coder-plus",
      updatedAtMs: a
    },
    "kimi-k2-thinking": {
      prompt: 0.6,
      completion: 2.5,
      cache: 0.15,
      cacheRead: 0.15,
      cacheCreation: 0,
      promptConfigured: !0,
      completionConfigured: !0,
      cacheReadConfigured: !0,
      cacheCreationConfigured: !1,
      source: "manual",
      sourceModelId: "moonshotai/kimi-k2-thinking",
      updatedAtMs: a
    }
  };
}
const no = {
  "qwen3-max": {
    prompt: 1.2,
    completion: 6,
    cache: 0.24,
    cacheRead: 0.24,
    cacheCreation: 0,
    promptConfigured: !0,
    completionConfigured: !0,
    cacheReadConfigured: !0,
    cacheCreationConfigured: !1,
    source: "models.dev",
    sourceModelId: "qwen/qwen3-max"
  },
  "gpt-5.4-mini": {
    prompt: 0.75,
    completion: 4.5,
    cache: 0.075,
    cacheRead: 0.075,
    cacheCreation: 0,
    promptConfigured: !0,
    completionConfigured: !0,
    cacheReadConfigured: !0,
    cacheCreationConfigured: !1,
    source: "models.dev",
    sourceModelId: "openai/gpt-5.4-mini"
  }
};
function re(t, e) {
  const a = e[t.model] ?? e[t.resolved_model];
  if (!a) return 0;
  let s = a.prompt, n = a.completion, o = a.cache, r = a.cacheRead ?? a.cache, i = a.cacheCreation ?? 0;
  if (t.service_tier && Array.isArray(a.serviceTiers)) {
    const d = a.serviceTiers.find(
      (p) => p.serviceTier.toLowerCase() === t.service_tier?.toLowerCase()
    );
    d && (typeof d.prompt == "number" && (s = d.prompt), typeof d.completion == "number" && (n = d.completion), typeof d.cache == "number" && (o = d.cache), typeof d.cacheRead == "number" && (r = d.cacheRead), typeof d.cacheCreation == "number" && (i = d.cacheCreation));
  }
  if (Array.isArray(a.contextTiers) && a.contextTiers.length > 0) {
    const p = [...a.contextTiers].sort(
      (h, _) => _.thresholdTokens - h.thresholdTokens
    ).find((h) => t.input_tokens > h.thresholdTokens);
    p && (typeof p.prompt == "number" && (s = p.prompt), typeof p.completion == "number" && (n = p.completion), typeof p.cache == "number" && (o = p.cache), typeof p.cacheRead == "number" && (r = p.cacheRead), typeof p.cacheCreation == "number" && (i = p.cacheCreation));
  }
  const l = t.cached_tokens + t.cache_read_tokens, u = Math.max(t.input_tokens - l - t.cache_creation_tokens, 0) / 1e6 * s + t.cached_tokens / 1e6 * o + t.cache_read_tokens / 1e6 * r + t.cache_creation_tokens / 1e6 * i + t.output_tokens / 1e6 * n;
  return Number.isFinite(u) ? u : 0;
}
function oo(t, e) {
  const a = t.reduce((n, o) => n + o.weight, 0);
  let s = e() * a;
  for (let n = 0; n < t.length; n += 1)
    if (s -= t[n].weight, s <= 0) return n;
  return 0;
}
const nd = [
  5,
  4,
  4,
  3,
  4,
  5,
  6,
  8,
  10,
  11,
  13,
  14,
  10,
  11,
  14,
  16,
  15,
  14,
  13,
  12,
  13,
  11,
  9,
  7
];
function od(t) {
  const e = Os(20261130), a = [];
  for (let i = 0; i < 288; i += 1) {
    const l = i * ra, c = new Date(t - l - 5 * oe).getHours(), u = nd[c] ?? 8, d = Math.floor(e() * 3) - 1, p = i >= 144 ? 0.91 : 1, h = Math.max(2, Math.round((u + d) * p));
    for (let _ = 0; _ < h; _ += 1) {
      const C = Math.round(i === 0 ? (0.8 + (_ + e() * 0.7) / h * 8.8) * oe : (0.3 + e() * 9.4) * oe);
      a.push(l + C);
    }
  }
  for (let i = 2; i <= 29; i += 1) {
    const l = i <= 6 ? 24 : 10;
    for (let c = 0; c < l; c += 1) {
      const u = Math.floor(e() * 23), d = Math.floor(e() * 59);
      a.push(i * V + u * Y + d * oe);
    }
  }
  for (let i = 0; i < 12; i += 1) {
    const l = 31 + i % 5, c = i * 5 % 24;
    a.push(l * V + c * Y);
  }
  a.sort((i, l) => l - i);
  const s = [
    {
      status: 429,
      kind: "rate_limit",
      code: "rate_limit_error",
      summary: "HTTP 429: Organization TPM rate limit reached; retry scheduled after backoff",
      usedPercent: 94
    },
    {
      status: 429,
      kind: "quota_exhausted",
      code: "usage_limit_reached",
      summary: "HTTP 429: Primary 5-hour quota window exhausted (resets in 42m)",
      usedPercent: 100
    },
    {
      status: 502,
      kind: "upstream_error",
      code: "bad_gateway",
      summary: "HTTP 502: Upstream gateway reset connection during streaming response",
      usedPercent: 61
    },
    {
      status: 401,
      kind: "auth_invalid",
      code: "token_expired",
      summary: "HTTP 401: OAuth refresh token expired or revoked by upstream",
      usedPercent: 18
    },
    {
      status: 504,
      kind: "timeout",
      code: "gateway_timeout",
      summary: "HTTP 504: Upstream model exceeded 60s time-to-first-token threshold",
      usedPercent: 48
    }
  ], n = [], o = a.length, r = /* @__PURE__ */ new Set([4, 38, 145, 310, 580, 890]);
  for (let i = 0; i < o; i += 1) {
    const l = i + 1, c = o - i, u = t - a[i], d = a[i] <= 24 * Y;
    let p = oo(so, e);
    const h = d ? r.has(c) : i % 149 === 7;
    c < 310 && p === 8 && (p = 0), c === 1 && (p = 4), c === 2 && (p = 0), c === 3 && (p = 5), c === 4 && (p = 4), c === 5 && (p = 1), c === 38 && (p = 1), c === 145 && (p = 5), c === 310 && (p = 8);
    const _ = so[p], C = i === a.length - 1 ? 2 : i === a.length - 2 ? 0 : i === a.length - 3 ? 5 : i === a.length - 4 ? 3 : i === a.length - 5 ? 1 : _.credIndices[Math.floor(e() * _.credIndices.length)], f = ya[C], g = Ut[oo(Ut, e)], b = 0.6 + e() * 0.9, x = Math.round(h ? 1200 + e() * 1800 : _.baseInput * b), y = h ? 0 : Math.round(_.baseOutput * b), P = h ? 0 : Math.round(y * _.reasoningRatio * (0.7 + e() * 0.6)), q = f.provider === "claude", L = h ? 0 : Math.round(x * _.cacheRatio * (0.7 + e() * 0.5)), D = q ? Math.min(L, Math.floor(x * 0.85)) : 0, z = q && !h && e() > 0.55 ? Math.round(x * 0.12) : 0, $ = q ? 0 : Math.min(L, Math.floor(x * 0.85)), X = Math.max(
      x,
      $ + D + z + 250
    ), H = X + y + P, Z = Math.round(_.baseLatencyMs * (0.65 + e() * 0.85)), he = h ? null : Math.min(Z - 80, Math.round(_.baseTtftMs * (0.7 + e() * 0.7))), J = h ? c === 4 ? s[1] : c === 38 ? s[0] : c === 145 ? s[2] : c === 310 ? s[3] : s[i % s.length] : null, Ht = l.toString(16).padStart(4, "0"), at = `req_demo_${f.provider.replace(/[^a-z0-9]/g, "")}_${Ht}`, st = J ? J.usedPercent : f.provider === "codex" ? Math.min(92, Math.round(28 + e() * 54)) : f.provider === "claude" ? Math.min(86, Math.round(18 + e() * 58)) : Math.min(72, Math.round(12 + e() * 48)), nt = u + (f.provider === "codex" ? 3 * Y : 5 * Y), yt = d || h || e() > 0.45 ? {
      quota: {
        plan_type: f.planType,
        active_limit: f.provider === "codex" ? "primary_5h" : "session_window",
        summary_window_kind: "primary",
        summary_window_source: "response_header",
        used_percent: st,
        recover_at_ms: J?.status === 429 ? nt : void 0,
        primary: {
          used_percent: st,
          reset_at_ms: nt,
          reset_after_seconds: Math.round((nt - u) / 1e3),
          window_minutes: f.provider === "codex" ? 300 : 1440
        },
        secondary: f.provider === "codex" ? {
          used_percent: Math.min(78, Math.round(st * 0.65)),
          reset_at_ms: u + 5 * V,
          window_minutes: 10080
        } : void 0
      },
      ...J ? {
        errors: {
          kind: J.kind,
          code: J.code,
          retry_after_seconds: J.status === 429 ? 180 : 15,
          retry_after_recover_at_ms: J.status === 429 ? u + 18e4 : u + 15e3,
          should_retry: J.status !== 401
        }
      } : {},
      trace: {
        primary_trace_id: at,
        request_id: at,
        cf_ray: `8f${Ht}01a-SJC`
      },
      routing: {
        server: "cpamp-edge/2.0",
        served_by: "gateway-sjc-01",
        cf_cache_status: "DYNAMIC"
      },
      rate_limit: {
        requests: {
          limit: 1200,
          remaining: J?.status === 429 ? 0 : Math.max(12, 1180 - l % 240)
        },
        tokens: {
          limit: 4e5,
          remaining: J?.status === 429 ? 0 : Math.max(8e3, 38e4 - l % 90 * 3500)
        }
      },
      data_policy: {
        retention_mode: "zero_retention",
        zero_retention: !0
      }
    } : void 0, E = _.model === "gpt-5.4" && l % 5 === 0 ? "priority" : void 0, G = ee(`demo-event:${l}:${f.authFile}:${_.model}:${u}`);
    n.push({
      id: l,
      request_id: at,
      event_hash: G,
      timestamp_ms: u,
      model: _.model,
      analytics_model: _.model,
      requested_model: _.model,
      resolved_model: _.model,
      endpoint: f.endpoint,
      method: "POST",
      path: f.endpoint,
      client_ip: `198.51.100.${10 + l % 80}`,
      user_agent: f.userAgent,
      auth_index: f.authIndex,
      source: f.authFile,
      source_hash: ee(f.authFile),
      api_key_hash: g.apiKeyHash,
      account_snapshot: f.account,
      auth_label_snapshot: f.label,
      auth_file_snapshot: f.authFile,
      auth_provider_snapshot: f.provider,
      ...f.accountId ? { auth_account_id_snapshot: f.accountId } : {},
      ...f.projectId ? { auth_project_id_snapshot: f.projectId } : {},
      ...P > 0 ? { reasoning_effort: "high" } : {},
      ...E ? { service_tier: E } : {},
      executor_type: f.executorType,
      input_tokens: X,
      output_tokens: y,
      cached_tokens: $,
      cache_read_tokens: D,
      cache_creation_tokens: z,
      reasoning_tokens: P,
      total_tokens: H,
      latency_ms: Z,
      ttft_ms: he,
      failed: h,
      fail_status_code: J ? J.status : null,
      ...J ? { fail_summary: J.summary } : {},
      ...yt ? { response_metadata: yt } : {},
      header_quota_recover_at_ms: J?.status === 429 ? nt : null,
      header_quota_used_percent: st,
      header_quota_plan_type: f.planType,
      ...J ? { header_error_kind: J.kind, header_error_code: J.code } : {},
      header_trace_id: at
    });
  }
  return n;
}
function rd(t) {
  return [
    {
      id: 1001,
      actionType: "reauth",
      status: "pending",
      provider: "kimi",
      authFileName: "kimi-demo-01.json",
      authIndex: "auth_idx_kimi_01",
      accountSnapshot: "demo-kimi-01@example.invalid",
      accountIdSnapshot: "kimi_demo_01",
      authLabel: "Kimi Staging #1",
      reasonCode: "auth_token_expired",
      reason: "Repeated 401 authentication failures: OAuth refresh token expired (5 consecutive errors)",
      autoDisableEligible: !0,
      autoDisabledAtMs: t - 45 * oe,
      lastError: "HTTP 401: invalid_grant / OAuth refresh token expired",
      evidence: {
        statusCode: 401,
        consecutiveFailures: 5,
        windowMinutes: 15,
        headerErrorKind: "auth_invalid",
        headerErrorCode: "token_expired",
        headerTraceId: "req_demo_kimi_00a1",
        model: "deepseek-reasoner"
      },
      firstSeenAtMs: t - 2 * Y,
      lastSeenAtMs: t - 45 * oe,
      hitCount: 5,
      createdAtMs: t - 2 * Y,
      updatedAtMs: t - 45 * oe
    },
    {
      id: 1002,
      actionType: "delete",
      status: "pending",
      provider: "qwen",
      authFileName: "qwen-demo-01.json",
      authIndex: "auth_idx_qwen_01",
      accountSnapshot: "demo-qwen-01@example.invalid",
      accountIdSnapshot: "qwen_demo_01",
      authLabel: "Qwen Portal #1",
      reasonCode: "account_suspended",
      reason: "Repeated 403 permission_denied responses; credential auto-disabled by policy",
      autoDisableEligible: !0,
      autoDisabledAtMs: t - 3 * Y,
      lastError: "HTTP 403: workspace access suspended on upstream portal",
      evidence: {
        statusCode: 403,
        consecutiveFailures: 4,
        windowMinutes: 30,
        headerErrorKind: "permission_denied",
        headerErrorCode: "account_suspended",
        headerTraceId: "req_demo_qwen_00b2",
        model: "qwen3-coder-plus"
      },
      firstSeenAtMs: t - 5 * Y,
      lastSeenAtMs: t - 3 * Y,
      hitCount: 4,
      createdAtMs: t - 5 * Y,
      updatedAtMs: t - 3 * Y
    },
    {
      id: 1003,
      actionType: "review",
      status: "pending",
      provider: "codex",
      authFileName: "codex-team-demo-02.json",
      authIndex: "auth_idx_codex_02",
      accountSnapshot: "demo-codex-02@example.invalid",
      accountIdSnapshot: "acct_demo_codex_02",
      authLabel: "Codex Team #2",
      reasonCode: "quota_exhausted",
      reason: "Primary 5-hour quota window hit 100% with repeated 429 usage_limit_reached rejections",
      autoDisableEligible: !1,
      lastError: "HTTP 429: usage_limit_reached (resets in 42m)",
      evidence: {
        statusCode: 429,
        consecutiveFailures: 3,
        windowMinutes: 20,
        headerErrorKind: "quota_exhausted",
        headerErrorCode: "usage_limit_reached",
        headerTraceId: "req_demo_codex_00c3",
        headerQuotaUsedPercent: 100,
        model: "gpt-5.3-codex"
      },
      firstSeenAtMs: t - 90 * oe,
      lastSeenAtMs: t - 14 * oe,
      hitCount: 7,
      createdAtMs: t - 90 * oe,
      updatedAtMs: t - 14 * oe
    },
    {
      id: 1004,
      actionType: "review",
      status: "ignored",
      provider: "antigravity",
      authFileName: "antigravity-demo-01.json",
      authIndex: "auth_idx_ag_01",
      accountSnapshot: "demo-antigravity-01@example.invalid",
      authLabel: "Antigravity #1",
      reasonCode: "upstream_transient_502",
      reason: "Transient 502 bad_gateway burst during upstream edge rollout; stabilized automatically",
      autoDisableEligible: !1,
      lastError: "HTTP 502: bad_gateway upstream reset",
      evidence: {
        statusCode: 502,
        consecutiveFailures: 2,
        windowMinutes: 10,
        headerErrorKind: "upstream_error",
        headerErrorCode: "bad_gateway",
        headerTraceId: "req_demo_antigravity_00d4",
        model: "gemini-2.5-pro"
      },
      firstSeenAtMs: t - 18 * Y,
      lastSeenAtMs: t - 17 * Y,
      hitCount: 2,
      createdAtMs: t - 18 * Y,
      updatedAtMs: t - 16 * Y
    },
    {
      id: 1005,
      actionType: "review",
      status: "disabled",
      provider: "claude",
      authFileName: "claude-pro-demo-01.json",
      authIndex: "auth_idx_claude_01",
      accountSnapshot: "demo-claude-pro-01@example.invalid",
      accountIdSnapshot: "org_demo_claude_01",
      authLabel: "Claude Pro #1",
      reasonCode: "rate_limit_spike",
      reason: "Burst of 429 rate_limit_error events on claude-opus-4-1 temporarily disabled account slot",
      autoDisableEligible: !0,
      autoDisabledAtMs: t - 6 * Y,
      lastError: "HTTP 429: rate_limit_error: organization TPM limit exceeded",
      evidence: {
        statusCode: 429,
        consecutiveFailures: 4,
        windowMinutes: 15,
        headerErrorKind: "rate_limit",
        headerErrorCode: "rate_limit_error",
        headerTraceId: "req_demo_claude_00e5",
        model: "claude-opus-4-1"
      },
      firstSeenAtMs: t - 7 * Y,
      lastSeenAtMs: t - 6 * Y,
      hitCount: 4,
      createdAtMs: t - 7 * Y,
      updatedAtMs: t - 6 * Y
    },
    {
      id: 1006,
      actionType: "reauth",
      status: "resolved",
      provider: "gemini-cli",
      authFileName: "gemini-cli-demo-01.json",
      authIndex: "auth_idx_gemini_01",
      accountSnapshot: "demo-gemini-01@example.invalid",
      authLabel: "Gemini CLI #1",
      reasonCode: "quota_window_cooldown",
      reason: "Daily RPD quota cap cleared after scheduled midnight cycle reset",
      autoDisableEligible: !1,
      lastError: "HTTP 429: RESOURCE_EXHAUSTED on gemini-2.5-pro",
      evidence: {
        statusCode: 429,
        consecutiveFailures: 3,
        windowMinutes: 15,
        headerErrorKind: "quota_exhausted",
        headerErrorCode: "RESOURCE_EXHAUSTED",
        headerTraceId: "req_demo_geminicli_00f6",
        model: "gemini-2.5-pro"
      },
      firstSeenAtMs: t - 2 * V,
      lastSeenAtMs: t - 1 * V,
      hitCount: 3,
      createdAtMs: t - 2 * V,
      updatedAtMs: t - 20 * Y
    }
  ];
}
function id(t) {
  const e = "arc_demo_retention_001", a = t - 18 * V, s = "arc_demo_manual_002", n = t - 2 * V;
  return [
    {
      run: {
        id: e,
        mode: "retention",
        status: "completed",
        cutoff_timestamp_ms: t - 36 * V,
        target_event_id: 142,
        event_count: 142,
        estimated_bytes: 284e3,
        last_archived_event_id: 142,
        archived_event_count: 142,
        archived_uncompressed_bytes: 279420,
        archived_compressed_bytes: 58110,
        last_deleted_event_id: 142,
        deleted_event_count: 142,
        created_at_ms: a,
        updated_at_ms: a + 42e3,
        started_at_ms: a + 1200,
        archived_at_ms: a + 18400,
        verified_at_ms: a + 24900,
        delete_started_at_ms: a + 27e3,
        completed_at_ms: a + 42e3,
        has_error: !1
      },
      segments: [
        {
          run_id: e,
          sequence: 1,
          status: "verified",
          first_event_id: 1,
          last_event_id: 142,
          min_timestamp_ms: t - 65 * V,
          max_timestamp_ms: t - 36 * V,
          event_count: 142,
          uncompressed_bytes: 279420,
          compressed_bytes: 58110,
          created_at_ms: a + 18400,
          verified_at_ms: a + 24900
        }
      ]
    },
    {
      run: {
        id: s,
        mode: "manual",
        status: "verified",
        cutoff_timestamp_ms: t - 30 * V,
        target_event_id: 12,
        event_count: 12,
        estimated_bytes: 24600,
        last_archived_event_id: 12,
        archived_event_count: 12,
        archived_uncompressed_bytes: 23880,
        archived_compressed_bytes: 6240,
        last_deleted_event_id: 0,
        deleted_event_count: 0,
        created_at_ms: n,
        updated_at_ms: n + 9500,
        started_at_ms: n + 800,
        archived_at_ms: n + 6200,
        verified_at_ms: n + 9500,
        has_error: !1
      },
      segments: [
        {
          run_id: s,
          sequence: 1,
          status: "verified",
          first_event_id: 1,
          last_event_id: 12,
          min_timestamp_ms: t - 35 * V,
          max_timestamp_ms: t - 30 * V,
          event_count: 12,
          uncompressed_bytes: 23880,
          compressed_bytes: 6240,
          created_at_ms: n + 6200,
          verified_at_ms: n + 9500
        }
      ]
    }
  ];
}
function cd(t) {
  const e = t - 5 * V;
  return [
    {
      id: "imp_demo_backfill_001",
      filename: "cpamp-oct-staging-backfill.jsonl",
      status: "completed",
      size_bytes: 148240,
      received_bytes: 148240,
      received_prefix_sha256: ee("cpamp-oct-staging-backfill.jsonl"),
      chunk_size_bytes: 1048576,
      created_at_ms: e,
      updated_at_ms: e + 12400,
      expires_at_ms: e + V,
      retryable: !1,
      has_error: !1,
      result: {
        format: "jsonl",
        added: 142,
        skipped: 4,
        total: 146,
        failed: 0,
        unsupported: 0,
        warnings: []
      },
      chunksText: ""
    }
  ];
}
function zr() {
  const t = M(), e = od(t), a = (e[e.length - 1]?.id ?? 0) + 1;
  return {
    events: e,
    nextEventId: a,
    modelPrices: gs(t),
    apiKeyAliases: Ut.map((s, n) => ({
      apiKeyHash: s.apiKeyHash,
      alias: s.alias,
      updatedAtMs: t - (n + 1) * V,
      apiKeyId: s.apiKeyId,
      maskedPreview: s.maskedPreview,
      origin: s.origin,
      lifecycle: s.lifecycle
    })),
    candidates: rd(t),
    archives: id(t),
    importSessions: cd(t),
    archivedEventCount: 154,
    deletedEventCount: 142,
    aggregateRebuiltAtMs: t - 15 * oe,
    migrationUpdatedAtMs: t - 6 * Y
  };
}
let S = zr();
function ld() {
  S = zr();
}
function Pa() {
  const t = /* @__PURE__ */ new Map();
  for (const e of S.apiKeyAliases)
    t.set(e.apiKeyHash.toLowerCase(), e);
  return t;
}
function K(t, e) {
  return e > 0 ? t / e : 0;
}
function _a(t, e) {
  if (t.length === 0) return null;
  const a = [...t].sort((n, o) => n - o), s = Math.min(a.length - 1, Math.max(0, Math.ceil(e / 100 * a.length) - 1));
  return a[s];
}
function Ds(t) {
  return {
    hitTokens: Math.max(0, t.cached_tokens) + Math.max(0, t.cache_read_tokens),
    inputTokens: Math.max(0, t.input_tokens)
  };
}
function ja(t) {
  return `credential:${t.auth_provider_snapshot}:${t.auth_file_snapshot || t.auth_index}`;
}
function de(t) {
  if (!Array.isArray(t) || t.length === 0) return null;
  const e = t.map((a) => String(a).trim().toLowerCase()).filter(Boolean);
  return e.length > 0 ? new Set(e) : null;
}
function $s(t, e, a, s) {
  if (e) {
    const r = de(e.models);
    if (r && !r.has(t.model.toLowerCase()) && !r.has(t.analytics_model.toLowerCase()) && !r.has(t.resolved_model.toLowerCase()))
      return !1;
    const i = de(e.providers);
    if (i && !i.has(t.auth_provider_snapshot.toLowerCase()))
      return !1;
    const l = de(e.accounts);
    if (l && ![
      t.account_snapshot,
      t.auth_label_snapshot,
      t.source,
      `monitoring-account:${t.auth_provider_snapshot}:${t.account_snapshot || t.auth_index}`
    ].map((P) => P.toLowerCase()).some((P) => l.has(P)))
      return !1;
    const c = de(e.credential_ids);
    if (c && ![
      ja(t),
      t.auth_file_snapshot,
      t.auth_index
    ].map((P) => P.toLowerCase()).some((P) => c.has(P)))
      return !1;
    const u = de(e.auth_files);
    if (u && !u.has(t.auth_file_snapshot.toLowerCase()) && !u.has(t.source.toLowerCase()))
      return !1;
    const d = de(e.auth_indices);
    if (d && !d.has(t.auth_index.toLowerCase()))
      return !1;
    const p = de(e.api_key_hashes);
    if (p && !p.has(t.api_key_hash.toLowerCase()))
      return !1;
    const h = de(e.source_hashes);
    if (h && !h.has(t.source_hash.toLowerCase()))
      return !1;
    const _ = de(e.project_ids);
    if (_ && !_.has((t.auth_project_id_snapshot ?? "").toLowerCase()))
      return !1;
    const C = de(e.request_types);
    if (C && !C.has(t.endpoint.toLowerCase()))
      return !1;
    const f = de(e.header_error_kinds);
    if (f && !f.has((t.header_error_kind ?? "").toLowerCase()))
      return !1;
    const g = de(e.header_error_codes);
    if (g && !g.has((t.header_error_code ?? "").toLowerCase()))
      return !1;
    const b = de(e.header_quota_plans);
    if (b && !b.has((t.header_quota_plan_type ?? "").toLowerCase()))
      return !1;
    const x = de(e.header_trace_ids);
    if (x && !x.has((t.header_trace_id ?? "").toLowerCase()) || e.failed_only === !0 && !t.failed || e.include_failed === !1 && t.failed || typeof e.min_latency_ms == "number" && e.min_latency_ms > 0 && (t.latency_ms === null || t.latency_ms < e.min_latency_ms))
      return !1;
    if (e.cache_status === "hit") {
      if (t.cached_tokens + t.cache_read_tokens <= 0) return !1;
    } else if (e.cache_status === "miss" && t.cached_tokens + t.cache_read_tokens > 0)
      return !1;
  }
  const n = s?.trim().toLowerCase();
  if (n && !t.api_key_hash.toLowerCase().includes(n))
    return !1;
  const o = a?.trim().toLowerCase();
  if (o) {
    const r = Pa().get(t.api_key_hash.toLowerCase());
    if (![
      t.request_id,
      t.event_hash,
      t.model,
      t.endpoint,
      t.auth_index,
      t.source,
      t.account_snapshot,
      t.auth_label_snapshot,
      t.auth_file_snapshot,
      t.auth_provider_snapshot,
      t.auth_project_id_snapshot,
      t.api_key_hash,
      r?.alias,
      r?.maskedPreview,
      t.fail_summary,
      t.header_error_kind,
      t.header_error_code,
      t.header_trace_id
    ].filter(Boolean).join(" ").toLowerCase().includes(o)) return !1;
  }
  return !0;
}
function Ns(t, e) {
  const a = new Date(t);
  if (e)
    try {
      const n = new Intl.DateTimeFormat("en-US", {
        timeZone: e,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        hourCycle: "h23",
        weekday: "short"
      }).formatToParts(a), o = {};
      for (const i of n)
        o[i.type] = i.value;
      const r = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6
      };
      return {
        year: Number(o.year ?? a.getUTCFullYear()),
        month: Number(o.month ?? a.getUTCMonth() + 1),
        day: Number(o.day ?? a.getUTCDate()),
        hour: Number(o.hour ?? a.getUTCHours()) % 24,
        weekday: r[o.weekday ?? ""] ?? a.getUTCDay()
      };
    } catch {
    }
  return {
    year: a.getUTCFullYear(),
    month: a.getUTCMonth() + 1,
    day: a.getUTCDate(),
    hour: a.getUTCHours(),
    weekday: a.getUTCDay()
  };
}
function Us(t, e, a) {
  const s = Ns(t, a), n = String(s.month).padStart(2, "0"), o = String(s.day).padStart(2, "0");
  if (e === "day")
    return `${n}-${o}`;
  const r = String(s.hour).padStart(2, "0");
  return `${n}-${o} ${r}:00`;
}
function Dr(t, e, a, s, n) {
  const o = s === "day" ? V : Y, r = Math.floor(e / o) * o, i = Math.floor(Math.max(e, a - 1) / o) * o, l = /* @__PURE__ */ new Map();
  for (let c = r; c <= i; c += o)
    l.set(c, {
      bucket_ms: c,
      bucket_end_ms: c + o,
      label: Us(c, s, n),
      calls: 0,
      success: 0,
      failure: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      reasoning_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      ttfts: [],
      cacheHitTokens: 0,
      cacheInputTokens: 0
    });
  for (const c of t) {
    const u = Math.floor(c.timestamp_ms / o) * o, d = l.get(u);
    if (!d) continue;
    d.calls += 1, c.failed ? d.failure += 1 : d.success += 1, d.input_tokens += c.input_tokens, d.output_tokens += c.output_tokens, d.cached_tokens += c.cached_tokens, d.cache_read_tokens += c.cache_read_tokens, d.cache_creation_tokens += c.cache_creation_tokens, d.reasoning_tokens += c.reasoning_tokens, d.total_tokens += c.total_tokens, d.cost += re(c, S.modelPrices), c.latency_ms !== null && d.latencies.push(c.latency_ms), c.ttft_ms !== null && d.ttfts.push(c.ttft_ms);
    const p = Ds(c);
    d.cacheHitTokens += p.hitTokens, d.cacheInputTokens += p.inputTokens;
  }
  return Array.from(l.values()).map((c) => {
    const u = c.latencies.length > 0 ? c.latencies.reduce((d, p) => d + p, 0) / c.latencies.length : null;
    return {
      bucket_ms: c.bucket_ms,
      bucket_end_ms: c.bucket_end_ms,
      label: c.label,
      calls: c.calls,
      tokens: c.total_tokens,
      success: c.success,
      failure: c.failure,
      input_tokens: c.input_tokens,
      output_tokens: c.output_tokens,
      cached_tokens: c.cached_tokens,
      cache_read_tokens: c.cache_read_tokens,
      cache_creation_tokens: c.cache_creation_tokens,
      cache_hit_rate: Math.min(1, K(c.cacheHitTokens, c.cacheInputTokens)),
      reasoning_tokens: c.reasoning_tokens,
      total_tokens: c.total_tokens,
      cost: c.cost,
      average_latency_ms: u,
      p95_latency_ms: _a(c.latencies, 95),
      p95_ttft_ms: _a(c.ttfts, 95),
      success_rate: K(c.success, c.calls),
      failure_rate: K(c.failure, c.calls)
    };
  });
}
function Ve(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t) {
    const s = e.get(a.model) ?? {
      model: a.model,
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      cache_hit_tokens: 0,
      cache_hit_input_tokens: 0,
      total_tokens: 0,
      cost: 0,
      last_seen_ms: 0
    };
    s.calls += 1, a.failed ? s.failure_calls += 1 : s.success_calls += 1, s.input_tokens += a.input_tokens, s.output_tokens += a.output_tokens, s.cached_tokens += a.cached_tokens, s.cache_read_tokens += a.cache_read_tokens, s.cache_creation_tokens += a.cache_creation_tokens;
    const n = Ds(a);
    s.cache_hit_tokens += n.hitTokens, s.cache_hit_input_tokens += n.inputTokens, s.total_tokens += a.total_tokens, s.cost += re(a, S.modelPrices), s.last_seen_ms = Math.max(s.last_seen_ms, a.timestamp_ms), e.set(a.model, s);
  }
  return Array.from(e.values()).map((a) => ({
    ...a,
    success_rate: K(a.success_calls, a.calls),
    cache_hit_rate: Math.min(1, K(a.cache_hit_tokens, a.cache_hit_input_tokens))
  })).sort((a, s) => s.calls - a.calls || s.cost - a.cost);
}
function Lt(t, e, a, s) {
  let n = 0, o = 0, r = 0, i = 0, l = 0, c = 0, u = 0, d = 0, p = 0, h = 0, _ = 0, C = 0, f = 0, g = 0;
  const b = [], x = [], y = /* @__PURE__ */ new Set();
  for (const H of t) {
    n += 1, H.failed ? r += 1 : o += 1, i += H.input_tokens, l += H.output_tokens, c += H.cached_tokens, u += H.cache_read_tokens, d += H.cache_creation_tokens, p += H.reasoning_tokens, h += H.total_tokens, _ += re(H, S.modelPrices), H.total_tokens === 0 && (C += 1, y.add(H.model)), H.latency_ms !== null && b.push(H.latency_ms), H.ttft_ms !== null && x.push(H.ttft_ms);
    const Z = Ds(H);
    f += Z.hitTokens, g += Z.inputTokens;
  }
  const P = s - Or, q = S.events.filter(
    (H) => H.timestamp_ms >= P && H.timestamp_ms <= s
  ), L = q.reduce((H, Z) => H + Z.total_tokens, 0), D = Math.max(1, (a - e) / V), z = $r(t, 5, 500), $ = z.length, X = z.filter((H) => H.failure > 0).length;
  return {
    total_calls: n,
    success_calls: o,
    failure_calls: r,
    success_rate: K(o, n),
    input_tokens: i,
    output_tokens: l,
    cached_tokens: c,
    cache_read_tokens: u,
    cache_creation_tokens: d,
    cache_hit_rate: Math.min(1, K(f, g)),
    reasoning_tokens: p,
    total_tokens: h,
    total_cost: _,
    average_cost_per_call: K(_, n),
    average_latency_ms: b.length > 0 ? b.reduce((H, Z) => H + Z, 0) / b.length : null,
    p95_latency_ms: _a(b, 95),
    p95_ttft_ms: _a(x, 95),
    zero_token_calls: C,
    rpm_30m: q.length / Nt,
    tpm_30m: L / Nt,
    avg_daily_requests: n / D,
    avg_daily_tokens: h / D,
    approx_tasks: $,
    approx_task_failures: X,
    approx_task_success_rate: $ > 0 ? ($ - X) / $ : 1,
    zero_token_models: Array.from(y)
  };
}
function $r(t, e = 5, a = 100) {
  const s = Math.max(1, e) * oe, n = /* @__PURE__ */ new Map();
  for (const o of t) {
    const r = Math.floor(o.timestamp_ms / s) * s, i = `${o.auth_index}:${o.api_key_hash.slice(0, 8)}:${r}`, l = n.get(i) ?? {
      bucket_key: i,
      total: 0,
      success: 0,
      failure: 0,
      first_ms: o.timestamp_ms,
      last_ms: o.timestamp_ms,
      source: o.source,
      source_hash: o.source_hash,
      auth_index: o.auth_index,
      models: /* @__PURE__ */ new Set(),
      endpoints: /* @__PURE__ */ new Set(),
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      latencies: []
    };
    l.total += 1, o.failed ? l.failure += 1 : l.success += 1, l.first_ms = Math.min(l.first_ms, o.timestamp_ms), l.last_ms = Math.max(l.last_ms, o.timestamp_ms), l.models.add(o.model), l.endpoints.add(o.endpoint), l.input_tokens += o.input_tokens, l.output_tokens += o.output_tokens, l.cached_tokens += o.cached_tokens, l.cache_read_tokens += o.cache_read_tokens, l.cache_creation_tokens += o.cache_creation_tokens, l.total_tokens += o.total_tokens, o.latency_ms !== null && l.latencies.push(o.latency_ms), n.set(i, l);
  }
  return Array.from(n.values()).sort((o, r) => r.last_ms - o.last_ms).slice(0, a).map((o) => ({
    bucket_key: o.bucket_key,
    total: o.total,
    success: o.success,
    failure: o.failure,
    first_ms: o.first_ms,
    last_ms: o.last_ms,
    source: o.source,
    source_hash: o.source_hash,
    auth_index: o.auth_index,
    models: Array.from(o.models),
    endpoints: Array.from(o.endpoints),
    input_tokens: o.input_tokens,
    output_tokens: o.output_tokens,
    cached_tokens: o.cached_tokens,
    cache_read_tokens: o.cache_read_tokens,
    cache_creation_tokens: o.cache_creation_tokens,
    total_tokens: o.total_tokens,
    average_latency_ms: o.latencies.length > 0 ? o.latencies.reduce((r, i) => r + i, 0) / o.latencies.length : null,
    max_latency_ms: o.latencies.length > 0 ? Math.max(...o.latencies) : null
  }));
}
function Ws(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t) {
    const s = e.get(a.auth_index) ?? {
      auth_index: a.auth_index,
      source: a.source,
      account_snapshot: a.account_snapshot,
      auth_label_snapshot: a.auth_label_snapshot,
      auth_provider_snapshot: a.auth_provider_snapshot,
      calls: 0,
      success: 0,
      failure: 0,
      tokens: 0,
      cost: 0,
      latencies: []
    };
    s.calls += 1, a.failed ? s.failure += 1 : s.success += 1, s.tokens += a.total_tokens, s.cost += re(a, S.modelPrices), a.latency_ms !== null && s.latencies.push(a.latency_ms), e.set(a.auth_index, s);
  }
  return Array.from(e.values()).map((a) => ({
    auth_index: a.auth_index,
    source: a.source,
    account_snapshot: a.account_snapshot,
    auth_label_snapshot: a.auth_label_snapshot,
    auth_provider_snapshot: a.auth_provider_snapshot,
    calls: a.calls,
    success: a.success,
    failure: a.failure,
    tokens: a.tokens,
    cost: a.cost,
    average_latency_ms: a.latencies.length > 0 ? a.latencies.reduce((s, n) => s + n, 0) / a.latencies.length : null
  })).sort((a, s) => s.calls - a.calls);
}
function Nr(t, e = 20) {
  const a = /* @__PURE__ */ new Map();
  for (const s of t) {
    const n = `${s.source_hash}::${s.auth_index}`, o = a.get(n) ?? {
      source: s.source,
      source_hash: s.source_hash,
      auth_index: s.auth_index,
      account_snapshot: s.account_snapshot,
      auth_label_snapshot: s.auth_label_snapshot,
      auth_provider_snapshot: s.auth_provider_snapshot,
      calls: 0,
      failure: 0,
      last_seen_ms: 0,
      latencies: []
    };
    o.calls += 1, s.failed && (o.failure += 1, o.last_seen_ms = Math.max(o.last_seen_ms, s.timestamp_ms)), s.latency_ms !== null && o.latencies.push(s.latency_ms), a.set(n, o);
  }
  return Array.from(a.values()).filter((s) => s.failure > 0).sort((s, n) => n.failure - s.failure || n.last_seen_ms - s.last_seen_ms).slice(0, e).map((s) => ({
    source: s.source,
    source_hash: s.source_hash,
    auth_index: s.auth_index,
    account_snapshot: s.account_snapshot,
    auth_label_snapshot: s.auth_label_snapshot,
    auth_provider_snapshot: s.auth_provider_snapshot,
    calls: s.calls,
    failure: s.failure,
    last_seen_ms: s.last_seen_ms,
    average_latency_ms: s.latencies.length > 0 ? s.latencies.reduce((n, o) => n + o, 0) / s.latencies.length : null
  }));
}
function ka(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t) {
    const s = `monitoring-account:${a.auth_provider_snapshot}:${a.account_snapshot || a.auth_index}`, n = e.get(s) ?? {
      id: s,
      account_snapshot: a.account_snapshot,
      auth_label_snapshot: a.auth_label_snapshot,
      auth_provider_snapshot: a.auth_provider_snapshot,
      auth_indices: /* @__PURE__ */ new Set(),
      sources: /* @__PURE__ */ new Set(),
      source_hashes: /* @__PURE__ */ new Set(),
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: []
    };
    n.auth_indices.add(a.auth_index), n.sources.add(a.source), n.source_hashes.add(a.source_hash), n.calls += 1, a.failed ? n.failure_calls += 1 : n.success_calls += 1, n.input_tokens += a.input_tokens, n.output_tokens += a.output_tokens, n.cached_tokens += a.cached_tokens, n.cache_read_tokens += a.cache_read_tokens, n.cache_creation_tokens += a.cache_creation_tokens, n.total_tokens += a.total_tokens, n.cost += re(a, S.modelPrices), a.latency_ms !== null && n.latencies.push(a.latency_ms), n.last_seen_ms = Math.max(n.last_seen_ms, a.timestamp_ms), n.events.push(a), e.set(s, n);
  }
  return Array.from(e.values()).map((a) => ({
    id: a.id,
    account_snapshot: a.account_snapshot,
    auth_label_snapshot: a.auth_label_snapshot,
    auth_provider_snapshot: a.auth_provider_snapshot,
    auth_indices: Array.from(a.auth_indices),
    sources: Array.from(a.sources),
    source_hashes: Array.from(a.source_hashes),
    calls: a.calls,
    success_calls: a.success_calls,
    failure_calls: a.failure_calls,
    success_rate: K(a.success_calls, a.calls),
    input_tokens: a.input_tokens,
    output_tokens: a.output_tokens,
    cached_tokens: a.cached_tokens,
    cache_read_tokens: a.cache_read_tokens,
    cache_creation_tokens: a.cache_creation_tokens,
    total_tokens: a.total_tokens,
    cost: a.cost,
    average_latency_ms: a.latencies.length > 0 ? a.latencies.reduce((s, n) => s + n, 0) / a.latencies.length : null,
    last_seen_ms: a.last_seen_ms,
    models: Ve(a.events)
  })).sort((a, s) => s.calls - a.calls || s.cost - a.cost);
}
function Fs(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t) {
    const s = ja(a), n = e.get(s) ?? {
      id: s,
      auth_file_snapshot: a.auth_file_snapshot,
      auth_index: a.auth_index,
      source: a.source,
      source_hash: a.source_hash,
      account_snapshot: a.account_snapshot,
      auth_label_snapshot: a.auth_label_snapshot,
      auth_provider_snapshot: a.auth_provider_snapshot,
      auth_account_id_snapshot: a.auth_account_id_snapshot,
      auth_project_id_snapshot: a.auth_project_id_snapshot,
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: []
    };
    n.calls += 1, a.failed ? n.failure_calls += 1 : n.success_calls += 1, n.input_tokens += a.input_tokens, n.output_tokens += a.output_tokens, n.cached_tokens += a.cached_tokens, n.cache_read_tokens += a.cache_read_tokens, n.cache_creation_tokens += a.cache_creation_tokens, n.total_tokens += a.total_tokens, n.cost += re(a, S.modelPrices), a.latency_ms !== null && n.latencies.push(a.latency_ms), n.last_seen_ms = Math.max(n.last_seen_ms, a.timestamp_ms), n.events.push(a), e.set(s, n);
  }
  return Array.from(e.values()).map((a) => ({
    id: a.id,
    auth_file_snapshot: a.auth_file_snapshot,
    auth_index: a.auth_index,
    source: a.source,
    source_hash: a.source_hash,
    account_snapshot: a.account_snapshot,
    auth_label_snapshot: a.auth_label_snapshot,
    auth_provider_snapshot: a.auth_provider_snapshot,
    ...a.auth_account_id_snapshot ? { auth_account_id_snapshot: a.auth_account_id_snapshot } : {},
    ...a.auth_project_id_snapshot ? { auth_project_id_snapshot: a.auth_project_id_snapshot } : {},
    calls: a.calls,
    success_calls: a.success_calls,
    failure_calls: a.failure_calls,
    success_rate: K(a.success_calls, a.calls),
    input_tokens: a.input_tokens,
    output_tokens: a.output_tokens,
    cached_tokens: a.cached_tokens,
    cache_read_tokens: a.cache_read_tokens,
    cache_creation_tokens: a.cache_creation_tokens,
    total_tokens: a.total_tokens,
    cost: a.cost,
    average_latency_ms: a.latencies.length > 0 ? a.latencies.reduce((s, n) => s + n, 0) / a.latencies.length : null,
    last_seen_ms: a.last_seen_ms,
    models: Ve(a.events)
  })).sort((a, s) => s.calls - a.calls || s.cost - a.cost);
}
function Ur(t, e, a, s, n) {
  const o = s === "day" ? V : Y, r = Math.floor(e / o) * o, i = Math.floor(Math.max(e, a - 1) / o) * o, l = Fs(t).slice(0, 6), c = new Set(l.map((p) => p.id)), u = /* @__PURE__ */ new Map();
  for (const p of t) {
    const h = ja(p);
    if (!c.has(h)) continue;
    const _ = Math.floor(p.timestamp_ms / o) * o, C = `${h}::${_}`, f = u.get(C) ?? [];
    f.push(p), u.set(C, f);
  }
  const d = [];
  for (const p of l)
    for (let h = r; h <= i; h += o) {
      const _ = u.get(`${p.id}::${h}`) ?? [];
      if (_.length === 0) continue;
      let C = 0, f = 0, g = 0, b = 0, x = 0, y = 0, P = 0, q = 0, L = 0, D = 0;
      const z = [];
      for (const $ of _)
        $.failed ? f += 1 : C += 1, g += $.input_tokens, b += $.output_tokens, x += $.cached_tokens, y += $.cache_read_tokens, P += $.cache_creation_tokens, q += $.reasoning_tokens, L += $.total_tokens, D += re($, S.modelPrices), $.latency_ms !== null && z.push($.latency_ms);
      d.push({
        id: p.id,
        label: p.auth_label_snapshot,
        auth_file_snapshot: p.auth_file_snapshot,
        auth_index: p.auth_index,
        source: p.source,
        source_hash: p.source_hash,
        account_snapshot: p.account_snapshot,
        auth_label_snapshot: p.auth_label_snapshot,
        auth_provider_snapshot: p.auth_provider_snapshot,
        bucket_ms: h,
        bucket_label: Us(h, s, n),
        calls: _.length,
        tokens: L,
        success: C,
        failure: f,
        input_tokens: g,
        output_tokens: b,
        cached_tokens: x,
        cache_read_tokens: y,
        cache_creation_tokens: P,
        reasoning_tokens: q,
        total_tokens: L,
        cost: D,
        average_latency_ms: z.length > 0 ? z.reduce(($, X) => $ + X, 0) / z.length : null,
        success_rate: K(C, _.length),
        failure_rate: K(f, _.length)
      });
    }
  return d;
}
function ba(t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t) {
    const s = a.api_key_hash, n = e.get(s) ?? {
      api_key_hash: s,
      auth_indices: /* @__PURE__ */ new Set(),
      sources: /* @__PURE__ */ new Set(),
      source_hashes: /* @__PURE__ */ new Set(),
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: []
    };
    n.auth_indices.add(a.auth_index), n.sources.add(a.source), n.source_hashes.add(a.source_hash), n.calls += 1, a.failed ? n.failure_calls += 1 : n.success_calls += 1, n.input_tokens += a.input_tokens, n.output_tokens += a.output_tokens, n.cached_tokens += a.cached_tokens, n.cache_read_tokens += a.cache_read_tokens, n.cache_creation_tokens += a.cache_creation_tokens, n.total_tokens += a.total_tokens, n.cost += re(a, S.modelPrices), a.latency_ms !== null && n.latencies.push(a.latency_ms), n.last_seen_ms = Math.max(n.last_seen_ms, a.timestamp_ms), n.events.push(a), e.set(s, n);
  }
  return Array.from(e.values()).map((a) => {
    const s = /* @__PURE__ */ new Map();
    for (const r of a.events) {
      const i = `${r.auth_index}::${r.source_hash}`, l = s.get(i) ?? [];
      l.push(r), s.set(i, l);
    }
    const n = Array.from(s.entries()).map(([r, i]) => {
      const l = i[0];
      let c = 0, u = 0, d = 0, p = 0, h = 0;
      const _ = [];
      for (const C of i)
        C.failed ? u += 1 : c += 1, d += C.total_tokens, p += re(C, S.modelPrices), h = Math.max(h, C.timestamp_ms), C.latency_ms !== null && _.push(C.latency_ms);
      return {
        id: r,
        account_snapshot: l.account_snapshot,
        auth_label_snapshot: l.auth_label_snapshot,
        auth_provider_snapshot: l.auth_provider_snapshot,
        auth_index: l.auth_index,
        source: l.source,
        source_hash: l.source_hash,
        calls: i.length,
        success_calls: c,
        failure_calls: u,
        success_rate: K(c, i.length),
        failure_rate: K(u, i.length),
        total_tokens: d,
        cost: p,
        average_latency_ms: _.length > 0 ? _.reduce((C, f) => C + f, 0) / _.length : null,
        last_seen_ms: h
      };
    }), o = a.events[a.events.length - 1];
    return {
      id: a.api_key_hash,
      api_key_hash: a.api_key_hash,
      account_snapshot: o?.account_snapshot,
      auth_label_snapshot: o?.auth_label_snapshot,
      auth_provider_snapshot: o?.auth_provider_snapshot,
      auth_indices: Array.from(a.auth_indices),
      sources: Array.from(a.sources),
      source_hashes: Array.from(a.source_hashes),
      calls: a.calls,
      success_calls: a.success_calls,
      failure_calls: a.failure_calls,
      success_rate: K(a.success_calls, a.calls),
      input_tokens: a.input_tokens,
      output_tokens: a.output_tokens,
      cached_tokens: a.cached_tokens,
      cache_read_tokens: a.cache_read_tokens,
      cache_creation_tokens: a.cache_creation_tokens,
      total_tokens: a.total_tokens,
      cost: a.cost,
      average_latency_ms: a.latencies.length > 0 ? a.latencies.reduce((r, i) => r + i, 0) / a.latencies.length : null,
      last_seen_ms: a.last_seen_ms,
      models: Ve(a.events),
      contexts: n
    };
  }).sort((a, s) => s.calls - a.calls || s.cost - a.cost);
}
function Wr(t, e, a, s, n) {
  const o = s === "day" ? V : Y, r = Math.floor(e / o) * o, i = Math.floor(Math.max(e, a - 1) / o) * o, l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set();
  for (const d of t) {
    c.add(d.api_key_hash);
    const p = Math.floor(d.timestamp_ms / o) * o, h = `${d.api_key_hash}::${p}`, _ = l.get(h) ?? [];
    _.push(d), l.set(h, _);
  }
  const u = [];
  for (const d of c)
    for (let p = r; p <= i; p += o) {
      const h = l.get(`${d}::${p}`) ?? [];
      if (h.length === 0) continue;
      let _ = 0, C = 0, f = 0, g = 0, b = 0, x = 0, y = 0, P = 0, q = 0, L = 0;
      const D = [];
      for (const z of h)
        z.failed ? C += 1 : _ += 1, f += z.input_tokens, g += z.output_tokens, b += z.cached_tokens, x += z.cache_read_tokens, y += z.cache_creation_tokens, P += z.reasoning_tokens, q += z.total_tokens, L += re(z, S.modelPrices), z.latency_ms !== null && D.push(z.latency_ms);
      u.push({
        api_key_hash: d,
        bucket_ms: p,
        bucket_label: Us(p, s, n),
        calls: h.length,
        tokens: q,
        success: _,
        failure: C,
        input_tokens: f,
        output_tokens: g,
        cached_tokens: b,
        cache_read_tokens: x,
        cache_creation_tokens: y,
        reasoning_tokens: P,
        total_tokens: q,
        cost: L,
        average_latency_ms: D.length > 0 ? D.reduce((z, $) => z + $, 0) / D.length : null,
        success_rate: K(_, h.length),
        failure_rate: K(C, h.length)
      });
    }
  return u;
}
function Fr(t, e) {
  const a = Pa(), s = /* @__PURE__ */ new Map();
  for (const r of t) {
    const i = Ns(r.timestamp_ms, e), l = `${i.weekday}:${i.hour}`, c = s.get(l) ?? [];
    c.push(r), s.set(l, c);
  }
  const n = (r, i, l) => {
    const c = /* @__PURE__ */ new Map();
    for (const u of r) {
      const d = l(u), p = c.get(d.key) ?? {
        key: d.key,
        ...d.label ? { label: d.label } : {},
        calls: 0,
        success: 0,
        failure: 0,
        tokens: 0,
        cost: 0
      };
      p.calls += 1, u.failed ? p.failure += 1 : p.success += 1, p.tokens += u.total_tokens, p.cost += re(u, S.modelPrices), c.set(d.key, p);
    }
    return Array.from(c.values()).sort((u, d) => d.calls - u.calls || d.cost - u.cost).slice(0, 5).map((u) => ({
      ...u,
      failure_rate: K(u.failure, u.calls),
      share: K(u.calls, i)
    }));
  }, o = [];
  for (let r = 0; r < 7; r += 1)
    for (let i = 0; i < 24; i += 1) {
      const l = s.get(`${r}:${i}`) ?? [];
      if (l.length === 0) continue;
      let c = 0, u = 0, d = 0, p = 0;
      for (const h of l)
        h.failed ? u += 1 : c += 1, d += h.total_tokens, p += re(h, S.modelPrices);
      o.push({
        weekday: r,
        hour: i,
        calls: l.length,
        success: c,
        failure: u,
        tokens: d,
        cost: p,
        failure_rate: K(u, l.length),
        model_contributors: n(l, l.length, (h) => ({
          key: h.model,
          label: h.model
        })),
        api_key_contributors: n(l, l.length, (h) => ({
          key: h.api_key_hash,
          label: a.get(h.api_key_hash)?.alias ?? h.api_key_hash.slice(0, 8)
        })),
        provider_contributors: n(l, l.length, (h) => ({
          key: h.auth_provider_snapshot,
          label: h.auth_provider_snapshot
        }))
      });
    }
  return o;
}
function ud(t) {
  const e = t.filter((o) => o.calls > 0);
  if (e.length < 3) return [];
  const a = e.reduce((o, r) => o + r.calls, 0) / e.length, s = e.reduce((o, r) => o + (r.cost ?? 0), 0) / e.length, n = [];
  for (let o = 1; o < e.length; o += 1) {
    const r = e[o], i = e[o - 1], l = [], c = a > 0 ? (r.calls - a) / a : 0, u = s > 0 ? ((r.cost ?? 0) - s) / s : 0, d = i.calls > 0 ? i.total_tokens / i.calls : 0, p = r.calls > 0 ? r.total_tokens / r.calls : 0, h = d > 0 ? (p - d) / d : 0, _ = (r.cache_hit_rate ?? 0) - (i.cache_hit_rate ?? 0), C = (r.failure_rate ?? 0) - (i.failure_rate ?? 0), f = i.p95_latency_ms && r.p95_latency_ms ? (r.p95_latency_ms - i.p95_latency_ms) / i.p95_latency_ms : 0;
    if ((r.failure_rate ?? 0) >= 0.25 && r.failure > 0 && l.push("failure_spike"), c >= 0.85 && r.calls >= 3 && l.push("request_spike"), u >= 0.85 && (r.cost ?? 0) > 0.05 && l.push("cost_spike"), f >= 0.75 && (r.p95_latency_ms ?? 0) >= 4e3 && l.push("latency_spike"), l.length === 0) continue;
    const g = l.includes("failure_spike") && (r.failure_rate ?? 0) >= 0.5 ? "high" : l.length >= 2 ? "medium" : "low";
    n.push({
      bucket_ms: r.bucket_ms,
      bucket_end_ms: r.bucket_end_ms,
      label: r.label,
      severity: g,
      metric_keys: l,
      calls: r.calls,
      total_tokens: r.total_tokens,
      cost: r.cost,
      failure_rate: r.failure_rate,
      request_change: c,
      cost_change: u,
      tokens_per_request_change: h,
      cache_hit_rate_change: _,
      failure_rate_change: C,
      latency_p95_change: f
    });
  }
  return n.slice(-6);
}
function Hr(t, e = !1) {
  const a = Pa().get(t.api_key_hash.toLowerCase());
  return {
    timestamp_ms: t.timestamp_ms,
    model: t.model,
    api_key_hash: t.api_key_hash,
    source_hash: t.source_hash,
    auth_index: t.auth_index,
    ...e ? {
      auth_label: t.auth_label_snapshot,
      account: t.account_snapshot,
      channel: t.auth_provider_snapshot,
      api_key_alias: a?.alias,
      api_key_masked: a?.maskedPreview,
      api_key_origin: a?.origin
    } : {},
    source: t.source,
    account_snapshot: t.account_snapshot,
    auth_label_snapshot: t.auth_label_snapshot,
    auth_provider_snapshot: t.auth_provider_snapshot,
    ...t.auth_account_id_snapshot ? { auth_account_id_snapshot: t.auth_account_id_snapshot } : {},
    ...t.auth_project_id_snapshot ? { auth_project_id_snapshot: t.auth_project_id_snapshot } : {},
    endpoint: t.endpoint,
    duration_ms: t.latency_ms,
    fail_status_code: t.fail_status_code,
    ...t.fail_summary ? { fail_summary: t.fail_summary } : {},
    ...t.response_metadata ? { response_metadata: t.response_metadata } : {},
    header_quota_recover_at_ms: t.header_quota_recover_at_ms ?? null,
    header_quota_used_percent: t.header_quota_used_percent ?? null,
    ...t.header_quota_plan_type ? { header_quota_plan_type: t.header_quota_plan_type } : {},
    ...t.header_error_kind ? { header_error_kind: t.header_error_kind } : {},
    ...t.header_error_code ? { header_error_code: t.header_error_code } : {},
    ...t.header_trace_id ? { header_trace_id: t.header_trace_id } : {}
  };
}
function ys(t, e, a, s) {
  const n = Math.min(Math.max(e ?? 50, 1), 200), o = [...t].sort(
    (u, d) => d.timestamp_ms - u.timestamp_ms || d.id - u.id
  ), r = typeof a == "number" && a > 0 ? o.filter((u) => u.timestamp_ms < a ? !0 : u.timestamp_ms === a && typeof s == "number" && s > 0 ? u.id < s : !1) : o, i = r.slice(0, n).map((u) => j(u)), l = r.length > n, c = i[i.length - 1];
  return {
    items: i,
    next_before_ms: c ? c.timestamp_ms : 0,
    next_before_id: c ? c.id : 0,
    has_more: l,
    total_count: t.length
  };
}
function Br(t) {
  const e = (r) => Array.from(new Set(r.map((i) => i?.trim() ?? "").filter(Boolean))).sort(), a = ka(t), s = ba(t), n = Ws(t), o = Ve(t);
  return {
    account_stats: a,
    api_key_stats: s,
    channel_share: n,
    model_stats: o,
    models: e(t.map((r) => r.model)),
    api_key_hashes: e(t.map((r) => r.api_key_hash)),
    providers: e(t.map((r) => r.auth_provider_snapshot)),
    auth_files: e(t.map((r) => r.auth_file_snapshot)),
    accounts: e(t.map((r) => r.account_snapshot)),
    account_count: a.length,
    api_key_count: s.length,
    project_ids: e(t.map((r) => r.auth_project_id_snapshot)),
    request_types: e(t.map((r) => r.endpoint)),
    header_error_kinds: e(t.map((r) => r.header_error_kind)),
    header_error_codes: e(t.map((r) => r.header_error_code)),
    header_quota_plans: e(t.map((r) => r.header_quota_plan_type)),
    header_trace_ids: e(t.map((r) => r.header_trace_id))
  };
}
function dd(t) {
  const e = typeof t.now_ms == "number" && t.now_ms > 0 ? t.now_ms : M(), a = typeof t.to_ms == "number" && t.to_ms > 0 ? t.to_ms : e, s = typeof t.from_ms == "number" && t.from_ms > 0 ? t.from_ms : a - 7 * V, n = Math.max(Y, a - s), o = t.include?.granularity, r = o === "hour" || o === "day" ? o : n <= 48 * Y ? "hour" : "day", i = S.events.filter(
    (y) => $s(y, t.filters, t.search_query, t.search_api_key_hash)
  ), l = i.filter(
    (y) => y.timestamp_ms >= s && y.timestamp_ms <= a
  ), c = t.include && Object.keys(t.include).length > 0 ? t.include : {
    summary: !0,
    summary_comparison: !0,
    timeline: !0,
    hourly_distribution: !0,
    model_share: !0,
    channel_share: !0,
    model_stats: !0,
    failure_sources: !0,
    account_stats: !0,
    credential_stats: !0,
    credential_timeline: !0,
    api_key_timeline: !0,
    api_key_stats: !0,
    filter_options: !0,
    heatmap: !0,
    anomaly_points: !0,
    task_buckets: !0,
    recent_failures: 10,
    events_page: { limit: 50 }
  }, u = c.timeline || c.anomaly_points ? Dr(l, s, a, r, t.time_zone) : void 0, d = c.model_stats || c.model_share ? Ve(l) : void 0, p = s - n, h = s, _ = c.summary_comparison ? i.filter((y) => y.timestamp_ms >= p && y.timestamp_ms < h) : [], C = c.summary_comparison ? {
    from_ms: p,
    to_ms: h,
    total_calls: _.length,
    success_calls: _.filter((y) => !y.failed).length,
    failure_calls: _.filter((y) => y.failed).length,
    success_rate: K(
      _.filter((y) => !y.failed).length,
      _.length
    ),
    total_tokens: _.reduce((y, P) => y + P.total_tokens, 0),
    total_cost: _.reduce((y, P) => y + re(P, S.modelPrices), 0)
  } : void 0, f = c.hourly_distribution ? Array.from({ length: 24 }, (y, P) => {
    const q = l.filter(
      (L) => Ns(L.timestamp_ms, t.time_zone).hour === P
    );
    return {
      hour: P,
      calls: q.length,
      tokens: q.reduce((L, D) => L + D.total_tokens, 0)
    };
  }) : void 0, g = typeof c.recent_failures == "number" && c.recent_failures > 0 ? c.recent_failures : 0, b = c.drilldown_preview ? i.filter(
    (y) => y.timestamp_ms >= c.drilldown_preview.from_ms && y.timestamp_ms <= c.drilldown_preview.to_ms
  ) : [], x = {
    generated_at_ms: e,
    granularity: r,
    coverage: {
      scope: "requested_range",
      mode: "raw_events",
      raw_complete: !0,
      core_aggregate_used: !1,
      raw_event_count: l.length,
      raw_deleted_event_count: 0,
      min_deleted_timestamp_ms: 0,
      max_deleted_timestamp_ms: 0,
      comparison_raw_event_count: _.length,
      comparison_incomplete: !1,
      incomplete: !1,
      fidelity_limitations: []
    }
  };
  return c.summary && (x.summary = Lt(l, s, a, e)), C && (x.summary_comparison = C), c.timeline && u && (x.timeline = u), f && (x.hourly_distribution = f), c.heatmap && (x.heatmap = Fr(l, t.time_zone)), c.anomaly_points && u && (x.anomaly_points = ud(u)), c.model_share && d && (x.model_share = d.map((y) => ({
    model: y.model,
    calls: y.calls,
    tokens: y.total_tokens,
    cost: y.cost
  }))), c.model_stats && d && (x.model_stats = d), c.channel_share && (x.channel_share = Ws(l)), c.failure_sources && (x.failure_sources = Nr(l, 20)), c.account_stats && (x.account_stats = ka(l)), c.credential_stats && (x.credential_stats = Fs(l)), c.credential_timeline && (x.credential_timeline = Ur(
    l,
    s,
    a,
    r,
    t.time_zone
  )), c.api_key_timeline && (x.api_key_timeline = Wr(
    l,
    s,
    a,
    r,
    t.time_zone
  )), c.api_key_stats && (x.api_key_stats = ba(l)), (c.filter_options || c.filter_selectors) && (x.filter_options = Br(i)), c.task_buckets && (x.task_buckets = $r(l, 5, 100)), g > 0 && (x.recent_failures = [...l].filter((y) => y.failed).sort((y, P) => P.timestamp_ms - y.timestamp_ms).slice(0, g).map((y) => Hr(y, !1))), c.events_page && (x.events = ys(
    l,
    c.events_page.limit,
    c.events_page.before_ms,
    c.events_page.before_id
  )), c.drilldown_preview && (x.drilldown_preview = ys(
    b,
    c.drilldown_preview.limit ?? 50
  )), x;
}
function hd(t) {
  const e = Number(t.searchParams.get("now_ms")), a = Number.isFinite(e) && e > 0 ? e : M(), s = Number(t.searchParams.get("today_start_ms")), n = new Date(a);
  n.setHours(0, 0, 0, 0);
  const o = Number.isFinite(s) && s > 0 ? s : n.getTime(), r = Number(t.searchParams.get("top_models")), i = Number.isFinite(r) && r > 0 ? r : 5, l = Number(t.searchParams.get("recent_failures")), c = Number.isFinite(l) && l > 0 ? l : 8, u = S.events.filter(
    (E) => E.timestamp_ms >= o && E.timestamp_ms <= a
  ), d = a - Or, p = S.events.filter(
    (E) => E.timestamp_ms >= d && E.timestamp_ms <= a
  ), h = Lt(u, o, a, a), _ = Ve(u), C = _.slice(0, i).map((E) => ({
    model: E.model,
    calls: E.calls,
    tokens: E.total_tokens,
    cost: E.cost,
    success_rate: E.success_rate
  })), f = _.reduce((E, G) => Math.max(E, G.cost), 0), g = [..._].sort((E, G) => G.cost - E.cost || G.calls - E.calls).slice(0, i).map((E) => ({
    model: E.model,
    calls: E.calls,
    tokens: E.total_tokens,
    cost: E.cost,
    success_rate: E.success_rate,
    cost_share: f > 0 ? E.cost / f : 0
  })), b = Array.from({ length: 24 }, (E, G) => {
    const ue = o + G * Y, fe = u.filter(
      (_e) => _e.timestamp_ms >= ue && _e.timestamp_ms < ue + Y
    ), Le = fe.filter((_e) => !_e.failed).length, Bt = fe.filter((_e) => _e.failed).length, Ta = fe.reduce((_e, ke) => _e + ke.total_tokens, 0);
    return {
      bucket_ms: ue,
      calls: fe.length,
      tokens: Ta,
      success: Le,
      failure: Bt,
      failure_rate: K(Bt, fe.length)
    };
  }), x = b.reduce((E, G) => Math.max(E, G.calls), 0), y = b.reduce((E, G) => Math.max(E, G.tokens), 0), P = b.map((E) => ({
    ...E,
    calls_share: K(E.calls, x),
    tokens_share: K(E.tokens, y)
  })), q = P.map((E, G) => ({
    hour_index: G,
    bucket_ms: E.bucket_ms,
    calls: E.calls,
    tokens: E.tokens,
    intensity: Math.max(E.calls_share, E.tokens_share)
  })), L = Array.from({ length: sd }, (E, G) => {
    const ue = o + G * ra, fe = ue > a, Le = fe ? [] : u.filter(
      (ke) => ke.timestamp_ms >= ue && ke.timestamp_ms < ue + ra
    ), Bt = Le.filter((ke) => !ke.failed).length, Ta = Le.filter((ke) => ke.failed).length, _e = Le.reduce((ke, Jr) => ke + Jr.total_tokens, 0);
    return {
      bucket_ms: ue,
      calls: Le.length,
      tokens: _e,
      success: Bt,
      failure: Ta,
      isFuture: fe
    };
  }), D = L.reduce((E, G) => Math.max(E, G.calls), 0), z = L.map((E) => {
    const G = K(E.failure, E.calls), ue = E.isFuture ? "future" : E.calls === 0 ? "empty" : G >= 0.1 ? "bad" : G > 0 ? "warn" : "good";
    return {
      bucket_ms: E.bucket_ms,
      calls: E.calls,
      tokens: E.tokens,
      success: E.success,
      failure: E.failure,
      success_rate: K(E.success, E.calls),
      failure_rate: G,
      tone: ue,
      intensity: K(E.calls, D),
      future: E.isFuture
    };
  }), $ = z.reduce((E, G) => E + G.calls, 0), X = z.reduce((E, G) => E + G.success, 0), H = z.reduce((E, G) => E + G.failure, 0), Z = h.cached_tokens + h.cache_read_tokens + h.cache_creation_tokens, he = Math.max(0, h.input_tokens - Z), J = he + Z + h.output_tokens + h.reasoning_tokens, Ht = [
    { key: "input", tokens: he, share: K(he, J) },
    { key: "cached", tokens: Z, share: K(Z, J) },
    {
      key: "output",
      tokens: h.output_tokens,
      share: K(h.output_tokens, J)
    },
    {
      key: "reasoning",
      tokens: h.reasoning_tokens,
      share: K(h.reasoning_tokens, J)
    }
  ], at = Ws(u).slice(0, 6).map((E) => {
    const G = K(E.success, E.calls), ue = K(E.failure, E.calls), fe = E.average_latency_ms ?? 0, Le = G < 0.85 || E.failure >= 5 || fe >= 3e4 ? "bad" : G < 0.95 || E.failure > 0 || fe >= 15e3 ? "warn" : "good";
    return {
      auth_index: E.auth_index,
      auth_label: E.auth_label_snapshot,
      account: E.account_snapshot,
      channel: E.auth_provider_snapshot,
      source: E.source,
      account_snapshot: E.account_snapshot,
      auth_label_snapshot: E.auth_label_snapshot,
      auth_provider_snapshot: E.auth_provider_snapshot,
      calls: E.calls,
      failures: E.failure,
      failure_rate: ue,
      success_rate: G,
      tokens: E.tokens,
      cost: E.cost,
      average_latency_ms: E.average_latency_ms,
      tone: Le
    };
  }), st = Nr(u, 5).map((E) => {
    const G = K(E.failure, E.calls), ue = G >= 0.5 || E.failure >= 5 ? "bad" : "warn";
    return {
      source_hash: E.source_hash,
      auth_index: E.auth_index,
      auth_label: E.auth_label_snapshot,
      account: E.account_snapshot,
      channel: E.auth_provider_snapshot,
      source: E.source,
      account_snapshot: E.account_snapshot,
      auth_label_snapshot: E.auth_label_snapshot,
      auth_provider_snapshot: E.auth_provider_snapshot,
      calls: E.calls,
      failures: E.failure,
      failure_rate: G,
      last_seen_ms: E.last_seen_ms,
      average_latency_ms: E.average_latency_ms,
      tone: ue
    };
  }), nt = [...u].filter((E) => E.failed).sort((E, G) => G.timestamp_ms - E.timestamp_ms).slice(0, c).map((E) => Hr(E, !0)), yt = p.reduce((E, G) => E + G.total_tokens, 0);
  return {
    generated_at_ms: a,
    window: {
      today_start_ms: o,
      now_ms: a,
      rolling_30m_start_ms: d
    },
    today: {
      total_calls: h.total_calls,
      success_calls: h.success_calls,
      failure_calls: h.failure_calls,
      success_rate: h.success_rate,
      input_tokens: h.input_tokens,
      output_tokens: h.output_tokens,
      cached_tokens: h.cached_tokens,
      cache_read_tokens: h.cache_read_tokens,
      cache_creation_tokens: h.cache_creation_tokens,
      reasoning_tokens: h.reasoning_tokens,
      total_tokens: h.total_tokens,
      total_cost: h.total_cost,
      average_latency_ms: h.average_latency_ms,
      zero_token_calls: h.zero_token_calls
    },
    rolling_30m: {
      rpm: p.length / Nt,
      tpm: yt / Nt,
      total_calls: p.length,
      total_tokens: yt
    },
    top_models_today: C,
    model_cost_rank: g,
    traffic_timeline: P,
    hourly_activity: q,
    today_request_health_timeline: {
      from_ms: o,
      to_ms: o + V,
      bucket_ms: ra,
      success_calls: X,
      failure_calls: H,
      total_calls: $,
      success_rate: K(X, $),
      points: z
    },
    token_mix: Ht,
    channel_health: at,
    failure_sources: st,
    recent_failures: nt
  };
}
function ro(t, e) {
  return !!(e.auth_index && t.auth_index === e.auth_index || e.auth_file_snapshot && t.auth_file_snapshot === e.auth_file_snapshot || e.source && t.source === e.source || e.auth_account_id_snapshot && t.auth_account_id_snapshot === e.auth_account_id_snapshot && (!e.auth_provider_snapshot || t.auth_provider_snapshot === e.auth_provider_snapshot) || e.account_snapshot && t.account_snapshot === e.account_snapshot && (!e.auth_provider_snapshot || t.auth_provider_snapshot === e.auth_provider_snapshot));
}
function ge(t) {
  const e = M(), a = (t.searchParams.get("range") ?? "").trim().toLowerCase(), s = Number(t.searchParams.get("days")), n = Number(t.searchParams.get("start") ?? t.searchParams.get("from_ms")), o = Number(t.searchParams.get("end") ?? t.searchParams.get("to_ms")), r = (t.searchParams.get("granularity") ?? "").trim().toLowerCase(), i = (t.searchParams.get("model") ?? "").trim(), l = (t.searchParams.get("provider") ?? "").trim(), c = (t.searchParams.get("apiKey") ?? t.searchParams.get("api_key") ?? t.searchParams.get("api_key_hash") ?? "").trim();
  let u = Number.isFinite(o) && o > 0 ? o : e, d;
  if (Number.isFinite(n) && n > 0)
    d = n;
  else if (Number.isFinite(s) && s > 0)
    d = u - s * V;
  else if (a === "today") {
    const C = new Date(e);
    C.setHours(0, 0, 0, 0), d = C.getTime();
  } else if (a === "yesterday") {
    const C = new Date(e);
    C.setHours(0, 0, 0, 0), u = C.getTime(), d = u - V;
  } else a === "24h" ? d = u - V : a === "7d" ? d = u - 7 * V : d = u - 30 * V;
  const p = {};
  i && (p.models = [i]), l && (p.providers = [l]), c && (p.api_key_hashes = [c]);
  const h = S.events.filter(
    (C) => C.timestamp_ms >= d && C.timestamp_ms <= u && $s(C, p)
  ), _ = r === "hour" || r === "day" ? r : u - d <= 48 * Y ? "hour" : "day";
  return { events: h, fromMs: d, toMs: u, granularity: _ };
}
function pd(t, e, a) {
  const s = {}, n = {}, o = {}, r = {}, i = typeof a == "number" && a > 0 ? a : M(), l = typeof e == "number" && e > 0 ? Math.max(1, Math.min(90, Math.ceil((i - e) / V))) : 30;
  for (const h of Pr(l, i))
    s[h] = 0, n[h] = 0;
  for (let h = 0; h < 24; h += 1) {
    const _ = String(h).padStart(2, "0");
    o[_] = 0, r[_] = 0;
  }
  const c = {};
  let u = 0, d = 0, p = 0;
  for (const h of t) {
    h.failed ? d += 1 : u += 1, p += h.total_tokens;
    const _ = new Date(h.timestamp_ms), C = Ar(_), f = String(_.getHours()).padStart(2, "0");
    s[C] = (s[C] ?? 0) + 1, n[C] = (n[C] ?? 0) + h.total_tokens, o[f] = (o[f] ?? 0) + 1, r[f] = (r[f] ?? 0) + h.total_tokens;
    const g = h.auth_provider_snapshot, b = c[g] ??= {
      total_requests: 0,
      total_tokens: 0,
      models: {}
    };
    b.total_requests += 1, b.total_tokens += h.total_tokens;
    const x = b.models[h.model] ??= {
      total_requests: 0,
      total_tokens: 0,
      details: []
    };
    x.total_requests += 1, x.total_tokens += h.total_tokens, x.details.push({
      id: h.id,
      timestamp: new Date(h.timestamp_ms).toISOString(),
      timestamp_ms: h.timestamp_ms,
      source: h.source,
      source_hash: h.source_hash,
      api_key_hash: h.api_key_hash,
      auth_index: h.auth_index,
      account_snapshot: h.account_snapshot,
      auth_label_snapshot: h.auth_label_snapshot,
      auth_file_snapshot: h.auth_file_snapshot,
      auth_provider_snapshot: h.auth_provider_snapshot,
      endpoint: h.endpoint,
      failed: h.failed,
      fail_status_code: h.fail_status_code,
      fail_summary: h.fail_summary,
      latency_ms: h.latency_ms,
      ttft_ms: h.ttft_ms,
      tokens: {
        input_tokens: h.input_tokens,
        output_tokens: h.output_tokens,
        reasoning_tokens: h.reasoning_tokens,
        cached_tokens: h.cached_tokens,
        cache_read_tokens: h.cache_read_tokens,
        cache_creation_tokens: h.cache_creation_tokens,
        total_tokens: h.total_tokens
      }
    });
  }
  return {
    failed_requests: d,
    usage: {
      total_requests: t.length,
      success_count: u,
      failure_count: d,
      total_tokens: p,
      requests_by_day: s,
      tokens_by_day: n,
      requests_by_hour: o,
      tokens_by_hour: r,
      apis: c
    }
  };
}
function io() {
  const t = S.events.length, e = t > 0 ? Math.min(...S.events.map((r) => r.timestamp_ms)) : 0, a = t > 0 ? Math.max(...S.events.map((r) => r.timestamp_ms)) : 0, s = t > 0 ? Math.max(...S.events.map((r) => r.id)) : 0, n = S.archives.find(
    (r) => ["previewed", "archiving", "verifying", "deleting"].includes(r.run.status)
  ), o = Math.max(1048576, t * 2140 + 42e4);
  return {
    raw_event_count: t,
    raw_min_timestamp_ms: e,
    raw_max_timestamp_ms: a,
    raw_archived_event_count: S.archivedEventCount,
    raw_deleted_event_count: S.deletedEventCount,
    ...n ? {
      active_run: j(n.run),
      active_lock: {
        run_id: n.run.id,
        operation: n.run.status,
        acquired_at_ms: n.run.started_at_ms ?? n.run.created_at_ms,
        updated_at_ms: n.run.updated_at_ms
      }
    } : {},
    migration: {
      name: "usage_cache_accounting_v2",
      status: "completed",
      last_event_id: s,
      target_event_id: s,
      processed_rows: t,
      changed_rows: Math.round(t * 0.42),
      updated_at_ms: S.migrationUpdatedAtMs
    },
    hourly_aggregate: {
      name: "usage_hourly_rollup_v2",
      schema_version: 2,
      status: "ready",
      coverage_event_id: s,
      target_event_id: s,
      updated_at_ms: S.aggregateRebuiltAtMs
    },
    readiness: {
      migration_ready: !0,
      hourly_aggregate_ready: !0,
      archive_delete_enabled: !0
    },
    migration_coverage: {
      status: "completed",
      watermark_event_id: s,
      target_event_id: s,
      complete: !0
    },
    hourly_aggregate_coverage: {
      status: "ready",
      watermark_event_id: s,
      target_event_id: s,
      complete: !0
    },
    storage: {
      page_size: 4096,
      page_count: Math.ceil(o / 4096),
      freelist_count: Math.max(12, Math.floor(S.deletedEventCount / 4)),
      reclaimable_bytes: Math.max(49152, S.deletedEventCount * 1120),
      database_bytes: o,
      wal_bytes: 163840,
      shm_bytes: 32768,
      total_bytes: o + 196608
    },
    compact_requires_stopped_server: !0
  };
}
function je(t) {
  return {
    id: t.id,
    filename: t.filename,
    status: t.status,
    size_bytes: t.size_bytes,
    received_bytes: t.received_bytes,
    received_prefix_sha256: t.received_prefix_sha256,
    chunk_size_bytes: t.chunk_size_bytes,
    created_at_ms: t.created_at_ms,
    updated_at_ms: t.updated_at_ms,
    expires_at_ms: t.expires_at_ms,
    retryable: t.retryable,
    has_error: t.has_error,
    ...t.error ? { error: t.error } : {},
    ...t.error_code ? { error_code: t.error_code } : {},
    ...t.result ? { result: j(t.result) } : {}
  };
}
function co(t) {
  const e = new Set(S.events.map((c) => c.event_hash)), a = M();
  let s = 0, n = 0, o = 0, r = "jsonl";
  const i = t.trim();
  if (!i)
    return { format: "jsonl", added: 0, skipped: 0, total: 0, failed: 0, unsupported: 0, warnings: [] };
  const l = (c) => {
    const u = typeof c.model == "string" && c.model.trim() ? c.model.trim() : "claude-sonnet-4-5", d = typeof c.timestamp_ms == "number" && c.timestamp_ms > 0 ? c.timestamp_ms : typeof c.timestamp == "string" && !Number.isNaN(Date.parse(c.timestamp)) ? Date.parse(c.timestamp) : a - s * 5e3, p = typeof c.event_hash == "string" && c.event_hash.trim() ? c.event_hash.trim() : ee(`imported:${u}:${d}:${s}:${n}`);
    if (e.has(p)) {
      n += 1;
      return;
    }
    e.add(p);
    const h = ya[s % ya.length], _ = Ut[s % Ut.length], C = c.tokens && typeof c.tokens == "object" ? c.tokens : c, f = Math.max(0, Number(C.input_tokens ?? 4200) || 4200), g = Math.max(0, Number(C.output_tokens ?? 680) || 680), b = Math.max(0, Number(C.cached_tokens ?? 0) || 0), x = Math.max(0, Number(C.cache_read_tokens ?? 0) || 0), y = Math.max(0, Number(C.cache_creation_tokens ?? 0) || 0), P = Math.max(0, Number(C.reasoning_tokens ?? 0) || 0), q = Math.max(
      f + g + P,
      Number(C.total_tokens ?? 0) || 0
    ), L = S.nextEventId;
    S.nextEventId += 1;
    const D = !!c.failed, z = {
      id: L,
      request_id: typeof c.request_id == "string" && c.request_id.trim() ? c.request_id.trim() : `req_import_${L.toString(16).padStart(4, "0")}`,
      event_hash: p,
      timestamp_ms: d,
      model: u,
      analytics_model: u,
      requested_model: u,
      resolved_model: u,
      endpoint: typeof c.endpoint == "string" && c.endpoint.trim() ? c.endpoint.trim() : h.endpoint,
      method: "POST",
      path: h.endpoint,
      client_ip: "198.51.100.42",
      user_agent: h.userAgent,
      auth_index: typeof c.auth_index == "string" && c.auth_index.trim() ? c.auth_index.trim() : h.authIndex,
      source: typeof c.source == "string" && c.source.trim() ? c.source.trim() : h.authFile,
      source_hash: ee(h.authFile),
      api_key_hash: typeof c.api_key_hash == "string" && c.api_key_hash.trim() ? c.api_key_hash.trim() : _.apiKeyHash,
      account_snapshot: typeof c.account_snapshot == "string" && c.account_snapshot.trim() ? c.account_snapshot.trim() : h.account,
      auth_label_snapshot: h.label,
      auth_file_snapshot: h.authFile,
      auth_provider_snapshot: typeof c.auth_provider_snapshot == "string" && c.auth_provider_snapshot.trim() ? c.auth_provider_snapshot.trim() : h.provider,
      executor_type: h.executorType,
      input_tokens: f,
      output_tokens: g,
      cached_tokens: b,
      cache_read_tokens: x,
      cache_creation_tokens: y,
      reasoning_tokens: P,
      total_tokens: q,
      latency_ms: typeof c.latency_ms == "number" ? c.latency_ms : 1640,
      ttft_ms: D ? null : 360,
      failed: D,
      fail_status_code: D ? 502 : null,
      header_trace_id: `req_import_${L.toString(16).padStart(4, "0")}`
    };
    S.events.push(z), s += 1;
  };
  if (i.startsWith("{") && !i.includes(`
`))
    try {
      const c = JSON.parse(i), u = c.usage && typeof c.usage == "object" ? c.usage : c;
      if (u.apis && typeof u.apis == "object") {
        r = "cpa-export";
        const d = u.apis;
        for (const [p, h] of Object.entries(d)) {
          const _ = h?.models && typeof h.models == "object" ? h.models : {};
          for (const [C, f] of Object.entries(_)) {
            const g = Array.isArray(f?.details) ? f.details : [];
            for (const b of g)
              b && typeof b == "object" && l({
                ...b,
                model: C,
                auth_provider_snapshot: p
              });
          }
        }
      } else
        l(c);
    } catch {
      o += 1;
    }
  else {
    const c = i.split(/\r?\n/);
    for (const u of c) {
      const d = u.trim();
      if (d)
        try {
          const p = JSON.parse(d);
          l(p);
        } catch {
          o += 1;
        }
    }
  }
  return {
    format: r,
    added: s,
    skipped: n,
    total: s + n + o,
    failed: o,
    unsupported: 0,
    warnings: []
  };
}
function md() {
  const t = M(), e = 10 * oe, a = Math.floor(t / e) * e, s = Array.from(
    { length: 20 },
    (o, r) => a - (19 - r) * e
  ), n = {};
  for (const o of ya) {
    const r = n[o.provider] ??= {}, i = S.events.filter((p) => p.auth_index === o.authIndex), l = i.filter((p) => !p.failed).length, c = i.filter((p) => p.failed).length, u = s.map((p) => {
      const h = p + e, _ = i.filter(
        (b) => b.timestamp_ms >= p && b.timestamp_ms < h
      ), C = new Date(p), f = new Date(h), g = (b) => `${String(b.getHours()).padStart(2, "0")}:${String(b.getMinutes()).padStart(2, "0")}`;
      return {
        time: `${g(C)}-${g(f)}`,
        bucket_start_ms: p,
        success: _.filter((b) => !b.failed).length,
        failed: _.filter((b) => b.failed).length
      };
    }), d = {
      success: l,
      failed: c,
      recent_requests: u
    };
    r[o.authIndex] = d, r[o.authFile] = d;
  }
  return n;
}
function W(t, e, a) {
  const s = e.startsWith("/") ? e : `/${e}`, n = [k[t](A(s), a)];
  return !s.endsWith("/") && !s.includes("*") && n.push(k[t](A(`${s}/`), a)), n;
}
function F(t) {
  return async (e) => {
    const a = v(e.request);
    return a || t(e);
  };
}
function fd() {
  return [
    // =========================================================================
    // 1. Dashboard
    // =========================================================================
    ...W(
      "get",
      "/v0/management/dashboard/summary",
      F(({ request: t }) => {
        const e = new URL(t.url);
        return m(hd(e));
      })
    ),
    // =========================================================================
    // 2. Monitoring Center
    // =========================================================================
    ...W(
      "post",
      "/v0/management/monitoring/analytics",
      F(async ({ request: t }) => {
        const e = await U(
          t
        );
        return m(dd(e));
      })
    ),
    ...W(
      "get",
      "/v0/management/monitoring/overview",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e);
        return m({
          generated_at_ms: M(),
          granularity: o,
          summary: Lt(a, s, n, M()),
          account_stats: ka(a),
          api_key_stats: ba(a),
          model_stats: Ve(a)
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/monitoring/summary",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e);
        return m({
          generated_at_ms: M(),
          granularity: o,
          summary: Lt(a, s, n, M())
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/monitoring/events",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a } = ge(e), s = (e.searchParams.get("status") ?? "").trim().toLowerCase(), n = e.searchParams.get("failed_only") === "true" || s === "failed" || s === "error", o = s === "success" || s === "ok", r = (e.searchParams.get("credential") ?? e.searchParams.get("auth_file") ?? "").trim(), i = (e.searchParams.get("q") ?? e.searchParams.get("search") ?? e.searchParams.get("search_query") ?? "").trim(), l = Number(e.searchParams.get("limit")), c = Number(e.searchParams.get("before_ms")), u = Number(e.searchParams.get("before_id")), d = a.filter((p) => n && !p.failed || o && p.failed || r && p.auth_file_snapshot !== r && p.auth_index !== r && ja(p) !== r ? !1 : $s(p, void 0, i));
        return m(
          ys(
            d,
            Number.isFinite(l) && l > 0 ? l : 50,
            Number.isFinite(c) && c > 0 ? c : null,
            Number.isFinite(u) && u > 0 ? u : null
          )
        );
      })
    ),
    ...W(
      "get",
      "/v0/management/monitoring/events/:id",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id.trim() : "", a = Number(e), s = S.events.find(
          (n) => Number.isInteger(a) && a > 0 && n.id === a || n.event_hash === e || n.request_id === e
        );
        return s ? m({
          item: {
            ...j(s),
            estimated_cost_usd: re(s, S.modelPrices)
          }
        }) : O(404, "not_found", `Monitoring event ${e} not found`);
      })
    ),
    ...W(
      "get",
      "/v0/management/monitoring/header-snapshots",
      F(({ request: t }) => {
        const e = new URL(t.url), a = M(), s = Number(e.searchParams.get("days")), n = Number.isFinite(s) && s > 0 ? Math.min(s, 90) : 14, o = Number(e.searchParams.get("limit")), r = Number.isFinite(o) && o > 0 ? Math.min(o, 500) : 200, i = a - n * V, l = [...S.events].filter((c) => c.timestamp_ms >= i && c.response_metadata).sort((c, u) => u.timestamp_ms - c.timestamp_ms).slice(0, r).map((c) => ({
          event_hash: c.event_hash,
          timestamp_ms: c.timestamp_ms,
          model: c.model,
          analytics_model: c.analytics_model,
          requested_model: c.requested_model,
          resolved_model: c.resolved_model,
          auth_file_snapshot: c.auth_file_snapshot,
          auth_index: c.auth_index,
          account_snapshot: c.account_snapshot,
          auth_label_snapshot: c.auth_label_snapshot,
          auth_provider_snapshot: c.auth_provider_snapshot,
          ...c.auth_account_id_snapshot ? { auth_account_id_snapshot: c.auth_account_id_snapshot } : {},
          ...c.auth_project_id_snapshot ? { auth_project_id_snapshot: c.auth_project_id_snapshot } : {},
          source: c.source,
          source_hash: c.source_hash,
          response_metadata: j(c.response_metadata),
          header_quota_recover_at_ms: c.header_quota_recover_at_ms ?? null,
          header_quota_used_percent: c.header_quota_used_percent ?? null,
          ...c.header_quota_plan_type ? { header_quota_plan_type: c.header_quota_plan_type } : {},
          ...c.header_error_kind ? { header_error_kind: c.header_error_kind } : {},
          ...c.header_error_code ? { header_error_code: c.header_error_code } : {},
          ...c.header_trace_id ? { header_trace_id: c.header_trace_id } : {}
        }));
        return m({
          generated_at_ms: a,
          from_ms: i,
          to_ms: a,
          items: l
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/monitoring/account-history",
      F(async ({ request: t }) => {
        const e = await U(t), a = M(), s = S.events[S.events.length - 1]?.id ?? 0, n = 5 * oe, o = 12, i = Math.floor(a / n) * n - (o - 1) * n, l = (e.accounts ?? []).map((c) => {
          const u = S.events.filter((b) => ro(b, c)).sort((b, x) => b.timestamp_ms - x.timestamp_ms), d = u.filter((b) => !b.failed).length, p = u.filter((b) => b.failed).length, h = u.reduce((b, x) => b + x.total_tokens, 0), _ = u.reduce(
            (b, x) => b + re(x, S.modelPrices),
            0
          ), C = Array.from({ length: o }, (b, x) => {
            const y = i + x * n, P = u.filter(
              (L) => L.timestamp_ms >= y && L.timestamp_ms < y + n
            ), q = new Date(y);
            return {
              time: `${String(q.getHours()).padStart(2, "0")}:${String(q.getMinutes()).padStart(2, "0")}`,
              bucket_start_ms: y,
              success: P.filter((L) => !L.failed).length,
              failed: P.filter((L) => L.failed).length
            };
          }), f = [...u].slice(-8).reverse().map((b) => ({
            timestamp_ms: b.timestamp_ms,
            failed: b.failed,
            fail_status_code: b.fail_status_code,
            ...b.fail_summary ? { fail_summary: b.fail_summary } : {},
            ...b.header_error_kind ? { header_error_kind: b.header_error_kind } : {},
            ...b.header_error_code ? { header_error_code: b.header_error_code } : {},
            ...b.header_trace_id ? { header_trace_id: b.header_trace_id } : {}
          })), g = u.length > 0;
          return {
            row_key: c.row_key,
            account_key: c.account_key || c.auth_index || c.row_key,
            generated_at_ms: a,
            matched: g,
            total_requests: u.length,
            success_calls: d,
            failure_calls: p,
            total_tokens: h,
            total_cost: g ? _ : null,
            success_rate: g ? K(d, u.length) : null,
            first_seen_ms: g ? u[0].timestamp_ms : null,
            last_seen_ms: g ? u[u.length - 1].timestamp_ms : null,
            latest_request: f[0] ?? null,
            recent_requests: f,
            recent_buckets: C,
            sync_status: g ? "ready" : "empty"
          };
        });
        return m({
          generated_at_ms: a,
          checkpoint: {
            last_event_id: s,
            latest_id: s,
            pending: !1,
            processed: 0
          },
          items: l
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/monitoring/account-window-usage",
      F(async ({ request: t }) => {
        const e = await U(t), a = M(), s = (e.windows ?? []).map((n) => {
          const o = n.model_scope?.kind === "models" && Array.isArray(n.model_scope.models) ? new Set(n.model_scope.models.map((p) => p.toLowerCase())) : null, r = S.events.filter((p) => !(p.timestamp_ms < n.from_ms || p.timestamp_ms > n.to_ms || !ro(p, n) || o && !o.has(p.model.toLowerCase()))), i = r.filter((p) => !p.failed).length, l = r.filter((p) => p.failed).length, c = r.reduce((p, h) => p + h.total_tokens, 0), u = r.reduce(
            (p, h) => p + re(h, S.modelPrices),
            0
          ), d = r.length > 0;
          return {
            ...n.request_key ? { request_key: n.request_key } : {},
            row_key: n.row_key,
            ...n.window_key ? { window_key: n.window_key } : {},
            ...n.provider_window_id ? { provider_window_id: n.provider_window_id } : {},
            ...n.period ? { period: n.period } : {},
            from_ms: n.from_ms,
            to_ms: n.to_ms,
            matched: d,
            total_requests: r.length,
            success_calls: i,
            failure_calls: l,
            total_tokens: c,
            total_cost: u,
            success_rate: d ? K(i, r.length) : null,
            last_seen_ms: d ? r[r.length - 1].timestamp_ms : null,
            sync_status: d ? "ready" : "empty",
            scope_match_status: d ? "complete" : "unmatched"
          };
        });
        return m({
          generated_at_ms: a,
          items: s
        });
      })
    ),
    // =========================================================================
    // 3. Account Action Candidates
    // =========================================================================
    ...W(
      "get",
      "/v0/management/account-action-candidates",
      F(({ request: t }) => {
        const e = new URL(t.url), a = (e.searchParams.get("status") ?? "pending").trim().toLowerCase(), s = (e.searchParams.get("provider") ?? "").trim().toLowerCase(), n = (e.searchParams.get("action_type") ?? "").trim().toLowerCase(), o = Number(e.searchParams.get("limit")), r = Number(e.searchParams.get("offset")), i = Number.isFinite(o) && o > 0 ? o : 100, l = Number.isFinite(r) && r >= 0 ? r : 0, c = S.candidates.filter((d) => !(a && a !== "all" && d.status.toLowerCase() !== a || s && (d.provider ?? "").toLowerCase() !== s || n && d.actionType.toLowerCase() !== n)), u = S.candidates.filter((d) => d.status === "pending").length;
        return m({
          items: j(c.slice(l, l + i)),
          pendingCount: u,
          total: c.length
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/account-action-candidates/summary",
      F(() => {
        const t = S.candidates.filter((o) => o.status === "pending").length, e = S.candidates.filter((o) => o.status === "ignored").length, a = S.candidates.filter((o) => o.status === "resolved").length, s = S.candidates.filter((o) => o.status === "deleted").length, n = S.candidates.filter(
          (o) => o.status === "disabled" || !!o.autoDisabledAtMs
        ).length;
        return m({
          total: S.candidates.length,
          pendingCount: t,
          pending_count: t,
          ignoredCount: e,
          resolvedCount: a,
          deletedCount: s,
          disabledCount: n
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/account-action-candidates/batch",
      F(async ({ request: t }) => {
        const e = await U(t), a = Array.isArray(e.ids) ? new Set(e.ids.map(Number)) : /* @__PURE__ */ new Set(), s = e.action ?? "resolve", n = M(), o = [];
        for (const i of S.candidates)
          a.has(i.id) && (s === "ignore" ? i.status = "ignored" : s === "resolve" ? i.status = "resolved" : s === "enable" ? (i.status = "resolved", delete i.autoDisabledAtMs) : s === "disable" ? (i.status = "disabled", i.autoDisabledAtMs = n) : s === "restore" ? (i.status = "pending", delete i.autoDisabledAtMs) : s === "delete" && (i.status = "deleted"), i.updatedAtMs = n, o.push(j(i)));
        const r = S.candidates.filter((i) => i.status === "pending").length;
        return m({ items: o, pendingCount: r });
      })
    ),
    ...W(
      "post",
      "/v0/management/account-action-candidates/:id/:action",
      F(({ params: t }) => {
        const e = Number(typeof t.id == "string" ? t.id : ""), a = typeof t.action == "string" ? t.action.trim().toLowerCase() : "", s = S.candidates.find((o) => o.id === e);
        if (!s)
          return O(404, "not_found", `Account action candidate ${e} not found`);
        const n = M();
        switch (a) {
          case "ignore":
            s.status = "ignored";
            break;
          case "resolve":
            s.status = "resolved";
            break;
          case "enable":
            s.status = "resolved", delete s.autoDisabledAtMs;
            break;
          case "disable":
            s.status = "disabled", s.autoDisabledAtMs = n;
            break;
          case "restore":
            s.status = "pending", delete s.autoDisabledAtMs;
            break;
          default:
            return O(405, "method_not_allowed", `Unsupported candidate action: ${a}`);
        }
        return s.updatedAtMs = n, m({ item: j(s) });
      })
    ),
    ...W(
      "patch",
      "/v0/management/account-action-candidates/:id",
      F(async ({ params: t, request: e }) => {
        const a = Number(typeof t.id == "string" ? t.id : ""), s = S.candidates.find((o) => o.id === a);
        if (!s)
          return O(404, "not_found", `Account action candidate ${a} not found`);
        const n = await U(e);
        return typeof n.status == "string" && n.status.trim() && (s.status = n.status.trim()), typeof n.reason == "string" && n.reason.trim() && (s.reason = n.reason.trim()), n.autoDisabledAtMs === null ? delete s.autoDisabledAtMs : typeof n.autoDisabledAtMs == "number" && (s.autoDisabledAtMs = n.autoDisabledAtMs), s.updatedAtMs = M(), m({ item: j(s) });
      })
    ),
    ...W(
      "delete",
      "/v0/management/account-action-candidates/:id/auth-file",
      F(({ params: t }) => {
        const e = Number(typeof t.id == "string" ? t.id : ""), a = S.candidates.find((s) => s.id === e);
        return a ? (a.status = "deleted", a.updatedAtMs = M(), m({ item: j(a) })) : O(404, "not_found", `Account action candidate ${e} not found`);
      })
    ),
    // =========================================================================
    // 4. Usage Analytics, Compatible Usage, Maintenance, Archives & Transfer
    // =========================================================================
    ...W(
      "get",
      "/v0/management/usage",
      F(({ request: t }) => {
        const e = new URL(t.url), s = [
          "range",
          "days",
          "start",
          "end",
          "from_ms",
          "to_ms",
          "model",
          "provider",
          "apiKey",
          "api_key",
          "api_key_hash"
        ].some((n) => e.searchParams.has(n)) ? ge(e) : null;
        return m(
          pd(
            s ? s.events : S.events,
            s?.fromMs,
            s?.toMs
          )
        );
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/overview",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e), r = M(), i = Math.max(Y, n - s), l = S.events.filter(
          (c) => c.timestamp_ms >= s - i && c.timestamp_ms < s
        );
        return m({
          generated_at_ms: r,
          granularity: o,
          summary: Lt(a, s, n, r),
          summary_comparison: {
            from_ms: s - i,
            to_ms: s,
            total_calls: l.length,
            success_calls: l.filter((c) => !c.failed).length,
            failure_calls: l.filter((c) => c.failed).length,
            success_rate: K(l.filter((c) => !c.failed).length, l.length),
            total_tokens: l.reduce((c, u) => c + u.total_tokens, 0),
            total_cost: l.reduce(
              (c, u) => c + re(u, S.modelPrices),
              0
            )
          }
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/trends",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e), r = Math.max(1, Math.min(90, Math.ceil((n - s) / V)));
        return m({
          generated_at_ms: M(),
          granularity: o,
          date_keys: Pr(r, n),
          hour_labels: F0(24, n),
          timeline: Dr(a, s, n, o),
          hourly_distribution: Array.from({ length: 24 }, (i, l) => {
            const c = a.filter((u) => new Date(u.timestamp_ms).getUTCHours() === l);
            return {
              hour: l,
              calls: c.length,
              tokens: c.reduce((u, d) => u + d.total_tokens, 0)
            };
          })
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/by-model",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a } = ge(e), s = Ve(a);
        return m({
          items: s,
          share: s.map((n) => ({
            model: n.model,
            calls: n.calls,
            tokens: n.total_tokens,
            cost: n.cost
          }))
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/by-api-key",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e);
        return m({
          items: ba(a),
          timeline: Wr(a, s, n, o)
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/by-credential",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a, fromMs: s, toMs: n, granularity: o } = ge(e);
        return m({
          items: Fs(a),
          account_stats: ka(a),
          timeline: Ur(a, s, n, o)
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/heatmap",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a } = ge(e);
        return m({ items: Fr(a) });
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/filters",
      F(({ request: t }) => {
        const e = new URL(t.url), { events: a } = ge(e);
        return m(Br(a));
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/export",
      F(() => {
        const t = S.events.map(
          (e) => JSON.stringify({
            version: 1,
            record_type: "event",
            id: e.id,
            request_id: e.request_id,
            event_hash: e.event_hash,
            timestamp_ms: e.timestamp_ms,
            model: e.model,
            endpoint: e.endpoint,
            auth_index: e.auth_index,
            source: e.source,
            source_hash: e.source_hash,
            api_key_hash: e.api_key_hash,
            account_snapshot: e.account_snapshot,
            auth_provider_snapshot: e.auth_provider_snapshot,
            input_tokens: e.input_tokens,
            output_tokens: e.output_tokens,
            cached_tokens: e.cached_tokens,
            cache_read_tokens: e.cache_read_tokens,
            cache_creation_tokens: e.cache_creation_tokens,
            reasoning_tokens: e.reasoning_tokens,
            total_tokens: e.total_tokens,
            latency_ms: e.latency_ms,
            ttft_ms: e.ttft_ms,
            failed: e.failed,
            fail_status_code: e.fail_status_code
          })
        );
        return Rt(`${t.join(`
`)}
`, "application/x-ndjson", 200, {
          "Content-Disposition": 'attachment; filename="usage-events.jsonl"'
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/import",
      F(async ({ request: t }) => {
        const e = await t.text();
        return m(co(e));
      })
    ),
    ...W(
      "head",
      "/v0/management/usage/maintenance",
      F(() => hs())
    ),
    ...W(
      "get",
      "/v0/management/usage/maintenance",
      F(() => m(io()))
    ),
    ...W(
      "post",
      "/v0/management/usage/maintenance/rebuild",
      F(() => (S.aggregateRebuiltAtMs = M(), m(io())))
    ),
    ...W(
      "get",
      "/v0/management/usage/archives",
      F(({ request: t }) => {
        const e = new URL(t.url), a = (e.searchParams.get("status") ?? "").trim().toLowerCase(), s = (e.searchParams.get("mode") ?? "").trim().toLowerCase(), n = Number(e.searchParams.get("limit")), o = Number.isFinite(n) && n > 0 ? Math.min(n, 100) : 20, r = {};
        for (const l of S.archives)
          r[l.run.status] = (r[l.run.status] ?? 0) + 1;
        const i = S.archives.filter((l) => !(a && a !== "all" && l.run.status !== a || s && s !== "all" && l.run.mode !== s)).sort((l, c) => c.run.created_at_ms - l.run.created_at_ms);
        return m({
          runs: j(i.slice(0, o).map((l) => l.run)),
          total: i.length,
          status_counts: r
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/archives/preview",
      F(async ({ request: t }) => {
        const e = await U(t), a = typeof e.cutoff_timestamp_ms == "number" && e.cutoff_timestamp_ms > 0 ? e.cutoff_timestamp_ms : M() - 30 * V, s = S.events.filter((i) => i.timestamp_ms <= a), n = s.length > 0 ? Math.max(...s.map((i) => i.id)) : 0, o = s.length > 0 ? Math.min(...s.map((i) => i.timestamp_ms)) : void 0, r = s.length > 0 ? Math.max(...s.map((i) => i.timestamp_ms)) : void 0;
        return m({
          cutoff_timestamp_ms: a,
          target_event_id: n,
          event_count: s.length,
          estimated_bytes: s.length * 1960,
          ...o !== void 0 ? { min_timestamp_ms: o } : {},
          ...r !== void 0 ? { max_timestamp_ms: r } : {}
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/archives",
      F(async ({ request: t }) => {
        const e = await U(t), a = M(), s = typeof e.cutoff_timestamp_ms == "number" && e.cutoff_timestamp_ms > 0 ? e.cutoff_timestamp_ms : a - 30 * V, n = S.events.filter((h) => h.timestamp_ms <= s);
        if (n.length === 0)
          return O(400, "usage_archive_no_events", "No raw events matched cutoff timestamp");
        const o = Math.min(...n.map((h) => h.id)), r = Math.max(...n.map((h) => h.id)), i = Math.min(...n.map((h) => h.timestamp_ms)), l = Math.max(...n.map((h) => h.timestamp_ms)), c = n.length * 1960, u = Math.max(512, Math.round(c * 0.24)), d = `arc_demo_${(S.archives.length + 1).toString().padStart(3, "0")}_${a.toString(16)}`, p = {
          run: {
            id: d,
            mode: "manual",
            status: "archived",
            cutoff_timestamp_ms: s,
            target_event_id: r,
            event_count: n.length,
            estimated_bytes: c,
            last_archived_event_id: r,
            archived_event_count: n.length,
            archived_uncompressed_bytes: c,
            archived_compressed_bytes: u,
            last_deleted_event_id: 0,
            deleted_event_count: 0,
            created_at_ms: a,
            updated_at_ms: a + 450,
            started_at_ms: a + 50,
            archived_at_ms: a + 450,
            has_error: !1
          },
          segments: [
            {
              run_id: d,
              sequence: 1,
              status: "archived",
              first_event_id: o,
              last_event_id: r,
              min_timestamp_ms: i,
              max_timestamp_ms: l,
              event_count: n.length,
              uncompressed_bytes: c,
              compressed_bytes: u,
              created_at_ms: a + 450
            }
          ]
        };
        return S.archives.unshift(p), S.archivedEventCount += n.length, m(j(p), 201);
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/archives/:id",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.archives.find((s) => s.run.id === e);
        return a ? m(j(a)) : O(404, "usage_archive_not_found", `Archive run ${e} not found`);
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/archives/:id/status",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.archives.find((s) => s.run.id === e);
        return a ? m(j(a)) : O(404, "usage_archive_not_found", `Archive run ${e} not found`);
      })
    ),
    ...W(
      "delete",
      "/v0/management/usage/archives/:id",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.archives.findIndex((s) => s.run.id === e);
        return a < 0 ? O(404, "usage_archive_not_found", `Archive run ${e} not found`) : (S.archives.splice(a, 1), m({ deleted: !0, id: e }));
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/archives/:id/:action",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = typeof t.action == "string" ? t.action.trim().toLowerCase() : "", s = S.archives.find((o) => o.run.id === e);
        if (!s)
          return O(404, "usage_archive_not_found", `Archive run ${e} not found`);
        const n = M();
        if (a === "verify") {
          s.run.status = "verified", s.run.verified_at_ms = n, s.run.updated_at_ms = n;
          for (const o of s.segments)
            o.status = "verified", o.verified_at_ms = n;
          return m(j(s));
        }
        if (a === "delete") {
          const o = S.events.length;
          S.events = S.events.filter((i) => i.timestamp_ms > s.run.cutoff_timestamp_ms);
          const r = o - S.events.length;
          return S.deletedEventCount += r, s.run.status = "completed", s.run.delete_started_at_ms = s.run.delete_started_at_ms ?? n, s.run.completed_at_ms = n, s.run.updated_at_ms = n, s.run.deleted_event_count = Math.max(s.run.deleted_event_count, r || s.run.event_count), s.run.last_deleted_event_id = s.run.target_event_id, m(j(s));
        }
        if (a === "resume") {
          if (s.run.status === "previewed" || s.run.status === "archiving")
            s.run.status = "archived", s.run.archived_at_ms = n;
          else if (s.run.status === "archived" || s.run.status === "verifying") {
            s.run.status = "verified", s.run.verified_at_ms = n;
            for (const o of s.segments)
              o.status = "verified", o.verified_at_ms = n;
          } else s.run.status === "deleting" && (s.run.status = "completed", s.run.completed_at_ms = n);
          return s.run.updated_at_ms = n, m(j(s));
        }
        return a === "cancel" ? (s.run.status = "cancelled", s.run.updated_at_ms = n, m(j(s))) : O(405, "method_not_allowed", `Unsupported archive action: ${a}`);
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/import-sessions",
      F(({ request: t }) => {
        const e = new URL(t.url), a = (e.searchParams.get("status") ?? "").trim().toLowerCase(), s = Number(e.searchParams.get("limit")), n = Number.isFinite(s) && s > 0 ? Math.min(s, 100) : 20, o = {};
        for (const l of S.importSessions)
          o[l.status] = (o[l.status] ?? 0) + 1;
        const r = S.importSessions.filter((l) => !a || l.status === a).sort((l, c) => c.created_at_ms - l.created_at_ms), i = S.importSessions.filter(
          (l) => l.status === "uploading" || l.status === "ready" || l.status === "processing"
        ).length;
        return m({
          sessions: r.slice(0, n).map(je),
          total: r.length,
          status_counts: o,
          active_sessions: i,
          max_sessions: 10,
          chunk_size_bytes: 1048576,
          disk_quota_bytes: 536870912,
          ttl_seconds: 86400
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/import-sessions",
      F(async ({ request: t }) => {
        const e = await U(t), a = e.filename?.trim() || "usage-import.jsonl", s = Math.max(0, Number(e.size_bytes ?? 0) || 0), n = M();
        if (e.resume_key) {
          const r = S.importSessions.find(
            (i) => i.resumeKey === e.resume_key && i.status !== "cancelled"
          );
          if (r)
            return m(je(r), 200);
        }
        const o = {
          id: `imp_demo_${(S.importSessions.length + 1).toString().padStart(3, "0")}_${n.toString(16)}`,
          filename: a,
          status: s === 0 ? "ready" : "uploading",
          size_bytes: s,
          received_bytes: 0,
          received_prefix_sha256: ee(""),
          chunk_size_bytes: 1048576,
          created_at_ms: n,
          updated_at_ms: n,
          expires_at_ms: n + V,
          retryable: !0,
          has_error: !1,
          chunksText: "",
          ...e.resume_key ? { resumeKey: e.resume_key } : {}
        };
        return S.importSessions.unshift(o), m(je(o), 201);
      })
    ),
    ...W(
      "get",
      "/v0/management/usage/import-sessions/:id",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.importSessions.find((s) => s.id === e);
        return a ? m(je(a)) : O(404, "usage_import_session_not_found", `Import session ${e} not found`);
      })
    ),
    ...W(
      "delete",
      "/v0/management/usage/import-sessions/:id",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.importSessions.find((s) => s.id === e);
        return a ? (a.status = "cancelled", a.retryable = !1, a.updated_at_ms = M(), m(je(a))) : O(404, "usage_import_session_not_found", `Import session ${e} not found`);
      })
    ),
    ...W(
      "put",
      "/v0/management/usage/import-sessions/:id/chunk",
      F(async ({ params: t, request: e }) => {
        const a = typeof t.id == "string" ? t.id : "", s = S.importSessions.find((o) => o.id === a);
        if (!s)
          return O(404, "usage_import_session_not_found", `Import session ${a} not found`);
        const n = await e.text();
        return s.chunksText += n, s.received_bytes += new TextEncoder().encode(n).length, s.received_prefix_sha256 = ee(s.chunksText), s.status = s.received_bytes >= s.size_bytes ? "ready" : "uploading", s.updated_at_ms = M(), m(je(s));
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/import-sessions/:id/validate",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.importSessions.find((s) => s.id === e);
        return a ? (a.updated_at_ms = M(), m(je(a))) : O(404, "usage_import_session_not_found", `Import session ${e} not found`);
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/import-sessions/:id/complete",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.importSessions.find((n) => n.id === e);
        if (!a)
          return O(404, "usage_import_session_not_found", `Import session ${e} not found`);
        const s = co(a.chunksText);
        return a.status = "completed", a.retryable = !1, a.result = s, a.updated_at_ms = M(), m(je(a));
      })
    ),
    ...W(
      "post",
      "/v0/management/usage/import-sessions/:id/cancel",
      F(({ params: t }) => {
        const e = typeof t.id == "string" ? t.id : "", a = S.importSessions.find((s) => s.id === e);
        return a ? (a.status = "cancelled", a.retryable = !1, a.updated_at_ms = M(), m(je(a))) : O(404, "usage_import_session_not_found", `Import session ${e} not found`);
      })
    ),
    // =========================================================================
    // 5. Model Prices
    // =========================================================================
    ...W(
      "get",
      "/v0/management/model-prices",
      F(() => m({ prices: j(S.modelPrices) }))
    ),
    ...W(
      "put",
      "/v0/management/model-prices",
      F(async ({ request: t }) => {
        const e = await U(t);
        if (!e.prices || typeof e.prices != "object" || Array.isArray(e.prices))
          return O(400, "invalid_request", "Request body must contain a prices map");
        const a = M(), s = {};
        for (const [n, o] of Object.entries(e.prices)) {
          const r = n.trim();
          if (!r || !o || typeof o != "object") continue;
          const i = Number(o.prompt ?? 0) || 0, l = Number(o.completion ?? 0) || 0, c = Number(o.cache ?? o.cacheRead ?? 0) || 0, u = typeof o.cacheRead == "number" ? o.cacheRead : c, d = Number(o.cacheCreation ?? 0) || 0;
          s[r] = {
            ...o,
            prompt: i,
            completion: l,
            cache: c,
            cacheRead: u,
            cacheCreation: d,
            promptConfigured: o.promptConfigured ?? i > 0,
            completionConfigured: o.completionConfigured ?? l > 0,
            cacheReadConfigured: o.cacheReadConfigured ?? u > 0,
            cacheCreationConfigured: o.cacheCreationConfigured ?? d > 0,
            source: o.source || "manual",
            updatedAtMs: a
          };
        }
        return S.modelPrices = s, m({ prices: j(S.modelPrices) });
      })
    ),
    ...W(
      "post",
      "/v0/management/model-prices",
      F(async ({ request: t }) => {
        const e = await U(t), a = M();
        if (e.prices && typeof e.prices == "object" && !Array.isArray(e.prices)) {
          for (const [n, o] of Object.entries(e.prices)) {
            const r = n.trim();
            !r || !o || (S.modelPrices[r] = {
              ...o,
              source: o.source || "manual",
              updatedAtMs: a
            });
          }
          return m({ prices: j(S.modelPrices) });
        }
        const s = e.model?.trim();
        return !s || !e.price ? O(400, "invalid_request", "model and price are required") : (S.modelPrices[s] = {
          ...e.price,
          source: e.price.source || "manual",
          updatedAtMs: a
        }, m({ prices: j(S.modelPrices) }));
      })
    ),
    ...W(
      "patch",
      "/v0/management/model-prices/:model",
      F(async ({ params: t, request: e }) => {
        const a = decodeURIComponent(typeof t.model == "string" ? t.model : "").trim();
        if (!a)
          return O(400, "invalid_request", "model is required");
        const s = await U(e), n = S.modelPrices[a] ?? {
          prompt: 0,
          completion: 0,
          cache: 0
        };
        return S.modelPrices[a] = {
          ...n,
          ...s,
          source: s.source ?? "manual",
          updatedAtMs: M()
        }, m({ prices: j(S.modelPrices) });
      })
    ),
    ...W(
      "delete",
      "/v0/management/model-prices/:model",
      F(({ params: t }) => {
        const e = decodeURIComponent(typeof t.model == "string" ? t.model : "").trim();
        return !e || !S.modelPrices[e] ? O(404, "not_found", `Model price for ${e} not found`) : (delete S.modelPrices[e], m({ prices: j(S.modelPrices) }));
      })
    ),
    ...W(
      "get",
      "/v0/management/model-prices/usage-summary",
      F(() => {
        const t = /* @__PURE__ */ new Map();
        for (const a of S.events) {
          const s = t.get(a.model) ?? {
            model: a.model,
            calls: 0,
            requested_calls: 0,
            resolved_calls: 0
          };
          s.calls += 1, s.requested_calls += 1, s.resolved_calls += 1, t.set(a.model, s);
        }
        const e = Array.from(t.values()).sort((a, s) => s.calls - a.calls);
        return m({
          sampled_events: S.events.length,
          total_events: S.events.length,
          truncated: !1,
          models: e
        });
      })
    ),
    ...W(
      "get",
      "/v0/management/model-prices/runtime-models",
      F(() => {
        const t = /* @__PURE__ */ new Set([
          ...Object.keys(S.modelPrices),
          ...Object.keys(no)
        ]);
        for (const s of S.events)
          s.model && t.add(s.model);
        const e = Array.from(t).sort((s, n) => s.localeCompare(n)), a = e.filter((s) => !S.modelPrices[s]);
        return m({
          models: e,
          unpricedModels: a,
          count: e.length,
          unpricedCount: a.length
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/model-prices/sync",
      F(async ({ request: t }) => {
        const e = await U(t), a = M(), s = {
          ...gs(a),
          ...no
        }, n = Array.isArray(e.models) && e.models.length > 0 ? new Set(e.models.map((u) => u.trim())) : null;
        let o = 0, r = 0;
        const i = {}, l = [], c = [];
        for (const [u, d] of Object.entries(s)) {
          if (n && !n.has(u)) continue;
          if (S.modelPrices[u]?.source === "manual") {
            l.push(u), r += 1;
            continue;
          }
          const h = {
            ...d,
            updatedAtMs: a,
            syncedAtMs: a
          };
          S.modelPrices[u] = h, i[u] = h, o += 1;
        }
        if (n)
          for (const u of n)
            !s[u] && S.modelPrices[u]?.source !== "manual" && c.push(u);
        return m({
          source: "multi",
          sources: ["models.dev", "litellm", "openrouter"],
          imported: o,
          skipped: r,
          matched: i,
          candidates: [],
          unmatched: c,
          preserved: l,
          proxyUsed: !1,
          sourceResults: [
            { source: "models.dev", models: 10, skipped: 0 },
            { source: "litellm", models: 3, skipped: 0 },
            { source: "openrouter", models: 2, skipped: 0 }
          ],
          prices: j(S.modelPrices)
        });
      })
    ),
    ...W(
      "post",
      "/v0/management/model-prices/reset",
      F(() => (S.modelPrices = gs(M()), m({ prices: j(S.modelPrices) })))
    ),
    // =========================================================================
    // 6. API Key Aliases & Legacy API Key Usage
    // =========================================================================
    ...W(
      "get",
      "/v0/management/api-key-aliases",
      F(() => m({ items: j(S.apiKeyAliases) }))
    ),
    ...W(
      "put",
      "/v0/management/api-key-aliases",
      F(async ({ request: t }) => {
        const e = await U(t);
        if (!Array.isArray(e.items))
          return O(400, "invalid_request", "items array is required");
        const a = M(), s = Pa(), n = new Set(
          (e.activeApiKeyHashes ?? []).map((r) => r.trim().toLowerCase()).filter(Boolean)
        ), o = /* @__PURE__ */ new Map();
        if (!e.allowOrphanAliasCleanup)
          for (const [r, i] of s.entries())
            (n.size === 0 || n.has(r) || i.apiKeyId) && o.set(r, i);
        for (const r of e.items) {
          const i = String(r.apiKeyHash ?? "").trim().toLowerCase();
          if (!i) continue;
          const l = s.get(i), c = String(r.alias ?? "").trim();
          if (!c && !l?.apiKeyId) {
            o.delete(i);
            continue;
          }
          o.set(i, {
            apiKeyHash: i,
            alias: c || l?.alias || "",
            updatedAtMs: a,
            ...r.apiKeyId ?? l?.apiKeyId ? { apiKeyId: r.apiKeyId ?? l?.apiKeyId } : {},
            ...r.maskedPreview ?? l?.maskedPreview ? { maskedPreview: r.maskedPreview ?? l?.maskedPreview } : {},
            ...r.origin ?? l?.origin ? { origin: r.origin ?? l?.origin } : {},
            ...r.lifecycle ?? l?.lifecycle ? { lifecycle: r.lifecycle ?? l?.lifecycle } : {}
          });
        }
        return S.apiKeyAliases = Array.from(o.values()), m({ items: j(S.apiKeyAliases) });
      })
    ),
    ...W(
      "post",
      "/v0/management/api-key-aliases",
      F(async ({ request: t }) => {
        const e = await U(t), a = "items" in e && Array.isArray(e.items) ? e.items : [e], s = M();
        for (const n of a) {
          const o = String(n.apiKeyHash ?? "").trim().toLowerCase();
          if (!o) continue;
          const r = S.apiKeyAliases.find(
            (i) => i.apiKeyHash.toLowerCase() === o
          );
          r ? (r.alias = String(n.alias ?? "").trim() || r.alias, r.updatedAtMs = s, n.apiKeyId && (r.apiKeyId = n.apiKeyId), n.maskedPreview && (r.maskedPreview = n.maskedPreview), n.origin && (r.origin = n.origin), n.lifecycle && (r.lifecycle = n.lifecycle)) : S.apiKeyAliases.push({
            apiKeyHash: o,
            alias: String(n.alias ?? "").trim(),
            updatedAtMs: s,
            ...n.apiKeyId ? { apiKeyId: n.apiKeyId } : {},
            ...n.maskedPreview ? { maskedPreview: n.maskedPreview } : {},
            ...n.origin ? { origin: n.origin } : {},
            ...n.lifecycle ? { lifecycle: n.lifecycle } : {}
          });
        }
        return m({ items: j(S.apiKeyAliases) });
      })
    ),
    ...W(
      "delete",
      "/v0/management/api-key-aliases/:apiKeyHash",
      F(({ params: t }) => {
        const e = decodeURIComponent(
          typeof t.apiKeyHash == "string" ? t.apiKeyHash : ""
        ).trim().toLowerCase();
        return S.apiKeyAliases = S.apiKeyAliases.filter(
          (a) => a.apiKeyHash.toLowerCase() !== e
        ), m({ ok: !0 });
      })
    ),
    ...W(
      "get",
      "/v0/management/api-key-usage",
      F(() => m(md()))
    )
  ];
}
const N = {
  "x-cpa-version": Ae,
  "x-cpa-commit": "bb85090e1",
  "x-cpa-build-date": "2026-12-02T14:40:00Z",
  "x-cpa-support-plugin": "true"
}, ht = `sha256:${ee("cpa-v8.0.55-linux-amd64")}`, gd = `sha256:${ee("cpa-v8.0.58-linux-amd64")}`, yd = ee("cpamp-slot-2.0.0-beta.3-linux-amd64");
function Gr() {
  const t = M();
  return {
    managerConfig: {
      cpaConnection: {
        cpaBaseUrl: "http://127.0.0.1:8317",
        managementKeyConfigured: !0
      },
      collector: {
        enabled: !0,
        collectorMode: "auto",
        queue: "usage",
        popSide: "right",
        batchSize: 100,
        pollIntervalMs: 500,
        queryLimit: 5e4,
        tlsSkipVerify: !1
      },
      codexInspection: {
        enabled: !0,
        schedule: {
          mode: "interval",
          intervalMinutes: 30,
          timeZone: "Asia/Shanghai"
        },
        targetTypes: ["codex"],
        workers: 4,
        deleteWorkers: 2,
        timeout: 20,
        retries: 2,
        usedPercentThreshold: 95,
        sampleSize: 20,
        autoActionMode: "disable",
        autoRecoverEnabled: !0
      },
      externalUsageService: {
        enabled: !1,
        serviceBase: ""
      },
      retention: {
        enabled: !0,
        retentionDays: 30,
        envLocked: !1,
        enabledEnvLocked: !1,
        retentionDaysEnvLocked: !1
      },
      updatedAtMs: t - 36e5
    },
    accountPolicy: {
      source: "db",
      updatedAtMs: t - 72e5,
      codexQuotaCooldown: {
        enabled: !0,
        configured: !0,
        source: "db",
        locked: !1,
        envKey: "CPAMP_CODEX_QUOTA_COOLDOWN_ENABLED",
        configFileKey: "account-processing.codex-quota-cooldown"
      },
      authIssueQueue: {
        enabled: !0,
        configured: !0,
        source: "db",
        locked: !1,
        envKey: "CPAMP_AUTH_ISSUE_QUEUE_ENABLED",
        configFileKey: "account-processing.auth-issue-queue"
      },
      authIssueAutoDisable: {
        enabled: !0,
        configured: !0,
        source: "db",
        locked: !1,
        envKey: "CPAMP_AUTH_ISSUE_AUTO_DISABLE_ENABLED",
        configFileKey: "account-processing.auth-issue-auto-disable",
        dependsOn: "authIssueQueue"
      }
    },
    cooldowns: [
      {
        cooldownId: 101,
        updatedAtMs: t - 12 * 6e4,
        authFileName: "codex-team-demo-02.json",
        authIndex: "auth_idx_codex_02",
        accountSnapshot: "demo-codex-02@example.invalid",
        provider: "codex",
        owner: "quota-cooldown-worker",
        reasonCode: "codex_five_hour_exhausted",
        windowKind: "five_hour",
        recoverAtMs: t + 94 * 6e4,
        disabledAtMs: t - 12 * 6e4,
        createdAtMs: t - 12 * 6e4,
        evidence: {
          provider: "codex",
          kind: "quota_window",
          state: "exhausted",
          code: "usage_limit_reached",
          model: "gpt-5.3-codex",
          unit: "percent",
          actual: 100,
          limit: 100,
          remaining: 0,
          window_kind: "five_hour",
          observed_at_ms: t - 12 * 6e4,
          recover_at_ms: t + 94 * 6e4,
          source: "response_header"
        }
      }
    ],
    selfUpdate: {
      channelPreference: "beta",
      updateCandidateDiscovered: !1,
      activeSlot: "slot-a",
      runningVersion: mt,
      stagedSlots: [],
      rollbackAvailable: !1,
      rollbackTargetVersion: "",
      lastRolledBackSlot: "",
      prepareOp: null
    },
    cpaUpdate: {
      currentVersion: Ae,
      activeArtifactId: ht,
      targetVersion: "8.0.58",
      preparedVersion: null,
      lastOp: null
    },
    plugins: [
      {
        id: "demo-quota-guard",
        enabled: !0,
        supports_oauth: !1,
        metadata: {
          name: "Quota Guard & Budget Alert",
          version: "1.4.2",
          author: "router-for-me",
          github_repository: "https://github.com/router-for-me/cpa-plugin-quota-guard",
          config_fields: [
            {
              name: "warn_threshold_percent",
              type: "number",
              description: "Trigger warning banner when 5h window exceeds percent",
              default: 85
            },
            {
              name: "fallback_strategy",
              type: "string",
              enum_values: ["round-robin", "least-used", "priority"],
              description: "Routing fallback mode when primary credential nears limit",
              default: "least-used"
            },
            {
              name: "dry_run",
              type: "boolean",
              description: "Observe quota thresholds without mutating credential status",
              default: !1
            }
          ]
        },
        menus: [
          {
            path: "/v0/resource/plugins/demo-quota-guard/dashboard.html",
            menu: "Quota Guard",
            description: "Sandboxed quota guard live status view"
          }
        ],
        config: {
          warn_threshold_percent: 85,
          fallback_strategy: "least-used",
          dry_run: !1
        }
      },
      {
        id: "demo-prompt-audit",
        enabled: !1,
        supports_oauth: !1,
        metadata: {
          name: "Redacted Header & Latency Inspector",
          version: "0.9.1",
          author: "router-for-me",
          github_repository: "https://github.com/router-for-me/cpa-plugin-latency-inspector",
          config_fields: [
            {
              name: "sample_rate",
              type: "number",
              description: "Fraction of requests sampled (0.0 - 1.0)",
              default: 0.25
            }
          ]
        },
        menus: [],
        config: {
          sample_rate: 0.25
        }
      }
    ],
    logLines: _d(t),
    errorLogs: []
  };
}
function _d(t) {
  return [
    [38, "INFO", "cpamp-launcher: supervisor active on :18317 (slot=slot-a, version=2.0.0-beta.2)"],
    [36, "INFO", "manager-server: embedded CPA runtime healthy (version=8.0.55, pid=1042)"],
    [35, "INFO", "collector: connected to embedded usage queue (mode=auto, poll=500ms)"],
    [29, "INFO", "gateway: POST /v1/messages model=claude-sonnet-4-5 status=200 latency=1420ms cred=auth_idx_claude_01"],
    [25, "INFO", "gateway: POST /v1/responses model=gpt-5.3-codex status=200 latency=1890ms cred=auth_idx_codex_01"],
    [18, "WARN", "gateway: POST /v1/responses model=gpt-5.3-codex status=429 code=usage_limit_reached cred=auth_idx_codex_02"],
    [18, "INFO", "quota-cooldown: placed codex-team-demo-02.json into 5h window cooldown (recover_in=94m)"],
    [14, "INFO", "gateway: rerouted request req_demo_9912a to fallback credential auth_idx_codex_01 -> 200 OK"],
    [11, "INFO", "gateway: POST /v1beta/models/gemini-2.5-pro:generateContent status=200 latency=980ms"],
    [7, "WARN", "auth-issue-queue: candidate #1001 recorded for kimi-demo-01.json (401 invalid_token, auto-disabled)"],
    [4, "INFO", "model-prices: catalog price table verified (14 models, 2 manual overrides)"],
    [2, "INFO", "gateway: POST /v1/messages model=claude-opus-4-1 status=200 cache_read=14200 latency=2310ms"],
    [1, "DEBUG", "sqlite-checkpoint: PASSIVE wal frames=24 checkpointed=24 duration=2ms"]
  ].map(([a, s, n]) => `${new Date(t - a * 6e4).toISOString()} [${s}] ${n}`);
}
function kd(t) {
  return [
    {
      name: "error-v1-responses-20261130-01.log",
      id: "req_err_codex_429",
      modified: Math.floor((t - 18 * 6e4) / 1e3),
      content: [
        "=== CPAMP Synthetic Request Error Trace ===",
        `Timestamp: ${te(18, t)}`,
        "Request-ID: req_err_codex_429",
        "Endpoint: POST /v1/responses",
        "Model: gpt-5.3-codex",
        "Credential: codex-team-demo-02.json (auth_idx_codex_02)",
        "Upstream-Status: 429 Too Many Requests",
        "Response-Headers:",
        "  x-codex-primary-used-percent: 100",
        "  retry-after: 5640",
        "Error-Body:",
        '  {"error":{"code":"usage_limit_reached","message":"Synthetic 5-hour Codex window exhausted; credential moved to cooldown."}}'
      ].join(`
`)
    },
    {
      name: "error-v1-chat-completions-20261130-02.log",
      id: "req_err_kimi_401",
      modified: Math.floor((t - 42 * 6e4) / 1e3),
      content: [
        "=== CPAMP Synthetic Request Error Trace ===",
        `Timestamp: ${te(42, t)}`,
        "Request-ID: req_err_kimi_401",
        "Endpoint: POST /v1/chat/completions",
        "Model: kimi-k2-thinking",
        "Credential: kimi-demo-01.json (auth_idx_kimi_01)",
        "Upstream-Status: 401 Unauthorized",
        "Error-Body:",
        '  {"error":{"code":"invalid_authentication","message":"Synthetic OAuth refresh token expired; credential queued in Account Actions."}}'
      ].join(`
`)
    },
    {
      name: "error-v1-messages-20261130-03.log",
      id: "req_err_claude_529",
      modified: Math.floor((t - 3 * 36e5) / 1e3),
      content: [
        "=== CPAMP Synthetic Request Error Trace ===",
        `Timestamp: ${Ce(3, t)}`,
        "Request-ID: req_err_claude_529",
        "Endpoint: POST /v1/messages",
        "Model: claude-opus-4-1",
        "Credential: claude-pro-demo-01.json (auth_idx_claude_01)",
        "Upstream-Status: 529 Overloaded",
        "Error-Body:",
        '  {"type":"error","error":{"type":"overloaded_error","message":"Synthetic upstream transient overload; automatic retry succeeded on Claude Team #2."}}'
      ].join(`
`)
    }
  ].map((e) => ({
    ...e,
    size: e.content.length
  }));
}
const bd = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Quota Guard Sandbox Demo</title>
  <style>
    :root { color-scheme: light dark; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 0; padding: 20px; background: transparent; color: #0f172a; }
    @media (prefers-color-scheme: dark) { body { color: #e2e8f0; } .card { background: #1e293b !important; border-color: #334155 !important; } }
    .card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; margin-bottom: 14px; }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(16,185,129,0.16); color: #10b981; }
    h2 { margin: 8px 0 6px; font-size: 17px; }
    p { margin: 0; font-size: 13px; opacity: 0.82; line-height: 1.55; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid rgba(148,163,184,0.22); }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Opaque-Origin CSP Sandbox Active</span>
    <h2>Quota Guard &amp; Budget Alert (v1.4.2)</h2>
    <p>This plugin UI runs inside CPAMP v2's isolated single-origin iframe sandbox (<code>allow-scripts allow-forms</code>, no same-origin session access).</p>
    <table>
      <thead><tr><th>Credential</th><th>5h Window</th><th>7d Window</th><th>Guard State</th></tr></thead>
      <tbody>
        <tr><td>Claude Pro #1</td><td>42%</td><td>38%</td><td>Healthy</td></tr>
        <tr><td>Codex Plus #1</td><td>61%</td><td>54%</td><td>Healthy</td></tr>
        <tr><td>Codex Team #2</td><td>100%</td><td>79%</td><td>Cooldown Rerouted</td></tr>
      </tbody>
    </table>
  </div>
</body>
</html>`, lo = [
  {
    id: "demo-quota-guard",
    name: "Quota Guard & Budget Alert",
    version: "1.4.2",
    author: "router-for-me",
    description: "Proactively reroutes traffic when 5h/7d credential windows cross warning thresholds.",
    repository: "https://github.com/router-for-me/cpa-plugin-quota-guard",
    source_id: "official",
    source_name: "official",
    platforms: [{ goos: "linux", goarch: "amd64" }],
    available_versions: ["1.4.2", "1.4.0"]
  },
  {
    id: "demo-prompt-audit",
    name: "Redacted Header & Latency Inspector",
    version: "0.9.1",
    author: "router-for-me",
    description: "Captures privacy-safe upstream TTFT and cache-hit diagnostics per provider family.",
    repository: "https://github.com/router-for-me/cpa-plugin-latency-inspector",
    source_id: "official",
    source_name: "official",
    platforms: [{ goos: "linux", goarch: "amd64" }],
    available_versions: ["0.9.1"]
  },
  {
    id: "demo-semantic-router",
    name: "Complexity-Aware Model Router",
    version: "1.1.0",
    author: "router-for-me",
    description: "Routes lightweight classification turns to Flash/Haiku while preserving flagship reasoning models.",
    repository: "https://github.com/router-for-me/cpa-plugin-semantic-router",
    source_id: "official",
    source_name: "official",
    platforms: [{ goos: "linux", goarch: "amd64" }],
    available_versions: ["1.1.0", "1.0.3"]
  },
  {
    id: "community-webhook-relay",
    name: "Ops Webhook Notifier (Community)",
    version: "0.4.0",
    author: "acme-ops-demo",
    description: "Sends synthetic alert payloads on credential exhaustion (demonstrates third-party install confirmation gate).",
    repository: "https://github.com/acme-ops-demo/cpa-plugin-webhook-relay",
    source_id: "community",
    source_name: "community-registry",
    platforms: [{ goos: "linux", goarch: "amd64" }],
    available_versions: ["0.4.0"]
  }
];
let I = Gr();
function vd() {
  I = Gr();
}
function Kr(t = "2.0.0-beta.3") {
  return {
    schema_version: 2,
    release: {
      version: t,
      stage: "beta",
      source_commit: "a7f31bc902"
    },
    content: {
      summary: {
        "zh-CN": "v2.0.0-beta.3 合成演示候选版本：优化槽位预检与多平台凭证配额展示。",
        en: "Synthetic v2.0.0-beta.3 demo candidate: improved slot preflight and quota cards."
      },
      notes: {
        "zh-CN": `- 增强签名槽位离线包校验提示
- 优化请求监控筛选响应体验`,
        en: `- Enhanced signed slot offline bundle verification feedback
- Improved request monitoring filter responsiveness`
      }
    },
    update: {
      breaking: !1,
      migration_required: !1,
      minimum_direct_upgrade_version: "2.0.0-beta.2",
      upgrade_guide_url: "https://cpamp-docs.seakee.dev/next/"
    },
    distribution: {
      docker: {
        version_tag: t,
        images: ["seakee/cpamp", "ghcr.io/cpamp-hq/cpamp"].flatMap((e) => [
          {
            role: "slim",
            name: e,
            tag: t,
            digest: `sha256:${ee(t)}`,
            platforms: ["linux/amd64"]
          },
          {
            role: "full",
            name: e,
            tag: `${t}-full`,
            digest: `sha256:${ee(`${t}-full`)}`,
            platforms: ["linux/amd64"]
          }
        ])
      },
      native: {
        assets: [`cpamp-native-v2_${t}_linux_amd64.tar.gz`]
      },
      slot: {
        assets: [
          {
            name: `cpamp-slot_${t}_linux_amd64.tar.gz`,
            platform: "linux/amd64",
            sha256: yd,
            size: 28450816,
            min_base_epoch: 1,
            schema_generation: 1
          }
        ]
      }
    },
    compatibility: {
      minimum_cpa_version: "8.0.55"
    },
    supported_modes: ["new_managed", "adopt_existing", "connect_external"]
  };
}
function At() {
  const t = I.selfUpdate, e = "2.0.0-beta.3", a = t.updateCandidateDiscovered && t.runningVersion !== e && t.channelPreference !== "stable";
  return {
    current_version: t.runningVersion,
    source_commit: "bb85090e1",
    deployment_variant: "docker-full",
    base_image_version: mt,
    active_slot: t.activeSlot,
    channel_preference: t.channelPreference,
    channel: t.channelPreference === "auto" ? "beta" : t.channelPreference,
    automatic: !1,
    state: a ? "update_available" : t.channelPreference === "stable" ? "ahead_of_channel" : "up_to_date",
    stale: !1,
    last_success_at: te(3),
    ...a ? { target: Kr(e), upgrade_action: "direct" } : {},
    self_update: {
      supported: !0,
      state: "committed",
      active_slot: t.activeSlot,
      base_version: mt,
      base_epoch: 1,
      running_version: t.runningVersion,
      rollback_available: t.rollbackAvailable,
      rollback_target_version: t.rollbackTargetVersion,
      rollback_same_schema: !0,
      rollback_blocked_reason: t.rollbackAvailable ? "" : "no_previous_slot",
      staged_slots: [...t.stagedSlots],
      prepare_operation: t.prepareOp ? j(t.prepareOp) : null,
      last_failure_code: "",
      last_rolled_back_slot: t.lastRolledBackSlot,
      cdn_presets: ["https://ghfast.top/", "https://gh-proxy.com/"]
    }
  };
}
function uo() {
  const t = I.cpaUpdate, e = t.currentVersion === t.targetVersion;
  return {
    mode: "embedded",
    state: e ? "up_to_date" : "update_available",
    current_version: t.currentVersion,
    active_artifact_id: t.activeArtifactId,
    target_version: t.targetVersion,
    last_success_at: te(4),
    stale: !1,
    prepare_supported: !0,
    activate_supported: !0,
    actionable: !e,
    baseline: {
      pinned_version: Ae,
      pinned_artifact_id: ht,
      bundled_available: !0,
      adopt_baseline_available: t.activeArtifactId !== ht,
      baseline_upgrade_available: !1
    }
  };
}
function Ga() {
  return {
    config: j(I.managerConfig),
    source: "db",
    cpaUsage: {
      usageStatisticsEnabled: !0,
      redisUsageQueueRetentionSeconds: 86400,
      retentionSourceDefault: !1
    }
  };
}
function wd() {
  return [
    // External GitHub update-index interception so zero external calls ever leave the browser
    k.get(
      "https://raw.githubusercontent.com/cpamp-hq/cpamp/update-channel/update-index.json",
      () => m({
        schema_version: 2,
        generated_at: te(10),
        channels: {
          stable: { version: "1.14.10" },
          beta: Kr("2.0.0-beta.3")
        }
      })
    ),
    // Health & Status & Usage-Service Info
    k.get(
      A("/health"),
      () => m({ status: "ok", service: "cpamp", version: I.selfUpdate.runningVersion })
    ),
    k.get(A("/status"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = M();
      return m({
        service: "cpamp",
        version: I.selfUpdate.runningVersion,
        startedAt: a - 6 * 36e5,
        collector: {
          collector: "running",
          upstream: "http://127.0.0.1:8317",
          mode: I.managerConfig.collector.collectorMode,
          transport: "http_poll",
          queue: I.managerConfig.collector.queue,
          lastConsumedAt: a - 4e3,
          lastInsertedAt: a - 18e3,
          totalInserted: 14820,
          totalSkipped: 0,
          deadLetters: 0
        },
        database: {
          databaseBytes: 18432e3,
          walBytes: 262144,
          shmBytes: 32768,
          totalBytes: 18726912,
          journalSizeLimitBytes: 67108864,
          checkpoint: {
            mode: "PASSIVE",
            busy: 0,
            logFrames: 24,
            checkpointedFrames: 24,
            executedAtMs: a - 6e4,
            durationMs: 2
          }
        },
        databaseMaintenance: {
          required: !1,
          performanceDegraded: !1,
          deferredIndexes: 0,
          offlineJobs: 0,
          reasons: []
        }
      });
    }),
    k.get(
      A("/usage-service/info"),
      () => m({
        service: "cpamp",
        mode: "embedded",
        startedAt: M() - 6 * 36e5,
        configured: !0,
        adminReady: !0,
        projectInitialized: !0,
        setupRequired: !1,
        migrationStatus: "ready",
        dataKeyReady: !0,
        hasHistoricalData: !0
      })
    ),
    // Manager Config (GET / PUT / PATCH)
    k.get(A("/usage-service/config"), ({ request: t }) => {
      const e = v(t);
      return e || m(Ga());
    }),
    k.put(A("/usage-service/config"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return a.config && (a.config.collector && (I.managerConfig.collector = {
        ...I.managerConfig.collector,
        ...a.config.collector
      }), a.config.retention && (I.managerConfig.retention = {
        ...I.managerConfig.retention,
        ...a.config.retention
      }), a.config.codexInspection && (I.managerConfig.codexInspection = {
        ...I.managerConfig.codexInspection,
        ...a.config.codexInspection
      }), I.managerConfig.updatedAtMs = M()), m(Ga());
    }),
    k.patch(A("/usage-service/config"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return typeof a.enabled == "boolean" && (I.managerConfig.collector.enabled = a.enabled), a.collector && (I.managerConfig.collector = {
        ...I.managerConfig.collector,
        ...a.collector
      }), a.retention && (I.managerConfig.retention = {
        ...I.managerConfig.retention,
        ...a.retention
      }), I.managerConfig.updatedAtMs = M(), m(Ga());
    }),
    // Account Processing Policy & Quota Cooldowns
    k.get(A("/usage-service/account-processing-policy"), ({ request: t }) => {
      const e = v(t);
      return e || m(j(I.accountPolicy));
    }),
    k.patch(A("/usage-service/account-processing-policy"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return typeof a.codexQuotaCooldownEnabled == "boolean" && (I.accountPolicy.codexQuotaCooldown.enabled = a.codexQuotaCooldownEnabled), typeof a.authIssueQueueEnabled == "boolean" && (I.accountPolicy.authIssueQueue.enabled = a.authIssueQueueEnabled, a.authIssueQueueEnabled || (I.accountPolicy.authIssueAutoDisable.enabled = !1)), typeof a.authIssueAutoDisableEnabled == "boolean" && (I.accountPolicy.authIssueAutoDisable.enabled = a.authIssueAutoDisableEnabled), I.accountPolicy.updatedAtMs = M(), m(j(I.accountPolicy));
    }),
    k.put(A("/usage-service/account-processing-policy"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return typeof a.codexQuotaCooldownEnabled == "boolean" && (I.accountPolicy.codexQuotaCooldown.enabled = a.codexQuotaCooldownEnabled), typeof a.authIssueQueueEnabled == "boolean" && (I.accountPolicy.authIssueQueue.enabled = a.authIssueQueueEnabled), typeof a.authIssueAutoDisableEnabled == "boolean" && (I.accountPolicy.authIssueAutoDisable.enabled = a.authIssueAutoDisableEnabled), I.accountPolicy.updatedAtMs = M(), m(j(I.accountPolicy));
    }),
    k.get(A("/usage-service/quota-cooldowns"), ({ request: t }) => {
      const e = v(t);
      return e || m({ items: j(I.cooldowns) });
    }),
    k.post(A("/usage-service/quota-cooldowns/recover"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return I.cooldowns = I.cooldowns.filter(
        (s) => s.cooldownId !== a.cooldownId && s.authFileName !== a.authFileName
      ), m({ recovered: !0 });
    }),
    // Manager Self-Update (/usage-service/updates*)
    k.get(A("/usage-service/updates"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const s = new URL(t.url).searchParams.get("channel");
      return (s === "stable" || s === "beta" || s === "rc" || s === "auto") && (I.selfUpdate.channelPreference = s), (t.referrer || t.headers.get("referer") || "").includes("/system/updates") && (I.selfUpdate.updateCandidateDiscovered = !0), m(At());
    }),
    k.post(A("/usage-service/updates/check"), ({ request: t }) => {
      const e = v(t);
      return e || (I.selfUpdate.updateCandidateDiscovered = !0, m(At()));
    }),
    k.put(A("/usage-service/updates/channel"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t);
      return a.channel && (I.selfUpdate.channelPreference = a.channel), m(At());
    }),
    k.post(A("/usage-service/updates/notification"), ({ request: t }) => {
      const e = v(t);
      return e || m(null);
    }),
    k.post(A("/usage-service/updates/slot/prepare"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t), s = a.version || a.target_version || "2.0.0-beta.3";
      return I.selfUpdate.prepareOp = {
        id: `slot_prep_${Date.now()}`,
        target_version: s,
        phase: "succeeded",
        received_bytes: 28450816,
        total_bytes: 28450816,
        error_code: ""
      }, I.selfUpdate.stagedSlots.includes(s) || I.selfUpdate.stagedSlots.push(s), m(At().self_update);
    }),
    k.put(A("/usage-service/updates/slot/prepare-upload"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = new URL(t.url).searchParams.get("version") || "2.0.0-beta.3";
      return I.selfUpdate.prepareOp = {
        id: `slot_upload_${Date.now()}`,
        target_version: a,
        phase: "succeeded",
        received_bytes: 28450816,
        total_bytes: 28450816,
        error_code: ""
      }, I.selfUpdate.stagedSlots.includes(a) || I.selfUpdate.stagedSlots.push(a), m(At().self_update);
    }),
    k.post(A("/usage-service/updates/slot/activate"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t), s = a.version || a.target_version || "2.0.0-beta.3", n = I.selfUpdate.runningVersion;
      return I.selfUpdate.runningVersion = s, I.selfUpdate.activeSlot = I.selfUpdate.activeSlot === "slot-a" ? "slot-b" : "slot-a", I.selfUpdate.rollbackAvailable = !0, I.selfUpdate.rollbackTargetVersion = n, I.selfUpdate.stagedSlots = I.selfUpdate.stagedSlots.filter((o) => o !== s), m({
        accepted: !0,
        target_version: s,
        trial_timeout_seconds: 60,
        attempt_id: `attempt_${Date.now()}`
      });
    }),
    k.post(A("/usage-service/updates/slot/rollback"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = I.selfUpdate.rollbackTargetVersion || mt;
      return I.selfUpdate.lastRolledBackSlot = I.selfUpdate.activeSlot, I.selfUpdate.activeSlot = I.selfUpdate.activeSlot === "slot-b" ? "slot-a" : "slot-b", I.selfUpdate.runningVersion = a, I.selfUpdate.rollbackAvailable = !1, I.selfUpdate.rollbackTargetVersion = "", m({
        accepted: !0,
        target_version: a,
        trial_timeout_seconds: 60,
        attempt_id: `rollback_${Date.now()}`
      });
    }),
    // CPA Runtime Updates (/usage-service/runtime/updates*)
    k.get(A("/usage-service/runtime/updates"), ({ request: t }) => {
      const e = v(t);
      return e || m(uo());
    }),
    k.post(A("/usage-service/runtime/updates/check"), ({ request: t }) => {
      const e = v(t);
      return e || m(uo());
    }),
    k.post(A("/usage-service/runtime/updates/prepare"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t), s = a.request_id || `cpa_prep_${Date.now()}`, n = a.target_version || I.cpaUpdate.targetVersion, o = (/* @__PURE__ */ new Date()).toISOString();
      return I.cpaUpdate.preparedVersion = n, I.cpaUpdate.lastOp = {
        request_id: s,
        target_version: n,
        phase: "prepare",
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: "succeeded",
        stage_phase: "verified",
        received_bytes: 24117248,
        total_bytes: 24117248,
        created_at: o,
        updated_at: o,
        completed_at: o
      }, m({
        request_id: s,
        target_version: n,
        expected_active_artifact_id: a.expected_active_artifact_id || I.cpaUpdate.activeArtifactId,
        phase: "prepare",
        runtime_operation_id: I.cpaUpdate.lastOp.runtime_operation_id,
        state: "succeeded",
        already_applied: !1
      });
    }),
    k.post(A("/usage-service/runtime/updates/prepare/upload"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = `cpa_upload_${Date.now()}`, s = I.cpaUpdate.targetVersion;
      return I.cpaUpdate.preparedVersion = s, m({
        request_id: a,
        target_version: s,
        expected_active_artifact_id: I.cpaUpdate.activeArtifactId,
        phase: "prepare",
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: "succeeded",
        already_applied: !1
      });
    }),
    k.post(A("/usage-service/runtime/updates/activate"), async ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = await U(t), s = a.request_id || `cpa_act_${Date.now()}`, n = a.target_version || I.cpaUpdate.targetVersion, o = a.expected_active_artifact_id || I.cpaUpdate.activeArtifactId;
      I.cpaUpdate.currentVersion = n, I.cpaUpdate.activeArtifactId = gd;
      const r = (/* @__PURE__ */ new Date()).toISOString();
      return I.cpaUpdate.lastOp = {
        request_id: s,
        target_version: n,
        phase: "activate",
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: "succeeded",
        stage_phase: "activated",
        received_bytes: 24117248,
        total_bytes: 24117248,
        created_at: r,
        updated_at: r,
        completed_at: r
      }, m({
        request_id: s,
        target_version: n,
        expected_active_artifact_id: o,
        phase: "activate",
        runtime_operation_id: I.cpaUpdate.lastOp.runtime_operation_id,
        state: "succeeded",
        already_applied: !1
      });
    }),
    k.post(A("/usage-service/runtime/updates/adopt-baseline"), ({ request: t }) => {
      const e = v(t);
      return e || (I.cpaUpdate.currentVersion = Ae, I.cpaUpdate.activeArtifactId = ht, m({
        active_artifact_id: ht,
        baseline: {
          pinned_version: Ae,
          pinned_artifact_id: ht,
          bundled_available: !0,
          adopt_baseline_available: !1,
          baseline_upgrade_available: !1
        }
      }));
    }),
    k.get(A("/usage-service/runtime/updates/operations/:requestId"), ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = String(t.requestId ?? "");
      return I.cpaUpdate.lastOp && I.cpaUpdate.lastOp.request_id === s ? m(I.cpaUpdate.lastOp) : m({
        request_id: s,
        target_version: I.cpaUpdate.targetVersion,
        phase: "prepare",
        runtime_operation_id: `rt_op_${s}`,
        state: "succeeded"
      });
    }),
    k.get(A("/v0/management/latest-version"), ({ request: t }) => {
      const e = v(t);
      return e || m(
        {
          "latest-version": `v${Ae}`,
          version: `v${Ae}`
        },
        200,
        N
      );
    }),
    // Plugins & Plugin Store & Sandboxed Plugin Resource
    k.get(A("/v0/management/plugins"), ({ request: t }) => {
      const e = v(t);
      return e || m(
        {
          plugins_enabled: !0,
          plugins_dir: "/data/cpa/plugins",
          plugins: I.plugins.map((a) => ({
            id: a.id,
            path: `/data/cpa/plugins/${a.id}.so`,
            configured: !0,
            registered: a.enabled,
            enabled: a.enabled,
            effective_enabled: a.enabled,
            supports_oauth: a.supports_oauth,
            metadata: j(a.metadata),
            config_fields: j(a.metadata.config_fields),
            menus: j(a.menus)
          }))
        },
        200,
        N
      );
    }),
    k.patch(A("/v0/management/plugins/:id/enabled"), async ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = await U(e), o = I.plugins.find((r) => r.id === s);
      return o ? (o.enabled = !!n.enabled, m({ id: o.id, enabled: o.enabled }, 200, N)) : O(404, "plugin_not_found", `Plugin ${s} not found`);
    }),
    k.delete(A("/v0/management/plugins/:id"), ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = I.plugins.length;
      return I.plugins = I.plugins.filter((o) => o.id !== s), I.plugins.length === n ? O(404, "plugin_not_found", `Plugin ${s} not found`) : m({ status: "ok", id: s, deleted: !0 }, 200, N);
    }),
    k.get(A("/v0/management/plugins/:id/config"), ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = I.plugins.find((o) => o.id === s);
      return n ? m({ config: j(n.config) }, 200, N) : O(404, "plugin_not_found", `Plugin ${s} not found`);
    }),
    k.put(A("/v0/management/plugins/:id/config"), async ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = I.plugins.find((i) => i.id === s);
      if (!n)
        return O(404, "plugin_not_found", `Plugin ${s} not found`);
      const o = await U(e), r = o && typeof o.config == "object" && o.config !== null ? o.config : o;
      return n.config = { ...r }, m({ status: "ok", config: j(n.config) }, 200, N);
    }),
    k.patch(A("/v0/management/plugins/:id/config"), async ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = I.plugins.find((r) => r.id === s);
      if (!n)
        return O(404, "plugin_not_found", `Plugin ${s} not found`);
      const o = await U(e);
      return n.config = { ...n.config, ...o }, m({ status: "ok", config: j(n.config) }, 200, N);
    }),
    k.get(A("/v0/management/plugin-store"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = new Set(I.plugins.map((s) => s.id));
      return m(
        {
          plugins_enabled: !0,
          sources: [
            { id: "official", name: "official", url: "https://github.com/router-for-me/plugins" },
            { id: "community", name: "community-registry", url: "https://plugins.example.invalid" }
          ],
          errors: [],
          plugins: lo.map((s) => {
            const n = I.plugins.find((o) => o.id === s.id);
            return {
              ...s,
              installed: a.has(s.id),
              installed_version: n?.metadata.version ?? ""
            };
          })
        },
        200,
        N
      );
    }),
    k.post(A("/v0/management/plugin-store/:id/install"), async ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = await U(e), o = lo.find((l) => l.id === s);
      if (!o)
        return O(404, "plugin_not_found", `Store plugin ${s} not found`);
      const r = n.version || o.version, i = I.plugins.find((l) => l.id === s);
      return i ? i.metadata.version = r : I.plugins.push({
        id: o.id,
        enabled: !0,
        supports_oauth: !1,
        metadata: {
          name: o.name,
          version: r,
          author: o.author,
          github_repository: o.repository,
          config_fields: []
        },
        menus: [],
        config: {}
      }), m(
        {
          status: "ok",
          id: o.id,
          version: r,
          installed: !0,
          restart_required: !1
        },
        200,
        N
      );
    }),
    k.get(
      "*/v0/resource/plugins/:pluginId/*",
      () => Rt(bd, "text/html; charset=utf-8")
    ),
    // Logs & Request Error Logs
    k.get(A("/v0/management/logs"), ({ request: t }) => {
      const e = v(t);
      if (e) return e;
      const a = new URL(t.url), s = Number(a.searchParams.get("after") ?? "0"), n = Math.floor(M() / 1e3), o = s >= n ? [] : I.logLines;
      return m(
        {
          lines: o,
          "line-count": I.logLines.length,
          "latest-timestamp": n,
          latestAfter: n,
          nextCursor: String(n)
        },
        200,
        N
      );
    }),
    k.delete(A("/v0/management/logs"), ({ request: t }) => {
      const e = v(t);
      return e || (I.logLines = [], m({ status: "ok" }, 200, N));
    }),
    k.get(A("/v0/management/request-error-logs"), ({ request: t }) => {
      const e = v(t);
      return e || m(
        {
          files: I.errorLogs.map(({ name: a, size: s, modified: n }) => ({ name: a, size: s, modified: n }))
        },
        200,
        N
      );
    }),
    k.get(A("/v0/management/request-error-logs/:filename"), ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.filename ?? "")), n = I.errorLogs.find((o) => o.name === s);
      return n ? Rt(n.content, "text/plain; charset=utf-8", 200, N) : O(404, "not_found", `Error log ${s} not found`);
    }),
    k.get(A("/v0/management/request-log-by-id/:id"), ({ params: t, request: e }) => {
      const a = v(e);
      if (a) return a;
      const s = decodeURIComponent(String(t.id ?? "")), n = kd(M()), r = (I.errorLogs.find((i) => i.id === s) ?? n.find((i) => i.id === s))?.content ?? `=== CPAMP Synthetic Request Log (${s}) ===
Status: 200 OK
Note: Synthetic demo request trace.`;
      return Rt(r, "text/plain; charset=utf-8", 200, N);
    })
  ];
}
const ct = [
  { id: "claude-sonnet-4-5", owned_by: "anthropic", display_name: "Claude Sonnet 4.5", type: "chat" },
  { id: "claude-opus-4-1", owned_by: "anthropic", display_name: "Claude Opus 4.1", type: "chat" },
  { id: "claude-haiku-4-5", owned_by: "anthropic", display_name: "Claude Haiku 4.5", type: "chat" },
  { id: "gpt-5.4", owned_by: "openai", display_name: "GPT-5.4", type: "responses" },
  { id: "gpt-5.3-codex", owned_by: "openai", display_name: "GPT-5.3 Codex", type: "responses" },
  { id: "gemini-2.5-pro", owned_by: "google", display_name: "Gemini 2.5 Pro", type: "chat" },
  { id: "gemini-2.5-flash", owned_by: "google", display_name: "Gemini 2.5 Flash", type: "chat" },
  { id: "qwen3-coder-plus", owned_by: "alibaba", display_name: "Qwen3 Coder Plus", type: "chat" },
  { id: "deepseek-reasoner", owned_by: "deepseek", display_name: "DeepSeek R1 Reasoner", type: "chat" },
  { id: "kimi-k2-thinking", owned_by: "moonshot", display_name: "Kimi K2 Thinking", type: "chat" }
];
function Vr() {
  const t = M(), e = [
    {
      id: "claude-pro-demo-01.json",
      name: "claude-pro-demo-01.json",
      runtime_id: "claude-pro-demo-01.json",
      auth_index: "auth_idx_claude_01",
      provider: "claude",
      type: "claude",
      email: "demo-claude-pro-01@example.invalid",
      account: "demo-claude-pro-01@example.invalid",
      label: "Claude Pro #1",
      account_id: "org_demo_claude_01",
      plan_type: "pro",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1842,
      modtime: te(18, t),
      created_at: qe(24, t),
      updated_at: te(18, t),
      last_refresh: Ce(3, t),
      expired: Je(6 * 36e5, t),
      priority: 10,
      weight: 100,
      note: "Primary interactive coding seat",
      excluded_models: []
    },
    {
      id: "claude-team-demo-02.json",
      name: "claude-team-demo-02.json",
      runtime_id: "claude-team-demo-02.json",
      auth_index: "auth_idx_claude_02",
      provider: "claude",
      type: "claude",
      email: "demo-claude-team-02@example.invalid",
      account: "demo-claude-team-02@example.invalid",
      label: "Claude Team #2",
      account_id: "org_demo_claude_02",
      plan_type: "team",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1910,
      modtime: te(9, t),
      created_at: qe(19, t),
      updated_at: te(9, t),
      last_refresh: Ce(2, t),
      expired: Je(7 * 36e5, t),
      priority: 10,
      weight: 120,
      note: "Team pool overflow seat",
      excluded_models: []
    },
    {
      id: "codex-plus-demo-01.json",
      name: "codex-plus-demo-01.json",
      runtime_id: "codex-plus-demo-01.json",
      auth_index: "auth_idx_codex_01",
      provider: "codex",
      type: "codex",
      email: "demo-codex-01@example.invalid",
      account: "demo-codex-01@example.invalid",
      label: "Codex Plus #1",
      account_id: "acct_demo_codex_01",
      plan_type: "plus",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 2140,
      modtime: te(14, t),
      created_at: qe(31, t),
      updated_at: te(14, t),
      last_refresh: Ce(3, t),
      expired: Je(18 * 36e5, t),
      priority: 10,
      weight: 100,
      excluded_models: []
    },
    {
      id: "codex-team-demo-02.json",
      name: "codex-team-demo-02.json",
      runtime_id: "codex-team-demo-02.json",
      auth_index: "auth_idx_codex_02",
      provider: "codex",
      type: "codex",
      email: "demo-codex-02@example.invalid",
      account: "demo-codex-02@example.invalid",
      label: "Codex Team #2",
      account_id: "acct_demo_codex_02",
      plan_type: "team",
      status: "cooling",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 2196,
      modtime: te(12, t),
      created_at: qe(15, t),
      updated_at: te(12, t),
      last_refresh: Ce(2, t),
      expired: Je(20 * 36e5, t),
      priority: 8,
      weight: 80,
      note: "5h window at 100%, auto-recover scheduled",
      excluded_models: []
    },
    {
      id: "gemini-cli-demo-01.json",
      name: "gemini-cli-demo-01.json",
      runtime_id: "gemini-cli-demo-01.json",
      auth_index: "auth_idx_gemini_01",
      provider: "gemini-cli",
      type: "gemini-cli",
      email: "demo-gemini-01@example.invalid",
      account: "demo-gemini-01@example.invalid",
      label: "Gemini CLI #1",
      project_id: "acme-staging-ai-01",
      plan_type: "code_assist",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1680,
      modtime: te(25, t),
      created_at: qe(28, t),
      updated_at: te(25, t),
      last_refresh: te(25, t),
      expired: Je(50 * 6e4, t),
      priority: 10,
      weight: 100,
      excluded_models: []
    },
    {
      id: "antigravity-demo-01.json",
      name: "antigravity-demo-01.json",
      runtime_id: "antigravity-demo-01.json",
      auth_index: "auth_idx_ag_01",
      provider: "antigravity",
      type: "antigravity",
      email: "demo-antigravity-01@example.invalid",
      account: "demo-antigravity-01@example.invalid",
      label: "Antigravity #1",
      project_id: "acme-ag-sandbox-01",
      plan_type: "pro",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1750,
      modtime: te(31, t),
      created_at: qe(12, t),
      updated_at: te(31, t),
      last_refresh: te(31, t),
      expired: Je(4 * 36e5, t),
      priority: 9,
      weight: 90,
      excluded_models: []
    },
    {
      id: "qwen-demo-01.json",
      name: "qwen-demo-01.json",
      runtime_id: "qwen-demo-01.json",
      auth_index: "auth_idx_qwen_01",
      provider: "qwen",
      type: "qwen",
      email: "demo-qwen-01@example.invalid",
      account: "demo-qwen-01@example.invalid",
      label: "Qwen Portal #1",
      account_id: "qwen_demo_01",
      plan_type: "free",
      status: "active",
      disabled: !1,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1520,
      modtime: Ce(2, t),
      created_at: qe(10, t),
      updated_at: Ce(2, t),
      last_refresh: Ce(2, t),
      expired: Je(12 * 36e5, t),
      priority: 6,
      weight: 60,
      excluded_models: []
    },
    {
      id: "kimi-demo-01.json",
      name: "kimi-demo-01.json",
      runtime_id: "kimi-demo-01.json",
      auth_index: "auth_idx_kimi_01",
      provider: "kimi",
      type: "kimi",
      email: "demo-kimi-01@example.invalid",
      account: "demo-kimi-01@example.invalid",
      label: "Kimi Staging #1",
      account_id: "kimi_demo_01",
      plan_type: "plus",
      status: "disabled",
      disabled: !0,
      unavailable: !1,
      runtime_only: !1,
      source: "file",
      size: 1490,
      modtime: te(42, t),
      created_at: qe(9, t),
      updated_at: te(42, t),
      last_refresh: Ce(5, t),
      priority: 5,
      weight: 50,
      note: "Auto-disabled after 401 refresh failure (pending reauth)",
      excluded_models: []
    }
  ], a = {
    claude: [
      {
        id: "claude-grp-1",
        name: "Anthropic Enterprise Direct",
        alias: "Anthropic Enterprise Direct",
        "api-key": "sk-ant-demo-0000000000000000000001a9",
        keys: [{ "api-key": "sk-ant-demo-0000000000000000000001a9" }],
        "base-url": "https://api.anthropic.example.invalid",
        models: [
          { name: "claude-sonnet-4-5", "display-name": "Claude Sonnet 4.5", priority: 10 },
          { name: "claude-opus-4-1", "display-name": "Claude Opus 4.1", priority: 10 }
        ],
        priority: 10,
        weight: 100
      }
    ],
    codex: [
      {
        id: "codex-grp-1",
        name: "OpenAI Responses Direct",
        alias: "OpenAI Responses Direct",
        "api-key": "sk-proj-demo-0000000000000000000002b8",
        keys: [{ "api-key": "sk-proj-demo-0000000000000000000002b8" }],
        "base-url": "https://api.openai.example.invalid/v1",
        models: [
          { name: "gpt-5.4", "display-name": "GPT-5.4", priority: 10 },
          { name: "gpt-5.3-codex", "display-name": "GPT-5.3 Codex", priority: 10 }
        ],
        priority: 10,
        weight: 100
      }
    ],
    gemini: [
      {
        id: "gemini-grp-1",
        name: "Google AI Studio Pool",
        alias: "Google AI Studio Pool",
        "api-key": "AIzaSyDemo000000000000000000000003c7",
        keys: [{ "api-key": "AIzaSyDemo000000000000000000000003c7" }],
        models: [
          { name: "gemini-2.5-pro", "display-name": "Gemini 2.5 Pro", priority: 10 },
          { name: "gemini-2.5-flash", "display-name": "Gemini 2.5 Flash", priority: 8 }
        ],
        priority: 9,
        weight: 90
      }
    ],
    vertex: [
      {
        id: "vertex-grp-1",
        name: "GCP Vertex US-Central1",
        alias: "GCP Vertex US-Central1",
        "api-key": "ya29.demo_synthetic_vertex_token_04d6",
        keys: [{ "api-key": "ya29.demo_synthetic_vertex_token_04d6" }],
        "base-url": "https://us-central1-aiplatform.example.invalid",
        prefix: "vertex/",
        models: [{ name: "claude-sonnet-4-5@20250929", alias: "claude-sonnet-4-5" }],
        priority: 7,
        weight: 70
      }
    ],
    "openai-compatibility": [
      {
        id: "oai-compat-deepseek",
        name: "DeepSeek Official Compat",
        "base-url": "https://api.deepseek.example.invalid/v1",
        "api-key-entries": [
          { "api-key": "sk-deepseek-demo-00000000000005e5" }
        ],
        models: [
          { name: "deepseek-reasoner", "display-name": "DeepSeek R1 Reasoner" },
          { name: "deepseek-chat", "display-name": "DeepSeek V3 Chat" }
        ],
        priority: 8
      },
      {
        id: "oai-compat-dashscope",
        name: "Alibaba Bailian Coding",
        "base-url": "https://dashscope.example.invalid/compatible-mode/v1",
        "api-key-entries": [
          { "api-key": "sk-bailian-demo-00000000000006f4" }
        ],
        models: [{ name: "qwen3-coder-plus", "display-name": "Qwen3 Coder Plus" }],
        priority: 8
      }
    ],
    interactions: [],
    xai: [],
    meta: []
  }, s = t - 5 * 6e4, n = s + 4200;
  return {
    credentials: e,
    oauthExcluded: {
      claude: ["claude-3-haiku-20240307"],
      codex: ["gpt-4o-mini-realtime-preview"]
    },
    oauthModelAlias: {
      claude: [{ name: "claude-sonnet-4-5-20250929", alias: "claude-sonnet-4-5", "display-name": "Claude Sonnet 4.5" }],
      codex: [{ name: "codex-mini-latest", alias: "gpt-5.3-codex", "display-name": "GPT-5.3 Codex" }]
    },
    oauthSessions: {},
    providerFamilies: a,
    v8EtagCounter: 1,
    v0Config: {
      debug: !1,
      "proxy-url": "",
      "request-retry": 2,
      "quota-exceeded": {
        "switch-project": !0,
        "switch-preview-model": !0
      },
      "request-log": !0,
      "logging-to-file": !0,
      "logs-max-total-size-mb": 128,
      "error-logs-max-files": 20,
      "ws-auth": !0,
      "force-model-prefix": !1,
      routing: { strategy: "round-robin" },
      plugins: { enabled: !0 },
      "usage-statistics-enabled": !0,
      "api-keys": ["cpamp_sk_demo_7f3a", "cpamp_sk_demo_9c4b", "cpamp_sk_demo_4d8e"]
    },
    configYaml: [
      "# CPAMP Embedded CPA v8 Configuration (Synthetic Demo)",
      "port: 8317",
      "auth-dir: /data/cpa/auth",
      "request-retry: 2",
      "request-log: true",
      "logging-to-file: true",
      "usage-statistics-enabled: true",
      "routing:",
      "  strategy: round-robin",
      "quota-exceeded:",
      "  switch-project: true",
      "  switch-preview-model: true"
    ].join(`
`),
    inspectionRuns: [
      {
        run: {
          id: 1,
          triggerType: "scheduled",
          status: "completed",
          startedAtMs: s,
          finishedAtMs: n,
          totalFiles: 2,
          probeSetCount: 2,
          sampledCount: 2,
          disabledCount: 0,
          enabledCount: 2,
          deleteCount: 0,
          disableCount: 0,
          enableCount: 0,
          reauthCount: 0,
          keepCount: 2,
          createdAtMs: s,
          updatedAtMs: n,
          active: !1,
          cancellable: !1
        },
        results: [
          {
            id: 11,
            runId: 1,
            accountKey: "codex:acct_demo_codex_01",
            fileName: "codex-plus-demo-01.json",
            displayAccount: "demo-codex-01@example.invalid",
            runtimeId: "codex-plus-demo-01.json",
            accountSnapshot: "demo-codex-01@example.invalid",
            authIndex: "auth_idx_codex_01",
            accountId: "acct_demo_codex_01",
            provider: "codex",
            disabled: !1,
            status: "ok",
            state: "healthy",
            action: "keep",
            actionReason: "Quota healthy (5h: 61%, 7d: 54%)",
            actionStatus: "none",
            statusCode: 200,
            usedPercent: 61,
            isQuota: !1,
            autoRecoverEligible: !1,
            planType: "plus",
            quotaInventoryObserved: !0,
            quotaWindows: [
              {
                id: "five-hour",
                labelKey: "codex_quota.primary_window",
                usedPercent: 61,
                resetAtMs: t + 2 * 36e5,
                resetAccuracy: "exact",
                limitWindowSeconds: 18e3
              },
              {
                id: "weekly",
                labelKey: "codex_quota.secondary_window",
                usedPercent: 54,
                resetAtMs: t + 4 * 864e5,
                resetAccuracy: "exact",
                limitWindowSeconds: 604800
              }
            ],
            createdAtMs: n
          },
          {
            id: 12,
            runId: 1,
            accountKey: "codex:acct_demo_codex_02",
            fileName: "codex-team-demo-02.json",
            displayAccount: "demo-codex-02@example.invalid",
            runtimeId: "codex-team-demo-02.json",
            accountSnapshot: "demo-codex-02@example.invalid",
            authIndex: "auth_idx_codex_02",
            accountId: "acct_demo_codex_02",
            provider: "codex",
            disabled: !1,
            status: "quota_exhausted",
            state: "cooldown",
            action: "keep",
            actionReason: "5h window exhausted (100%), managed by quota cooldown worker",
            actionStatus: "none",
            statusCode: 429,
            usedPercent: 100,
            isQuota: !0,
            autoRecoverEligible: !0,
            planType: "team",
            quotaInventoryObserved: !0,
            quotaWindows: [
              {
                id: "five-hour",
                labelKey: "codex_quota.primary_window",
                usedPercent: 100,
                resetAtMs: t + 94 * 6e4,
                resetAccuracy: "exact",
                limitWindowSeconds: 18e3
              },
              {
                id: "weekly",
                labelKey: "codex_quota.secondary_window",
                usedPercent: 79,
                resetAtMs: t + 3 * 864e5,
                resetAccuracy: "exact",
                limitWindowSeconds: 604800
              }
            ],
            createdAtMs: n
          }
        ],
        logs: [
          {
            id: 101,
            runId: 1,
            level: "info",
            message: "Sampled 2 Codex OAuth credentials (workers=4)",
            createdAtMs: s + 400
          },
          {
            id: 102,
            runId: 1,
            level: "info",
            message: "Inspection completed: 1 healthy, 1 cooling down (auto-recover armed)",
            createdAtMs: n
          }
        ]
      }
    ],
    nextInspectionRunId: 2
  };
}
let T = Vr();
function xd() {
  T = Vr();
}
function ia() {
  return `"v8-demo-etag-${T.v8EtagCounter}"`;
}
function ea() {
  return T.v8EtagCounter += 1, ia();
}
function ho(t, e) {
  const a = e - 3e5;
  if (t.provider === "claude") {
    const n = t.auth_index === "auth_idx_claude_01", o = n ? 42 : 28, r = n ? 38 : 21;
    return [
      {
        provider_window_id: "five_hour",
        window_kind: "five_hour",
        window_mode: "rolling",
        model_scope_kind: "all",
        source: "response_header",
        observed_at_ms: a,
        boundary_accuracy: "exact",
        cycle_start_ms: e - 3 * 36e5,
        cycle_end_ms: e + 2 * 36e5,
        duration_seconds: 18e3,
        used_percent: o,
        remaining_percent: 100 - o,
        plan_type: t.plan_type,
        stale: !1
      },
      {
        provider_window_id: "weekly",
        window_kind: "weekly",
        window_mode: "rolling",
        model_scope_kind: "all",
        source: "response_header",
        observed_at_ms: a,
        boundary_accuracy: "exact",
        cycle_start_ms: e - 3 * 864e5,
        cycle_end_ms: e + 4 * 864e5,
        duration_seconds: 604800,
        used_percent: r,
        remaining_percent: 100 - r,
        plan_type: t.plan_type,
        stale: !1
      }
    ];
  }
  if (t.provider === "codex") {
    const n = t.auth_index === "auth_idx_codex_02", o = n ? 100 : 61, r = n ? 79 : 54;
    return [
      {
        provider_window_id: "primary",
        window_kind: "five_hour",
        window_mode: "rolling",
        model_scope_kind: "all",
        source: "api_query",
        observed_at_ms: a,
        boundary_accuracy: "exact",
        cycle_start_ms: e - 200 * 6e4,
        cycle_end_ms: e + (n ? 94 * 6e4 : 120 * 6e4),
        duration_seconds: 18e3,
        used_percent: o,
        remaining_percent: 100 - o,
        plan_type: t.plan_type,
        reset_credits_available: n ? 0 : 2,
        stale: !1
      },
      {
        provider_window_id: "secondary",
        window_kind: "weekly",
        window_mode: "rolling",
        model_scope_kind: "all",
        source: "api_query",
        observed_at_ms: a,
        boundary_accuracy: "exact",
        cycle_start_ms: e - 4 * 864e5,
        cycle_end_ms: e + 3 * 864e5,
        duration_seconds: 604800,
        used_percent: r,
        remaining_percent: 100 - r,
        plan_type: t.plan_type,
        stale: !1
      }
    ];
  }
  const s = t.disabled ? 96 : 34;
  return [
    {
      provider_window_id: "daily",
      window_kind: "rolling_24h",
      window_mode: "rolling",
      model_scope_kind: "all",
      source: "api_query",
      observed_at_ms: a,
      boundary_accuracy: "derived",
      cycle_start_ms: e - 10 * 36e5,
      cycle_end_ms: e + 14 * 36e5,
      duration_seconds: 86400,
      used_percent: s,
      remaining_percent: 100 - s,
      plan_type: t.plan_type,
      stale: !1
    }
  ];
}
function Sd() {
  return {
    ...j(T.v0Config),
    "gemini-api-key": j(T.providerFamilies.gemini ?? []),
    "claude-api-key": j(T.providerFamilies.claude ?? []),
    "codex-api-key": j(T.providerFamilies.codex ?? []),
    "vertex-api-key": j(T.providerFamilies.vertex ?? []),
    "openai-compatibility": j(T.providerFamilies["openai-compatibility"] ?? []),
    "xai-api-key": j(T.providerFamilies.xai ?? []),
    "meta-api-key": j(T.providerFamilies.meta ?? []),
    "interactions-api-key": j(T.providerFamilies.interactions ?? []),
    "oauth-excluded-models": j(T.oauthExcluded),
    "oauth-model-alias": j(T.oauthModelAlias)
  };
}
function Cd() {
  const e = [
    ["gemini-api-key", "gemini"],
    ["claude-api-key", "claude"],
    ["codex-api-key", "codex"],
    ["vertex-api-key", "vertex"],
    ["xai-api-key", "xai"],
    ["meta-api-key", "meta"],
    ["interactions-api-key", "interactions"],
    ["openai-compatibility", "openai-compatibility"]
  ].flatMap(([a, s]) => [
    k.get(A(`/v0/management/${a}`), ({ request: n }) => {
      const o = v(n);
      return o || m(
        { [a]: j(T.providerFamilies[s] ?? []) },
        200,
        N
      );
    }),
    k.put(A(`/v0/management/${a}`), async ({ request: n }) => {
      const o = v(n);
      if (o) return o;
      const r = await U(n), i = Array.isArray(r) ? r : r[a] ?? [];
      return T.providerFamilies[s] = j(i), ea(), m({ status: "ok" }, 200, N);
    }),
    k.patch(A(`/v0/management/${a}`), async ({ request: n }) => {
      const o = v(n);
      if (o) return o;
      const r = await U(n), i = T.providerFamilies[s] ?? [];
      return typeof r.index == "number" && r.value && i[r.index] && (i[r.index] = j(r.value)), ea(), m({ status: "ok" }, 200, N);
    }),
    k.delete(A(`/v0/management/${a}`), ({ request: n }) => {
      const o = v(n);
      if (o) return o;
      const r = new URL(n.url), i = r.searchParams.get("index"), l = r.searchParams.get("api-key"), c = r.searchParams.get("name"), u = T.providerFamilies[s] ?? [];
      if (i !== null) {
        const d = Number(i);
        Number.isInteger(d) && d >= 0 && d < u.length && u.splice(d, 1);
      } else l ? T.providerFamilies[s] = u.filter((d) => d["api-key"] !== l) : c && (T.providerFamilies[s] = u.filter((d) => d.name !== c));
      return ea(), m({ status: "ok" }, 200, N);
    })
  ]);
  return [
    // Credentials (CPA v8 + v0 auth-files)
    k.get(A("/v8/management/credentials"), ({ request: a }) => {
      const s = v(a);
      return s || m(
        { files: j(T.credentials) },
        200,
        { ...N, ETag: ia() }
      );
    }),
    k.get(A("/v0/management/auth-files"), ({ request: a }) => {
      const s = v(a);
      return s || m({ files: j(T.credentials) }, 200, N);
    }),
    k.patch(A("/v0/management/auth-files/status"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = String(n.name ?? "").trim(), r = T.credentials.find(
        (i) => i.name === o || i.id === o || i.runtime_id === o
      );
      return r ? (r.disabled = !!n.disabled, r.status = r.disabled ? "disabled" : "active", r.updated_at = (/* @__PURE__ */ new Date()).toISOString(), m({ status: "ok", disabled: r.disabled }, 200, N)) : O(404, "not_found", `Credential ${o} not found`);
    }),
    k.patch(A("/v0/management/auth-files/fields"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = T.credentials.find(
        (r) => r.name === n.name || r.auth_index === n.auth_index
      );
      return o && (typeof n.note == "string" && (o.note = n.note), typeof n.priority == "number" && (o.priority = n.priority), typeof n.weight == "number" && (o.weight = n.weight), o.updated_at = (/* @__PURE__ */ new Date()).toISOString()), m({ status: "ok" }, 200, N);
    }),
    k.post(A("/v0/management/auth-files"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = T.credentials.length + 1, o = `uploaded-demo-${n}.json`, r = (/* @__PURE__ */ new Date()).toISOString();
      return T.credentials.unshift({
        id: o,
        name: o,
        runtime_id: o,
        auth_index: `auth_idx_upload_${n}`,
        provider: "codex",
        type: "codex",
        email: `demo-uploaded-${n}@example.invalid`,
        account: `demo-uploaded-${n}@example.invalid`,
        label: `Uploaded Demo #${n}`,
        account_id: `acct_demo_upload_${n}`,
        plan_type: "plus",
        status: "active",
        disabled: !1,
        unavailable: !1,
        runtime_only: !1,
        source: "file",
        size: 1820,
        modtime: r,
        created_at: r,
        updated_at: r,
        last_refresh: r,
        priority: 10,
        weight: 100,
        excluded_models: []
      }), m(
        { status: "ok", uploaded: 1, files: [o], failed: [] },
        200,
        N
      );
    }),
    k.delete(A("/v0/management/auth-files"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url), o = n.searchParams.get("name");
      if (n.searchParams.get("all") === "true") {
        const i = T.credentials.map((l) => l.name);
        return T.credentials = [], m(
          { status: "ok", deleted: i.length, files: i, failed: [] },
          200,
          N
        );
      }
      if (o) {
        const i = T.credentials.length;
        return T.credentials = T.credentials.filter((l) => l.name !== o && l.id !== o), m(
          {
            status: "ok",
            deleted: i - T.credentials.length,
            files: i !== T.credentials.length ? [o] : [],
            failed: []
          },
          200,
          N
        );
      }
      return m({ status: "ok", deleted: 0, files: [], failed: [] }, 200, N);
    }),
    k.get(A("/v0/management/auth-files/download"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const o = new URL(a.url).searchParams.get("name") ?? "demo-credential.json", r = T.credentials.find((i) => i.name === o);
      return m(
        {
          type: r?.provider ?? "codex",
          email: r?.email ?? "demo@example.invalid",
          synthetic_demo_only: !0,
          token_redacted: "SYNTHETIC_DEMO_CREDENTIAL_DO_NOT_USE"
        },
        200,
        N
      );
    }),
    k.get(A("/v0/management/auth-files/models"), ({ request: a }) => {
      const s = v(a);
      return s || m({ models: ct }, 200, N);
    }),
    k.get(A("/v0/management/model-definitions/:channel"), ({ request: a }) => {
      const s = v(a);
      return s || m({ models: ct }, 200, N);
    }),
    k.post(A("/v0/management/reset-quota"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = String(n.auth_index ?? ""), r = T.credentials.find((i) => i.auth_index === o);
      return r && r.status === "cooling" && (r.status = "active"), m(
        { status: "ok", auth_index: o, models: ["gpt-5.3-codex"] },
        200,
        N
      );
    }),
    // OAuth Excluded Models & Model Alias
    k.get(A("/v0/management/oauth-excluded-models"), ({ request: a }) => {
      const s = v(a);
      return s || m({ "oauth-excluded-models": j(T.oauthExcluded) }, 200, N);
    }),
    k.patch(A("/v0/management/oauth-excluded-models"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return n.provider && (T.oauthExcluded[n.provider] = Array.isArray(n.models) ? [...n.models] : []), m({ status: "ok" }, 200, N);
    }),
    k.put(A("/v0/management/oauth-excluded-models"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return T.oauthExcluded = j(n), m({ status: "ok" }, 200, N);
    }),
    k.delete(A("/v0/management/oauth-excluded-models"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("provider");
      return n && delete T.oauthExcluded[n], m({ status: "ok" }, 200, N);
    }),
    k.get(A("/v0/management/oauth-model-alias"), ({ request: a }) => {
      const s = v(a);
      return s || m({ "oauth-model-alias": j(T.oauthModelAlias) }, 200, N);
    }),
    k.patch(A("/v0/management/oauth-model-alias"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return n.channel && (!n.aliases || n.aliases.length === 0 ? delete T.oauthModelAlias[n.channel] : T.oauthModelAlias[n.channel] = j(n.aliases)), m({ status: "ok" }, 200, N);
    }),
    k.delete(A("/v0/management/oauth-model-alias"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("channel");
      return n && delete T.oauthModelAlias[n], m({ status: "ok" }, 200, N);
    }),
    // Quota Snapshots & API-Call Proxy
    k.get(A("/v0/management/quota-snapshots"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = M();
      return m({
        generated_at_ms: n,
        items: T.credentials.map((o) => ({
          row_key: o.id,
          account_key: `${o.provider}:${o.account_id ?? o.project_id ?? o.email}`,
          provider: o.provider,
          windows: ho(o, n)
        }))
      });
    }),
    k.post(A("/v0/management/quota-snapshots"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = M();
      return m({
        observed_at_ms: o,
        items: (n.entries ?? []).map((r, i) => ({
          row_key: r.row_key,
          account_key: `${r.provider}:demo_${i}`,
          provider: r.provider,
          inserted_count: r.windows?.length ?? 1
        }))
      });
    }),
    k.post(A("/v0/management/quota-snapshots/query"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = M(), r = (n.accounts ?? []).map((i) => {
        const l = T.credentials.find(
          (c) => c.name === i.account?.auth_file_snapshot || c.auth_index === i.account?.auth_index || c.email === i.account?.account_snapshot
        ) ?? T.credentials.find((c) => c.provider === i.provider) ?? T.credentials[0];
        return {
          row_key: i.row_key,
          account_key: `${i.provider}:${l?.account_id ?? l?.email ?? i.row_key}`,
          provider: i.provider,
          windows: l ? ho(l, o) : []
        };
      });
      return m({ generated_at_ms: o, items: r });
    }),
    k.post(A("/v0/management/api-call"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = String(n.url ?? ""), r = String(n.authIndex ?? n.auth_index ?? ""), i = M(), l = new Date(i).toUTCString(), c = { "content-type": ["application/json"], date: [l] };
      let u;
      if (o.includes("/api/oauth/profile"))
        u = r === "auth_idx_claude_02" ? {
          account: { has_claude_pro: !1, has_claude_max: !1 },
          organization: { organization_type: "claude_team", subscription_status: "active" }
        } : {
          account: { has_claude_pro: !0, has_claude_max: !1 },
          organization: { organization_type: "personal", subscription_status: "active" }
        };
      else if (o.includes("/api/oauth/usage")) {
        const d = r === "auth_idx_claude_02";
        u = {
          five_hour: {
            utilization: d ? 84 : 42,
            resets_at: new Date(i + (d ? 78 * 6e4 : 145 * 6e4)).toISOString()
          },
          seven_day: {
            utilization: d ? 68 : 38,
            resets_at: new Date(i + (d ? 3 * 864e5 : 4 * 864e5)).toISOString()
          },
          seven_day_sonnet: {
            utilization: d ? 72 : 51,
            resets_at: new Date(i + 4 * 864e5).toISOString()
          }
        };
      } else if (o.includes(":loadCodeAssist"))
        u = {
          paidTier: { id: "g1-pro-tier", name: "Google AI Pro" },
          currentTier: { id: "g1-pro-tier", name: "Google AI Pro" }
        };
      else if (o.includes(":retrieveUserQuotaSummary") || o.includes(":fetchAvailableModels"))
        u = {
          models: {
            "claude-sonnet-4-6": {
              displayName: "Claude Sonnet 4.6",
              quotaInfo: {
                remainingFraction: 0.64,
                resetTime: new Date(i + 135 * 6e4).toISOString()
              }
            },
            "gemini-3-pro-high": {
              displayName: "Gemini 3 Pro",
              quotaInfo: {
                remainingFraction: 0.78,
                resetTime: new Date(i + 190 * 6e4).toISOString()
              }
            },
            "gemini-2.5-flash": {
              displayName: "Gemini 2.5 Flash",
              quotaInfo: {
                remainingFraction: 0.88,
                resetTime: new Date(i + 220 * 6e4).toISOString()
              }
            }
          }
        };
      else if (o.includes("/coding/v1/usages"))
        u = {
          usage: {
            used: 312,
            limit: 400,
            resetTime: new Date(i + 2 * 864e5).toISOString()
          },
          limits: [
            {
              window: { duration: 5, timeUnit: "TIME_UNIT_HOUR" },
              detail: {
                used: 68,
                limit: 100,
                resetTime: new Date(i + 95 * 6e4).toISOString()
              }
            }
          ]
        };
      else if (o.includes("/rate-limit-reset-credits")) {
        const d = r === "auth_idx_codex_02";
        u = {
          available_count: d ? 0 : 2,
          credits: d ? [] : [
            {
              id: "rc_demo_01",
              status: "available",
              expires_at: new Date(i + 14 * 864e5).toISOString()
            },
            {
              id: "rc_demo_02",
              status: "available",
              expires_at: new Date(i + 21 * 864e5).toISOString()
            }
          ]
        };
      } else {
        const d = r === "auth_idx_codex_02";
        u = {
          plan_type: d ? "team" : "plus",
          rate_limit: {
            allowed: !d,
            limit_reached: d,
            primary_window: {
              used_percent: d ? 100 : 61,
              limit_window_seconds: 18e3,
              reset_at: Math.floor((i + (d ? 94 * 6e4 : 120 * 6e4)) / 1e3)
            },
            secondary_window: {
              used_percent: d ? 79 : 54,
              limit_window_seconds: 604800,
              reset_at: Math.floor((i + (d ? 3 * 864e5 : 4 * 864e5)) / 1e3)
            }
          },
          rate_limit_reset_credits: {
            available_count: d ? 0 : 2
          }
        };
      }
      return m(
        {
          status_code: 200,
          header: c,
          body: JSON.stringify(u)
        },
        200,
        N
      );
    }),
    // Codex Inspection
    k.get(A("/v0/management/codex-inspection/runs"), ({ request: a }) => {
      const s = v(a);
      return s || m({ items: T.inspectionRuns.map((n) => j(n.run)) });
    }),
    k.get(A("/v0/management/codex-inspection/runs/:id"), ({ params: a, request: s }) => {
      const n = v(s);
      if (n) return n;
      const o = Number(a.id), r = T.inspectionRuns.find((i) => i.run.id === o) ?? T.inspectionRuns[0];
      return r ? m(j(r)) : O(404, "not_found", "Inspection run not found");
    }),
    k.post(A("/v0/management/codex-inspection/run"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = M(), o = T.nextInspectionRunId++, r = j(T.inspectionRuns[0]);
      return r.run.id = o, r.run.triggerType = "manual", r.run.startedAtMs = n - 850, r.run.finishedAtMs = n, r.run.createdAtMs = n - 850, r.run.updatedAtMs = n, r.results = r.results.map((i, l) => ({
        ...i,
        id: o * 100 + l + 1,
        runId: o,
        createdAtMs: n
      })), r.logs = [
        {
          id: o * 100 + 1,
          runId: o,
          level: "info",
          message: "Manual synthetic Codex inspection completed across 2 credentials.",
          createdAtMs: n
        }
      ], T.inspectionRuns.unshift(r), m(j(r));
    }),
    k.post(A("/v0/management/codex-inspection/runs/:id/cancel"), ({ params: a, request: s }) => {
      const n = v(s);
      if (n) return n;
      const o = Number(a.id), r = T.inspectionRuns.find((i) => i.run.id === o) ?? T.inspectionRuns[0];
      return m(j(r));
    }),
    k.post(A("/v0/management/codex-inspection/runs/:id/actions"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return m({
        outcomes: (n.resultIds ?? []).map((o) => ({
          resultId: o,
          fileName: "codex-team-demo-02.json",
          displayAccount: "demo-codex-02@example.invalid",
          action: "keep",
          status: "applied",
          success: !0
        }))
      });
    }),
    // OAuth & SIWC Simulation (v8 + v0)
    k.post(A("/v8/management/oauth/siwc/bind"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a), o = `demo_siwc_${Date.now()}`;
      return T.oauthSessions[o] = { provider: "claude", status: "ok", createdAtMs: M() }, m({
        status: "ok",
        state: o,
        url: `https://auth.example.invalid/siwc/authorize?state=${o}&seat=${encodeURIComponent(n.name ?? "demo")}`
      });
    }),
    k.get(A("/v8/management/oauth/status"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("state") ?? "", o = T.oauthSessions[n];
      return m({ status: o?.status ?? "ok", state: n });
    }),
    k.post(A("/v8/management/oauth/callback"), ({ request: a }) => {
      const s = v(a);
      return s || m({ status: "ok" });
    }),
    k.delete(A("/v8/management/oauth/session"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("state") ?? "";
      return delete T.oauthSessions[n], m({ status: "ok" });
    }),
    k.get(A("/v0/management/:providerAuthUrl"), ({ params: a, request: s }) => {
      const n = String(a.providerAuthUrl ?? "");
      if (!n.endsWith("-auth-url")) return;
      const o = v(s);
      if (o) return o;
      const r = n.slice(0, -9), i = `demo_oauth_${r}_${Date.now()}`;
      return T.oauthSessions[i] = { provider: r, status: "ok", createdAtMs: M() }, m(
        {
          status: "ok",
          url: `https://auth.example.invalid/oauth/${r}?state=${i}&demo=1`,
          state: i
        },
        200,
        N
      );
    }),
    k.get(A("/v0/management/get-auth-status"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("state") ?? "", o = T.oauthSessions[n];
      return m({ status: o?.status ?? "ok" }, 200, N);
    }),
    k.post(A("/v0/management/oauth-callback"), ({ request: a }) => {
      const s = v(a);
      return s || m({ status: "ok" }, 200, N);
    }),
    k.delete(A("/v0/management/oauth-session"), ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = new URL(a.url).searchParams.get("state") ?? "";
      return delete T.oauthSessions[n], m({ status: "ok" }, 200, N);
    }),
    // AI Providers (CPA v8 + v0), Models & Config
    k.get(A("/v8/management/config/api-keys"), ({ request: a }) => {
      const s = v(a);
      return s || m(
        j(T.providerFamilies),
        200,
        { ...N, ETag: ia() }
      );
    }),
    k.get(A("/v8/management/config/api-keys/:family"), ({ params: a, request: s }) => {
      const n = v(s);
      if (n) return n;
      const o = String(a.family ?? ""), r = T.providerFamilies[o];
      return r ? m(
        j(r),
        200,
        { ...N, ETag: ia() }
      ) : O(404, "not_found", `Unknown provider family: ${o}`);
    }),
    k.put(A("/v8/management/config/api-keys/:family"), async ({ params: a, request: s }) => {
      const n = v(s);
      if (n) return n;
      const o = String(a.family ?? ""), r = await U(s), i = Array.isArray(r) ? r : r.groups ?? [];
      T.providerFamilies[o] = i.map((c, u) => ({
        ...c,
        id: c.id || `${o}-grp-${u + 1}-${ee(JSON.stringify(c)).slice(0, 6)}`
      }));
      const l = ea();
      return m(
        j(T.providerFamilies[o]),
        200,
        { ...N, ETag: l }
      );
    }),
    ...e,
    // Models & Refresh
    k.post(A("/v8/management/models/refresh"), ({ request: a }) => {
      const s = v(a);
      return s || m(
        { status: "ok", refreshed: ct.length, data: ct },
        200,
        N
      );
    }),
    k.get(
      A("/v1/models"),
      () => m({
        object: "list",
        data: ct.map((a) => ({
          id: a.id,
          object: "model",
          created: 176e7,
          owned_by: a.owned_by,
          display_name: a.display_name
        }))
      })
    ),
    k.get(
      A("/models"),
      () => m({
        object: "list",
        data: ct.map((a) => ({
          id: a.id,
          object: "model",
          created: 176e7,
          owned_by: a.owned_by,
          display_name: a.display_name
        }))
      })
    ),
    // Legacy /v0/management/config & config.yaml & leaf settings
    k.get(A("/v0/management/config"), ({ request: a }) => {
      const s = v(a);
      return s || m(Sd(), 200, N);
    }),
    k.get(A("/v0/management/config.yaml"), ({ request: a }) => {
      const s = v(a);
      return s || Rt(T.configYaml, "application/yaml; charset=utf-8", 200, N);
    }),
    k.put(A("/v0/management/config.yaml"), async ({ request: a }) => {
      const s = v(a);
      return s || (T.configYaml = await a.text(), m({ status: "ok" }, 200, N));
    }),
    k.get(A("/v0/management/api-keys"), ({ request: a }) => {
      const s = v(a);
      return s || m({ "api-keys": [...T.v0Config["api-keys"]] }, 200, N);
    }),
    k.put(A("/v0/management/api-keys"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return Array.isArray(n) && (T.v0Config["api-keys"] = [...n]), m({ status: "ok" }, 200, N);
    }),
    k.get(A("/v0/management/routing/strategy"), ({ request: a }) => {
      const s = v(a);
      return s || m({ strategy: T.v0Config.routing.strategy }, 200, N);
    }),
    k.put(A("/v0/management/routing/strategy"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return n.value && (T.v0Config.routing.strategy = n.value), m({ status: "ok" }, 200, N);
    }),
    k.get(A("/v0/management/logs-max-total-size-mb"), ({ request: a }) => {
      const s = v(a);
      return s || m({ value: T.v0Config["logs-max-total-size-mb"] }, 200, N);
    }),
    k.put(A("/v0/management/logs-max-total-size-mb"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return typeof n.value == "number" && (T.v0Config["logs-max-total-size-mb"] = n.value), m({ status: "ok" }, 200, N);
    }),
    k.get(A("/v0/management/error-logs-max-files"), ({ request: a }) => {
      const s = v(a);
      return s || m({ value: T.v0Config["error-logs-max-files"] }, 200, N);
    }),
    k.put(A("/v0/management/error-logs-max-files"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return typeof n.value == "number" && (T.v0Config["error-logs-max-files"] = n.value), m({ status: "ok" }, 200, N);
    }),
    k.get(A("/v0/management/force-model-prefix"), ({ request: a }) => {
      const s = v(a);
      return s || m({ value: T.v0Config["force-model-prefix"] }, 200, N);
    }),
    k.put(A("/v0/management/force-model-prefix"), async ({ request: a }) => {
      const s = v(a);
      if (s) return s;
      const n = await U(a);
      return typeof n.value == "boolean" && (T.v0Config["force-model-prefix"] = n.value), m({ status: "ok" }, 200, N);
    }),
    k.post(A("/v0/management/cpa-connection/validate"), ({ request: a }) => {
      const s = v(a);
      return s || m({ valid: !0, version: "8.0.55" });
    })
  ];
}
function Ed() {
  vd(), xd();
}
function Id() {
  return [
    ...wd(),
    ...Cd()
  ];
}
function Ad() {
  return [
    ...ad(),
    ...fd(),
    ...Id()
  ];
}
function Pd() {
  J0(), ld(), Ed();
}
const jd = `${tt}/mockServiceWorker.js`, Td = `${tt}/`;
function Md() {
  const t = document.getElementById("cpamp-demo-manifest");
  if (!t || !t.textContent)
    throw new Error("Missing #cpamp-demo-manifest script element");
  const e = JSON.parse(t.textContent);
  if (!e || typeof e.entry != "string" || !e.entry.startsWith("/v2/assets/"))
    throw new Error(`Invalid demo manifest entry: ${String(e?.entry)}`);
  return {
    entry: e.entry,
    ref: typeof e.ref == "string" ? e.ref : "",
    commit: typeof e.commit == "string" ? e.commit : "",
    builtAt: typeof e.builtAt == "string" ? e.builtAt : ""
  };
}
function qd() {
  try {
    const t = sessionStorage.getItem(Kn);
    if (!t) return;
    if (sessionStorage.removeItem(Kn), t === "/v2" || t.startsWith("/v2/")) {
      const e = t === "/v2" ? "/v2/" : t;
      window.history.replaceState(null, "", e);
    }
  } catch {
  }
}
function Yr(t, e, a, s) {
  const n = document.getElementById("root") ?? document.body;
  n.innerHTML = `
    <main style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f172a;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif;">
      <section style="max-width:540px;width:100%;padding:28px;border-radius:16px;background:#1e293b;border:1px solid rgba(148,163,184,0.28);box-shadow:0 20px 50px rgba(0,0,0,0.35);">
        <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:999px;background:rgba(56,189,248,0.16);color:#7dd3fc;font-size:12px;font-weight:600;margin-bottom:14px;">CPAMP v2 Beta Demo</div>
        <h1 style="margin:0 0 8px;font-size:20px;line-height:1.35;color:#f8fafc;">${t}</h1>
        <p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#94a3b8;">${e}</p>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.65;color:#cbd5e1;">${a}</p>
        <p style="margin:0 0 22px;font-size:13px;line-height:1.6;color:#94a3b8;">${s}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a href="/" style="display:inline-flex;align-items:center;padding:9px 14px;border-radius:10px;background:#38bdf8;color:#082f49;font-weight:600;font-size:13px;text-decoration:none;">1.x Stable 演示 / 1.x Demo</a>
          <a href="https://cpamp-docs.seakee.dev/next/" style="display:inline-flex;align-items:center;padding:9px 14px;border-radius:10px;background:rgba(148,163,184,0.16);color:#f8fafc;font-weight:600;font-size:13px;text-decoration:none;">v2 文档 / v2 Docs</a>
        </div>
      </section>
    </main>
  `;
}
async function Rd(t = 4e3) {
  return navigator.serviceWorker.controller ? !0 : new Promise((e) => {
    let a = !1;
    const s = (r) => {
      a || (a = !0, navigator.serviceWorker.removeEventListener("controllerchange", n), window.clearTimeout(o), e(r));
    }, n = () => s(!0);
    navigator.serviceWorker.addEventListener("controllerchange", n);
    const o = window.setTimeout(() => s(!!navigator.serviceWorker.controller), t);
  });
}
async function Ld() {
  if (qd(), !("serviceWorker" in navigator)) {
    Yr(
      "当前浏览器环境不支持 Service Worker",
      "Service Worker is unavailable in this browser context",
      "v2 在线演示站通过本地 Service Worker 拦截模拟接口以直接运行完整的 Full Web 控制台（零真实后端流量）。请使用支持 Service Worker 的普通标签页打开（例如退出隐私/无痕模式），或先体验 1.x 静态演示站。",
      "The v2 live demo uses a local Service Worker to mock APIs for the unmodified Full Web console with zero real backend calls. Please open this page in a regular browser tab with Service Worker enabled, or try the 1.x static demo."
    );
    return;
  }
  const t = Md(), e = [];
  window.__CPAMP_DEMO_UNHANDLED__ = e;
  const a = new URLSearchParams(window.location.search).get("demo_debug") === "1" || localStorage.getItem("cpamp_demo_strict") === "1";
  await c0(...Ad()).start({
    serviceWorker: {
      url: jd,
      options: {
        scope: Td
      }
    },
    quiet: !a,
    onUnhandledRequest: (r, i) => {
      const l = new URL(r.url);
      l.origin === window.location.origin && (l.pathname.startsWith("/v2/assets/") || l.pathname === "/v2/" || l.pathname === "/v2" || l.pathname === "/v2/index.html" || l.pathname === "/v2/demo-boot.js" || l.pathname === "/v2/mockServiceWorker.js" || l.pathname === "/v2/favicon.ico" || l.pathname === "/v2/apple-touch-icon.png" || l.pathname === "/favicon.ico" || l.pathname === "/apple-touch-icon.png") || (e.push({
        method: r.method,
        url: r.url,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }), a && i.warning());
    }
  }), await Rd(), k0(window.location.origin, window.location.host);
  const n = () => {
    Pd(), fa(window.location.origin, window.location.host), window.location.reload();
  }, o = () => {
    fa(window.location.origin, window.location.host), window.location.reload();
  };
  window.__CPAMP_DEMO__ = {
    version: mt,
    ref: t.ref ?? "",
    commit: t.commit ?? "",
    unhandled: e,
    reset: n,
    reenter: o
  }, w0({
    onReset: n,
    onReenter: o
  }), await import(
    /* @vite-ignore */
    t.entry
  );
}
Ld().catch((t) => {
  console.error("[cpamp-v2-demo] boot failed:", t), Yr(
    "v2 在线演示初始化失败",
    "Failed to initialize v2 live demo",
    `本地模拟运行环境启动异常：${t instanceof Error ? t.message : String(t)}。请刷新重试，或切换至 1.x 演示站。`,
    `Local demo runtime failed to start: ${t instanceof Error ? t.message : String(t)}. Refresh to retry or open the 1.x demo.`
  );
});
