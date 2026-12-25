// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var t = {}, n = [], r = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => S(e) === "[object Map]", p = (e) => S(e) === "[object Set]", m = (e) => S(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", v = (e) => typeof e == "symbol", y = (e) => typeof e == "object" && !!e, b = (e) => (y(e) || h(e)) && h(e.then) && h(e.catch), x = Object.prototype.toString, S = (e) => x.call(e), C = (e) => S(e).slice(8, -1), w = (e) => S(e) === "[object Object]", T = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, ne = /-\w/g, E = te((e) => e.replace(ne, (e) => e.slice(1).toUpperCase())), re = /\B([A-Z])/g, D = te((e) => e.replace(re, "-$1").toLowerCase()), ie = te((e) => e.charAt(0).toUpperCase() + e.slice(1)), ae = te((e) => e ? `on${ie(e)}` : ""), oe = (e, t) => !Object.is(e, t), se = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, O = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ce = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, le, ue = () => le ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function de(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? he(r) : de(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || y(e)) return e;
}
var fe = /;(?![^(]*\))/g, pe = /:([^]+)/, me = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function he(e) {
	let t = {};
	return e.replace(me, (e) => e.startsWith("/*") ? "" : e).split(fe).forEach((e) => {
		if (e) {
			let n = e.split(pe);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function k(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = k(e[n]);
		r && (t += r + " ");
	}
	else if (y(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ge = /* @__PURE__ */ e("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function _e(e) {
	return !!e || e === "";
}
function ve(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Se(e[i], t[i], n);
	return r;
}
function ye(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Se(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function be(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? ye(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !Se(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function xe(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Se(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = v(e), i = v(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? xe(e, t, n, ve) : !1 : (r = y(e), i = y(t), r || i ? !r || !i ? !1 : xe(e, t, n, be) : String(e) === String(t))));
}
function Ce(e, t) {
	return e.findIndex((e) => Se(e, t));
}
var we = (e) => !!(e && e.__v_isRef === !0), Te = (e) => g(e) ? e : e == null ? "" : d(e) || y(e) && (e.toString === x || !h(e.toString)) ? we(e) ? Te(e.value) : JSON.stringify(e, Ee, 2) : String(e), Ee = (e, t) => we(t) ? Ee(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[De(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => De(e)) } : v(t) ? De(t) : y(t) && !d(t) && !w(t) ? String(t) : t, De = (e, t = "") => v(e) ? `Symbol(${e.description ?? t})` : e, A, Oe = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && A && (A.active ? (this.parent = A, this.index = (A.scopes || (A.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = A;
			try {
				return A = this, e();
			} finally {
				A = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = A, A = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (A === this) A = this.prevScope;
			else {
				let e = A;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function ke(e) {
	return new Oe(e);
}
function Ae() {
	return A;
}
function je(e, t = !1) {
	A && A.cleanups.push(e);
}
var j, Me = /* @__PURE__ */ new WeakSet(), Ne = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, A && (A.active ? A.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Me.has(this) && (Me.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Le(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Xe(this), Be(this);
		let e = j, t = Ke;
		j = this, Ke = !0;
		try {
			return this.fn();
		} finally {
			Ve(this), j = e, Ke = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) We(e);
			this.deps = this.depsTail = void 0, Xe(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Me.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		He(this) && this.run();
	}
	get dirty() {
		return He(this);
	}
}, Pe = 0, Fe, Ie;
function Le(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ie, Ie = e) : (e.next = Fe, Fe = e);
}
function Re() {
	Pe++;
}
function ze() {
	if (--Pe > 0) return;
	if (Ie) {
		let e = Ie;
		for (Ie = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Fe;) {
		let t = Fe;
		for (Fe = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Be(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ve(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), We(r), Ge(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function He(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Ue(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Ue(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ze) || (e.globalVersion = Ze, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !He(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = j, r = Ke;
	j = e, Ke = !0;
	try {
		Be(e);
		let n = e.fn(e._value);
		(t.version === 0 || oe(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		j = n, Ke = r, Ve(e), e.flags &= -3;
	}
}
function We(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) We(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ge(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Ke = !0, qe = [];
function Je() {
	qe.push(Ke), Ke = !1;
}
function Ye() {
	let e = qe.pop();
	Ke = e === void 0 || e;
}
function Xe(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = j;
		j = void 0;
		try {
			t();
		} finally {
			j = e;
		}
	}
}
var Ze = 0, Qe = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, $e = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!j || !Ke || j === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== j) t = this.activeLink = new Qe(j, this), j.deps ? (t.prevDep = j.depsTail, j.depsTail.nextDep = t, j.depsTail = t) : j.deps = j.depsTail = t, et(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = j.depsTail, t.nextDep = void 0, j.depsTail.nextDep = t, j.depsTail = t, j.deps === t && (j.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ze++, this.notify(e);
	}
	notify(e) {
		Re();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			ze();
		}
	}
};
function et(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) et(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var tt = /* @__PURE__ */ new WeakMap(), nt = /* @__PURE__ */ Symbol(""), rt = /* @__PURE__ */ Symbol(""), it = /* @__PURE__ */ Symbol("");
function M(e, t, n) {
	if (Ke && j) {
		let t = tt.get(e);
		t || tt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new $e()), r.map = t, r.key = n), r.track();
	}
}
function at(e, t, n, r, i, a) {
	let o = tt.get(e);
	if (!o) {
		Ze++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Re(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && T(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === it || !v(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(it)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "delete":
				i || (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "set": f(e) && s(o.get(nt));
		}
	}
	ze();
}
function ot(e, t) {
	let n = tt.get(e);
	return n && n.get(t);
}
function st(e) {
	let t = /* @__PURE__ */ N(e);
	return t === e || (M(t, "iterate", it), /* @__PURE__ */ qt(e)) ? t : /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e) ? t.map((e) => Zt(Xt(e))) : t.map(Zt) : t.map(Xt);
}
function ct(e) {
	return M(e = /* @__PURE__ */ N(e), "iterate", it), e;
}
function lt(e, t) {
	return /* @__PURE__ */ Kt(e) ? Zt(/* @__PURE__ */ Gt(e) ? Xt(t) : t) : Xt(t);
}
var ut = {
	__proto__: null,
	[Symbol.iterator]() {
		return dt(this, Symbol.iterator, (e) => lt(this, e));
	},
	concat(...e) {
		return st(this).concat(...e.map((e) => d(e) ? st(e) : e));
	},
	entries() {
		return dt(this, "entries", (e) => (e[1] = lt(this, e[1]), e));
	},
	every(e, t) {
		return mt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return mt(this, "filter", e, t, (e) => e.map((e) => lt(this, e)), arguments);
	},
	find(e, t) {
		return mt(this, "find", e, t, (e) => lt(this, e), arguments);
	},
	findIndex(e, t) {
		return mt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return mt(this, "findLast", e, t, (e) => lt(this, e), arguments);
	},
	findLastIndex(e, t) {
		return mt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return mt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return gt(this, "includes", e);
	},
	indexOf(...e) {
		return gt(this, "indexOf", e);
	},
	join(e) {
		return st(this).join(e);
	},
	lastIndexOf(...e) {
		return gt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return mt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return _t(this, "pop");
	},
	push(...e) {
		return _t(this, "push", e);
	},
	reduce(e, ...t) {
		return ht(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return ht(this, "reduceRight", e, t);
	},
	shift() {
		return _t(this, "shift");
	},
	some(e, t) {
		return mt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return _t(this, "splice", e);
	},
	toReversed() {
		return st(this).toReversed();
	},
	toSorted(e) {
		return st(this).toSorted(e);
	},
	toSpliced(...e) {
		return st(this).toSpliced(...e);
	},
	unshift(...e) {
		return _t(this, "unshift", e);
	},
	values() {
		return dt(this, "values", (e) => lt(this, e));
	}
};
function dt(e, t, n) {
	let r = ct(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ qt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => ft(a.next(), n), i !== pt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => ft(a._next(), n);
	}
	return a;
}
function ft(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var pt = Array.prototype;
function mt(e, t, n, r, i, a) {
	let o = ct(e), s = o !== e && !/* @__PURE__ */ qt(e), c = o[t];
	if (c !== pt[t]) {
		let t = c.apply(e, a);
		return s ? Xt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, lt(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function ht(e, t, n, r) {
	let i = ct(e), a = i !== e && !/* @__PURE__ */ qt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = lt(e, t)), n.call(this, t, lt(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? lt(e, c) : c;
}
function gt(e, t, n) {
	let r = /* @__PURE__ */ N(e);
	M(r, "iterate", it);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Jt(n[0]) ? (n[0] = /* @__PURE__ */ N(n[0]), r[t](...n)) : i;
}
function _t(e, t, n = []) {
	Je(), Re();
	let r = (/* @__PURE__ */ N(e))[t].apply(e, n);
	return ze(), Ye(), r;
}
var vt = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), yt = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(v));
function bt(e) {
	v(e) || (e = String(e));
	let t = /* @__PURE__ */ N(this);
	return M(t, "has", e), t.hasOwnProperty(e);
}
var xt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? zt : Rt : i ? Lt : It).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = ut[t])) return e;
			if (t === "hasOwnProperty") return bt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ P(e) ? e : n);
		if ((v(t) ? yt.has(t) : vt(t)) || (r || M(e, "get", t), i)) return o;
		if (/* @__PURE__ */ P(o)) {
			let e = a && T(t) ? o : o.value;
			return r && y(e) ? /* @__PURE__ */ Ut(e) : e;
		}
		return y(o) ? r ? /* @__PURE__ */ Ut(o) : /* @__PURE__ */ Vt(o) : o;
	}
}, St = class extends xt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && T(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Kt(i);
			if (!/* @__PURE__ */ qt(n) && !/* @__PURE__ */ Kt(n) && (i = /* @__PURE__ */ N(i), n = /* @__PURE__ */ N(n)), !a && /* @__PURE__ */ P(i) && !/* @__PURE__ */ P(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ P(e) ? e : r);
		return e === /* @__PURE__ */ N(r) && s && (o ? oe(n, i) && at(e, "set", t, n, i) : at(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && at(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return v(t) && yt.has(t) || M(e, "has", t), n;
	}
	ownKeys(e) {
		return M(e, "iterate", d(e) ? "length" : nt), Reflect.ownKeys(e);
	}
}, Ct = class extends xt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, wt = /* @__PURE__ */ new St(), Tt = /* @__PURE__ */ new Ct(), Et = /* @__PURE__ */ new St(!0), Dt = (e) => e, Ot = (e) => Reflect.getPrototypeOf(e);
function kt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ N(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Dt : t ? Zt : Xt;
		return !t && M(a, "iterate", l ? rt : nt), s(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: c ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function At(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function jt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ N(r), a = /* @__PURE__ */ N(n);
			e || (oe(n, a) && M(i, "get", n), M(i, "get", a));
			let { has: o } = Ot(i), s = t ? Dt : e ? Zt : Xt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && M(/* @__PURE__ */ N(t), "iterate", nt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ N(n), i = /* @__PURE__ */ N(t);
			return e || (oe(t, i) && M(r, "has", t), M(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ N(a), s = t ? Dt : e ? Zt : Xt;
			return !e && M(o, "iterate", nt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: At("add"),
		set: At("set"),
		delete: At("delete"),
		clear: At("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ N(this), r = Ot(n), i = /* @__PURE__ */ N(e), a = !t && !/* @__PURE__ */ qt(e) && !/* @__PURE__ */ Kt(e) ? i : e;
			return r.has.call(n, a) || oe(e, a) && r.has.call(n, e) || oe(i, a) && r.has.call(n, i) || (n.add(a), at(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ qt(n) || /* @__PURE__ */ Kt(n) || (n = /* @__PURE__ */ N(n));
			let r = /* @__PURE__ */ N(this), { has: i, get: a } = Ot(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ N(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? oe(n, s) && at(r, "set", e, n, s) : at(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ N(this), { has: n, get: r } = Ot(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ N(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && at(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ N(this), t = e.size !== 0, n = e.clear();
			return t && at(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = kt(r, e, t);
	}), n;
}
function Mt(e, t) {
	let n = jt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Nt = { get: /* @__PURE__ */ Mt(!1, !1) }, Pt = { get: /* @__PURE__ */ Mt(!1, !0) }, Ft = { get: /* @__PURE__ */ Mt(!0, !1) }, It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap(), zt = /* @__PURE__ */ new WeakMap();
function Bt(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return /* @__PURE__ */ Kt(e) ? e : Wt(e, !1, wt, Nt, It);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return Wt(e, !1, Et, Pt, Lt);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return Wt(e, !0, Tt, Ft, Rt);
}
function Wt(e, t, n, r, i) {
	if (!y(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Bt(C(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function qt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function N(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ N(t) : e;
}
function Yt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && O(e, "__v_skip", !0), e;
}
var Xt = (e) => y(e) ? /* @__PURE__ */ Vt(e) : e, Zt = (e) => y(e) ? /* @__PURE__ */ Ut(e) : e;
// @__NO_SIDE_EFFECTS__
function P(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Qt(e) {
	return $t(e, !1);
}
function $t(e, t) {
	return /* @__PURE__ */ P(e) ? e : new en(e, t);
}
var en = class {
	constructor(e, t) {
		this.dep = new $e(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ N(e), this._value = t ? e : Xt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ qt(e) || /* @__PURE__ */ Kt(e);
		e = n ? e : /* @__PURE__ */ N(e), oe(e, t) && (this._rawValue = e, this._value = n ? e : Xt(e), this.dep.trigger());
	}
};
function F(e) {
	return /* @__PURE__ */ P(e) ? e.value : e;
}
var tn = {
	get: (e, t, n) => t === "__v_raw" ? e : F(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ P(i) && !/* @__PURE__ */ P(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function nn(e) {
	return /* @__PURE__ */ Gt(e) ? e : new Proxy(e, tn);
}
// @__NO_SIDE_EFFECTS__
function rn(e) {
	let t = d(e) ? Array(e.length) : {};
	for (let n in e) t[n] = on(e, n);
	return t;
}
var an = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = v(t) ? t : String(t), this._raw = /* @__PURE__ */ N(e);
		let r = !0, i = e;
		if (!d(e) || v(this._key) || !T(this._key)) do
			r = !/* @__PURE__ */ Jt(i) || /* @__PURE__ */ qt(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = F(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ P(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ P(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return ot(this._raw, this._key);
	}
};
function on(e, t, n) {
	return new an(e, t, n);
}
var sn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new $e(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ze - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && j !== this) return Le(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Ue(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function cn(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new sn(r, i, n);
}
var ln = {}, un = /* @__PURE__ */ new WeakMap(), dn = void 0;
function fn(e, t = !1, n = dn) {
	if (n) {
		let t = un.get(n);
		t || un.set(n, t = []), t.push(e);
	}
}
function pn(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ qt(e) || o === !1 || o === 0 ? mn(e, 1) : mn(e), m, g, v, y, b = !1, x = !1;
	if (/* @__PURE__ */ P(e) ? (g = () => e.value, b = /* @__PURE__ */ qt(e)) : /* @__PURE__ */ Gt(e) ? (g = () => p(e), b = !0) : d(e) ? (x = !0, b = e.some((e) => /* @__PURE__ */ Gt(e) || /* @__PURE__ */ qt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ P(e)) return e.value;
		if (/* @__PURE__ */ Gt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (v) {
			Je();
			try {
				v();
			} finally {
				Ye();
			}
		}
		let t = dn;
		dn = m;
		try {
			return f ? f(e, 3, [y]) : e(y);
		} finally {
			dn = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? Infinity : o;
		g = () => mn(e(), t);
	}
	let S = Ae(), C = () => {
		m.stop(), S && S.active && c(S.effects, m);
	};
	if (s && n) {
		let e = n;
		n = (...t) => {
			try {
				return e(...t);
			} finally {
				C();
			}
		};
	}
	let w = x ? Array(e.length).fill(ln) : ln, T = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || b || (x ? t.some((e, t) => oe(e, w[t])) : oe(t, w))) {
					let e = dn;
					Je();
					try {
						v && v(), dn = m;
						let e = [
							t,
							w === ln ? void 0 : x && w[0] === ln ? [] : w,
							y
						];
						w = t, f ? f(n, 3, e) : n(...e);
					} finally {
						dn = e, Ye();
					}
				}
			} else m.run();
		}
	};
	return u && u(T), m = new Ne(g), m.scheduler = l ? () => l(T, !1) : T, y = (e) => fn(e, !1, m), v = m.onStop = () => {
		let e = un.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			un.delete(m);
		}
	}, n ? a ? T(!0) : w = m.run() : l ? l(T.bind(null, !0), !0) : m.run(), C.pause = m.pause.bind(m), C.resume = m.resume.bind(m), C.stop = C, C;
}
function mn(e, t = Infinity, n) {
	if (t <= 0 || !y(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ P(e)) mn(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) mn(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		mn(e, t, n);
	});
	else if (w(e)) {
		for (let r in e) mn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && mn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function hn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		_n(e, t, n);
	}
}
function gn(e, t, n, r) {
	if (h(e)) {
		let i = hn(e, t, n, r);
		return i && b(i) && i.catch((e) => {
			_n(e, t, n);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(gn(e[a], t, n, r));
		return i;
	}
}
function _n(e, n, r, i = !0) {
	let a = n ? n.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = n && n.appContext.config || t;
	if (n) {
		let t = n.parent, i = n.proxy, a = `https://vuejs.org/error-reference/#runtime-${r}`;
		for (; t;) {
			let n = t.ec;
			if (n) {
				for (let t = 0; t < n.length; t++) if (n[t](e, i, a) === !1) return;
			}
			t = t.parent;
		}
		if (o) {
			Je(), hn(o, null, 10, [
				e,
				i,
				a
			]), Ye();
			return;
		}
	}
	vn(e, r, a, i, s);
}
function vn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var I = [], yn = -1, bn = [], xn = null, Sn = 0, Cn = /* @__PURE__ */ Promise.resolve(), wn = null;
function Tn(e) {
	let t = wn || Cn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function En(e) {
	let t = yn + 1, n = I.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = I[r], a = Pn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Dn(e) {
	if (!(e.flags & 1)) {
		let t = Pn(e), n = I[I.length - 1];
		!n || !(e.flags & 2) && t >= Pn(n) ? I.push(e) : I.splice(En(t), 0, e), e.flags |= 1, On();
	}
}
function On() {
	wn ||= Cn.then(Fn);
}
function kn(e) {
	if (!d(e)) xn && e.id === -1 ? xn.splice(Sn + 1, 0, e) : e.flags & 1 || (bn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) bn.push(e[t]);
	On();
}
function An(e, t, n, r = yn + 1) {
	for (; r < I.length; r++) {
		let n = I[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			I.splice(r, 1), r = e ? r - 1 : yn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function jn(e, t, n = 0) {
	if (bn.length) {
		let e = bn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < bn.length; i++) {
				let a = bn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? bn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => Pn(e) - Pn(t));
		if (bn.length = r, xn) {
			for (let e = 0; e < i.length; e++) xn.push(i[e]);
			return;
		}
		for (xn = i, Sn = 0; Sn < xn.length; Sn++) {
			let e = xn[Sn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		xn = null, Sn = 0;
	}
}
var Mn = !1;
function Nn(e, t) {
	if (Mn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(bn);
	e(), Mn = !0;
	try {
		An(void 0, t), jn(void 0, n, t);
	} finally {
		Mn = !1;
	}
}
var Pn = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function Fn(e) {
	try {
		for (yn = 0; yn < I.length; yn++) {
			let e = I[yn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), hn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; yn < I.length; yn++) {
			let e = I[yn];
			e && (e.flags &= -2);
		}
		yn = -1, I.length = 0, jn(e), wn = null, (I.length || bn.length) && Fn(e);
	}
}
var In = null, Ln = null;
function Rn(e) {
	let t = In;
	return In = e, Ln = e && e.type.__scopeId || null, t;
}
function zn(e, t = In, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Xi(-1);
		let i = Rn(t), a = Gi.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Gi.length; e > a; e--) Ji();
			Rn(i), r._d && Xi(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function L(e, n) {
	if (In === null) return e;
	let r = Aa(In), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && mn(o), i.push({
			dir: a,
			instance: r,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function Bn(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (Je(), gn(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), Ye());
	}
}
function Vn(e, t) {
	if (V) {
		let n = V.provides, r = V.parent && V.parent.provides;
		r === n && (n = V.provides = Object.create(r)), n[e] = t;
	}
}
function Hn(e, t, n = !1) {
	let r = _a();
	if (r || Zr) {
		let i = Zr ? Zr._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
function Un() {
	return !!(_a() || Zr);
}
var Wn = /* @__PURE__ */ Symbol.for("v-scx"), Gn = () => Hn(Wn);
function Kn(e, t) {
	return Jn(e, null, t);
}
function qn(e, t, n) {
	return Jn(e, t, n);
}
function Jn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (Ca) {
		if (c === "sync") {
			let e = Gn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = V;
	u.call = (e, t, n) => gn(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, z(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : Dn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = pn(e, n, u);
	return Ca && (f ? f.push(h) : d && h()), h;
}
function Yn(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Xn(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = ba(this), s = Jn(i, a.bind(r), n);
	return o(), s;
}
function Xn(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Zn = /* @__PURE__ */ Symbol("_vte"), Qn = (e) => e.__isTeleport, $n = /* @__PURE__ */ Symbol("_leaveCb");
function er(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Ui) {
			t = n;
			break;
		}
	}
	return t;
}
function tr(e) {
	if (!dr(e)) return Qn(e.type) && e.children ? er(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function nr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		nr(Qn(n.type) && tr(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === Vi && d(e.children)) {
		let n = ii(e.children, !1);
		n && nr(n, t);
	}
}
function rr(e) {
	if (e.component) return rr(e.component.subTree);
	if (e.type === Vi) {
		let t = d(e.children) && ii(e.children, !1);
		return t ? rr(t) : void 0;
	}
	if (e.type !== Ui) return e;
}
// @__NO_SIDE_EFFECTS__
function ir(e, t) {
	return h(e) ? /* @__PURE__ */ s({ name: e.name }, t, { setup: e }) : e;
}
function ar(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function or(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var sr = /* @__PURE__ */ new WeakMap();
function cr(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => cr(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (ur(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && cr(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? Aa(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, v = f.refs === t ? f.refs = {} : f.refs, y = f.setupState, b = /* @__PURE__ */ N(y), x = y === t ? i : (e) => !or(v, e) && u(b, e), S = (e, t) => !(t && or(v, t));
	if (m != null && m !== p) {
		if (lr(n), g(m)) v[m] = null, x(m) && (y[m] = null);
		else if (/* @__PURE__ */ P(m)) {
			let e = n;
			S(m, e.k) && (m.value = null), e.k && (v[e.k] = null);
		}
	}
	if (h(p)) hn(p, f, 12, [l, v]);
	else {
		let t = g(p), n = /* @__PURE__ */ P(p);
		if (t || n) {
			let i = () => {
				if (e.f) {
					let n = t ? x(p) ? y[p] : v[p] : S(p) || !e.k ? p.value : v[e.k];
					if (o) d(n) && c(n, s);
					else if (d(n)) n.includes(s) || n.push(s);
					else if (t) v[p] = [s], x(p) && (y[p] = v[p]);
					else {
						let t = [s];
						S(p, e.k) && (p.value = t), e.k && (v[e.k] = t);
					}
				} else t ? (v[p] = l, x(p) && (y[p] = l)) : n && (S(p, e.k) && (p.value = l), e.k && (v[e.k] = l));
			};
			if (l) {
				let t = () => {
					i(), sr.delete(e);
				};
				t.id = -1, sr.set(e, t), z(t, r);
			} else lr(e), i();
		}
	}
}
function lr(e) {
	let t = sr.get(e);
	t && (t.flags |= 8, sr.delete(e));
}
ue().requestIdleCallback, ue().cancelIdleCallback;
var ur = (e) => !!e.type.__asyncLoader, dr = (e) => e.type.__isKeepAlive;
function fr(e, t) {
	mr(e, "a", t);
}
function pr(e, t) {
	mr(e, "da", t);
}
function mr(e, t, n = V) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (gr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) dr(e.parent.vnode) && hr(r, t, n, e), e = e.parent;
	}
}
function hr(e, t, n, r) {
	let i = gr(t, e, r, !0);
	Cr(() => {
		c(r[t], i);
	}, n);
}
function gr(e, t, n = V, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Je();
			let i = ba(n), a = gn(t, n, e, r);
			return i(), Ye(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var _r = (e) => (t, n = V) => {
	Ca && e !== "sp" || gr(e, (...e) => t(...e), n);
}, vr = _r("bm"), yr = _r("m"), br = _r("bu"), xr = _r("u"), Sr = _r("bum"), Cr = _r("um"), wr = _r("sp"), Tr = _r("rtg"), Er = _r("rtc");
function Dr(e, t = V) {
	gr("ec", e, t);
}
var Or = /* @__PURE__ */ Symbol.for("v-ndc"), kr = (e) => e ? Sa(e) ? Aa(e) : kr(e.parent) : null, Ar = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => kr(e.parent),
	$root: (e) => kr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => zr(e),
	$forceUpdate: (e) => e.f ||= () => {
		Dn(e.update);
	},
	$nextTick: (e) => e.n ||= Tn.bind(e.proxy),
	$watch: (e) => Yn.bind(e)
}), jr = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Mr = {
	get({ _: e }, n) {
		if (n === "__v_skip") return !0;
		let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (n[0] !== "$") {
			let e = s[n];
			if (e !== void 0) switch (e) {
				case 1: return i[n];
				case 2: return a[n];
				case 4: return r[n];
				case 3: return o[n];
			}
			else if (jr(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Pr && (s[n] = 0);
		}
		let d = Ar[n], f, p;
		if (d) return n === "$attrs" && M(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return jr(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || jr(n, c) || u(o, c) || u(i, c) || u(Ar, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Nr(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Pr = !0;
function Fr(e) {
	let t = zr(e), n = e.proxy, i = e.ctx;
	Pr = !1, t.beforeCreate && Lr(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: v, activated: b, deactivated: x, beforeDestroy: S, beforeUnmount: C, destroyed: w, unmounted: T, render: ee, renderTracked: te, renderTriggered: ne, errorCaptured: E, serverPrefetch: re, expose: D, inheritAttrs: ie, components: ae, directives: oe, filters: se } = t;
	if (u && Ir(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		y(t) && (e.data = /* @__PURE__ */ Vt(t));
	}
	if (Pr = !0, o) for (let e in o) {
		let t = o[e], a = Ma({
			get: h(t) ? t.bind(n, n) : h(t.get) ? t.get.bind(n, n) : r,
			set: !h(t) && h(t.set) ? t.set.bind(n) : r
		});
		Object.defineProperty(i, e, {
			enumerable: !0,
			configurable: !0,
			get: () => a.value,
			set: (e) => a.value = e
		});
	}
	if (c) for (let e in c) Rr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			Vn(t, e[t]);
		});
	}
	f && Lr(f, e, "c");
	function O(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (O(vr, p), O(yr, m), O(br, g), O(xr, v), O(fr, b), O(pr, x), O(Dr, E), O(Er, te), O(Tr, ne), O(Sr, C), O(Cr, T), O(wr, re), d(D)) {
		if (D.length) {
			let t = e.exposed ||= {};
			D.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	ee && e.render === r && (e.render = ee), ie != null && (e.inheritAttrs = ie), ae && (e.components = ae), oe && (e.directives = oe), re && ar(e);
}
function Ir(e, t, n = r) {
	d(e) && (e = Wr(e));
	for (let n in e) {
		let r = e[n], i;
		i = y(r) ? "default" in r ? Hn(r.from || n, r.default, !0) : Hn(r.from || n) : Hn(r), /* @__PURE__ */ P(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Lr(e, t, n) {
	gn(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Rr(e, t, n, r) {
	let i = r.includes(".") ? Xn(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && qn(i, n);
	} else if (h(e)) qn(i, e.bind(n));
	else if (y(e)) {
		if (d(e)) e.forEach((e) => Rr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && qn(i, r, e);
		}
	}
}
function zr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Br(c, e, o, !0)), Br(c, t, o)), y(t) && a.set(t, c), c;
}
function Br(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Br(e, a, n, !0), i && i.forEach((t) => Br(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Vr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Vr = {
	data: Hr,
	props: Kr,
	emits: Kr,
	methods: Gr,
	computed: Gr,
	beforeCreate: R,
	created: R,
	beforeMount: R,
	mounted: R,
	beforeUpdate: R,
	updated: R,
	beforeDestroy: R,
	beforeUnmount: R,
	destroyed: R,
	unmounted: R,
	activated: R,
	deactivated: R,
	errorCaptured: R,
	serverPrefetch: R,
	components: Gr,
	directives: Gr,
	watch: qr,
	provide: Hr,
	inject: Ur
};
function Hr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Ur(e, t) {
	return Gr(Wr(e), Wr(t));
}
function Wr(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function R(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Gr(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Kr(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), Nr(e), Nr(t ?? {})) : t;
}
function qr(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = R(e[r], t[r]);
	return n;
}
function Jr() {
	return {
		app: null,
		config: {
			isNativeTag: i,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var Yr = 0;
function Xr(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !y(r) && (r = null);
		let i = Jr(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: Yr++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Na,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && h(e.install) ? (a.add(e), e.install(l, ...t)) : h(e) && (a.add(e), e(l, ...t))), l;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), l;
			},
			component(e, t) {
				return t ? (i.components[e] = t, l) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, l) : i.directives[e];
			},
			mount(a, o, s) {
				if (!c) {
					let u = l._ceVNode || ra(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, Aa(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (gn(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = Zr;
				Zr = l;
				try {
					return e();
				} finally {
					Zr = t;
				}
			}
		};
		return l;
	};
}
var Zr = null, Qr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${E(t)}Modifiers`] || e[`${D(t)}Modifiers`];
function $r(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && Qr(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ce)));
	let c, l = i[c = ae(n)] || i[c = ae(E(n))];
	!l && o && (l = i[c = ae(D(n))]), l && gn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, gn(u, e, 6, a);
	}
}
var ei = /* @__PURE__ */ new WeakMap();
function ti(e, t, n = !1) {
	let r = n ? ei : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = ti(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (y(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), y(e) && r.set(e, o), o);
}
function ni(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, D(t)) || u(e, t));
}
function ri(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, v = Rn(e), y, b;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			y = ca(u.call(t, e, d, f, m, p, h)), b = c;
		} else {
			let e = t;
			y = ca(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), b = t.props ? c : ai(c);
		}
	} catch (t) {
		Gi.length = 0, _n(t, e, 1), y = ra(Ui);
	}
	let x = y;
	if (b && g !== !1) {
		let e = Object.keys(b), { shapeFlag: t } = x;
		e.length && t & 7 && (a && e.some(o) && (b = oi(b, a)), x = oa(x, b, !1, !0));
	}
	return n.dirs && (x = oa(x, null, !1, !0), x.dirs = x.dirs ? x.dirs.concat(n.dirs) : n.dirs), n.transition && nr(Qn(x.type) && tr(x) || x, n.transition), y = x, Rn(v), y;
}
function ii(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if ($i(r)) {
			if (r.type !== Ui || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ai = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, oi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function si(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? ci(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (li(o, r, n) && !ni(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || ci(r, o, l) : !!o;
	return !1;
}
function ci(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || li(t, e, a) && !ni(n, a)) return !0;
	}
	return !1;
}
function li(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && y(r) && y(i) ? !Se(r, i) : r !== i;
}
function ui({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var di = {}, fi = () => Object.create(di), pi = (e) => Object.getPrototypeOf(e) === di;
function mi(e, t, n, r = !1) {
	let i = {}, a = fi();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), gi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Ht(i) : e.type.props ? i : a, e.attrs = a;
}
function hi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ N(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ni(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = E(o);
						i[t] = _i(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		gi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = D(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = _i(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && at(e.attrs, "set", "");
}
function gi(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (ee(t)) continue;
		let l = n[t], d;
		a && u(a, d = E(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : ni(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ N(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = _i(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function _i(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = ba(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === D(n)) && (r = !0));
	}
	return r;
}
var vi = /* @__PURE__ */ new WeakMap();
function yi(e, r, i = !1) {
	let a = i ? vi : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = yi(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return y(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = E(c[e]);
		bi(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = E(e);
		if (bi(t)) {
			let n = c[e], r = l[t] = d(n) || h(n) ? { type: n } : s({}, n), i = r.type, a = !1, o = !0;
			if (d(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = h(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = h(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || u(r, "default")) && f.push(t);
		}
	}
	let m = [l, f];
	return y(e) && a.set(e, m), m;
}
function bi(e) {
	return e[0] !== "$" && !ee(e);
}
var xi = (e) => e === "_" || e === "_ctx" || e === "$stable", Si = (e) => d(e) ? e.map(ca) : [ca(e)], Ci = (e, t, n) => {
	if (t._n) return t;
	let r = zn((...e) => Si(t(...e)), n);
	return r._c = !1, r;
}, wi = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (xi(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = Ci(n, i, r);
		else if (i != null) {
			let e = Si(i);
			t[n] = () => e;
		}
	}
}, Ti = (e, t) => {
	let n = Si(t);
	e.slots.default = () => n;
}, Ei = (e, t, n) => {
	for (let r in t) (n || !xi(r)) && (e[r] = t[r]);
}, Di = (e, t, n) => {
	let r = e.slots = fi();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Ei(r, t, n), n && O(r, "_", e, !0)) : wi(t, r);
	} else t && Ti(e, t);
}, Oi = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Ei(a, n, r) : (o = !n.$stable, wi(n, a)), s = n;
	} else n && (Ti(e, n), s = { default: 1 });
	if (o) for (let e in a) !xi(e) && s[e] == null && delete a[e];
}, z = Bi;
function ki(e) {
	return Ai(e);
}
function Ai(e, i) {
	let a = ue();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: v } = e, y = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !ea(e, t) && (i = be(e), k(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Hi:
				b(e, t, r, i);
				break;
			case Ui:
				x(e, t, r, i);
				break;
			case Wi:
				e ?? S(t, r, i, s);
				break;
			case Vi:
				ae(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? T(e, t, r, i, a, o, s, c, l) : f & 6 ? oe(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, Se);
		}
		d != null && a ? cr(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && cr(e.ref, null, o, e, !0);
	}, b = (e, t, n, r) => {
		if (e == null) o(t.el = u(t.children), n, r);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, x = (e, t, n, r) => {
		e == null ? o(t.el = d(t.children || ""), n, r) : t.el = e.el;
	}, S = (e, t, n, r) => {
		[e.el, e.anchor] = v(e.children, t, n, r, e.el, e.anchor);
	}, C = ({ el: e, anchor: t }, n, r) => {
		let i;
		for (; e && e !== t;) i = h(e), o(e, n, r), e = i;
		o(t, n, r);
	}, w = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, T = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), re(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, te = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: v } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && E(e.children, d, null, r, i, ji(e, a), s, u), v && Bn(e, null, r, "created"), ne(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !ee(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && fa(f, r, e);
		}
		v && Bn(e, null, r, "beforeMount");
		let y = Ni(i, g);
		y && g.beforeEnter(d), o(d, t, n), ((f = m && m.onVnodeMounted) || y || v) && z(() => {
			try {
				f && fa(f, r, e), y && g.enter(d), v && Bn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, ne = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || zi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				ne(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, E = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? la(e[l]) : ca(e[l]);
			y(null, c, t, n, r, i, a, o, s);
		}
	}, re = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Mi(r, !1), (g = h.onVnodeBeforeUpdate) && fa(g, r, n, e), f && Bn(n, e, r, "beforeUpdate"), r && Mi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? D(e.dynamicChildren, d, l, r, i, ji(n, a), o) : s || fe(e, n, l, null, r, i, ji(n, a), o, !1), u > 0) {
			if (u & 16) ie(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && ie(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && z(() => {
			g && fa(g, r, n, e), f && Bn(n, e, r, "updated");
		}, i);
	}, D = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ri(c), d = u && (c.type === Vi || !ea(c, l) || c.shapeFlag & 198) ? m(u) : n;
			y(c, l, d, null, r, i, a, o, !0);
		}
	}, ie = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !ee(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (ee(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ae = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), E(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (D(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Pi(e, t, !0)) : fe(e, t, n, f, i, a, s, c, l);
	}, oe = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : O(t, n, r, i, a, o, c) : ce(e, t, c);
	}, O = (e, t, n, r, i, a, o) => {
		let s = e.component = ga(e, r, i);
		if (dr(e) && (s.ctx.renderer = Se), wa(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, le, o, a), !e.el) {
				let r = s.subTree = ra(Ui);
				x(null, r, t, n), e.placeholder = r.el;
			}
		} else le(s, e, t, n, i, a, o);
	}, ce = (e, t, n) => {
		let r = t.component = e.component;
		if (si(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, de(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, le = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ii(e);
					if (n) {
						t && (t.el = c.el, de(e, t, o)), n.asyncDep.then(() => {
							z(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, d;
				Mi(e, !1), t ? (t.el = c.el, de(e, t, o)) : t = c, n && se(n), (d = t.props && t.props.onVnodeBeforeUpdate) && fa(d, s, t, c), Mi(e, !0);
				let f = ri(e), p = e.subTree;
				e.subTree = f, y(p, f, m(p.el), be(p), e, i, a), t.el = f.el, u === null && ui(e, f.el), r && z(r, i), (d = t.props && t.props.onVnodeUpdated) && z(() => fa(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = ur(t);
				if (Mi(e, !1), l && se(l), !m && (o = c && c.onVnodeBeforeMount) && fa(o, d, t), Mi(e, !0), s && we) {
					let t = () => {
						e.subTree = ri(e), we(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ri(e);
					y(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && z(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					z(() => fa(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && ur(d.vnode) && d.vnode.shapeFlag & 256) && e.a && z(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ne(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Dn(u), Mi(e, !0), l();
	}, de = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, hi(e, t.props, r, n), Oi(e, t.children, n), Je(), An(e), Ye();
	}, fe = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				me(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				pe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ye(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? me(l, d, n, r, i, a, o, s, c) : ye(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && E(d, n, r, i, a, o, s, c));
	}, pe = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? la(t[p]) : ca(t[p]);
			y(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ye(e, a, o, !0, !1, f) : E(t, r, i, a, o, s, c, l, f);
	}, me = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? la(t[u]) : ca(t[u]);
			if (ea(n, i)) y(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? la(t[p]) : ca(t[p]);
			if (ea(n, i)) y(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) y(null, t[u] = l ? la(t[u]) : ca(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) k(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? la(t[u]) : ca(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let v, b = 0, x = p - h + 1, S = !1, C = 0, w = Array(x);
			for (u = 0; u < x; u++) w[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (b >= x) {
					k(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (v = h; v <= p; v++) if (w[v - h] === 0 && ea(n, t[v])) {
					i = v;
					break;
				}
				i === void 0 ? k(n, a, o, !0) : (w[i - h] = u + 1, i >= C ? C = i : S = !0, y(n, t[i], r, null, a, o, s, c, l), b++);
			}
			let T = S ? Fi(w) : n;
			for (v = T.length - 1, u = x - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ri(f) : i;
				w[u] === 0 ? y(null, n, r, p, a, o, s, c, l) : S && (v < 0 || u !== T[v] ? he(n, r, p, 2) : v--);
			}
		}
	}, he = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) he(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, Se);
		else if (c === Vi) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) he(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Wi) C(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[$n] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), z(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[$n];
					a._isLeaving && a[$n](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, k = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Je(), cr(s, null, n, e, !0), Ye()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !ur(e), v;
		if (g && (v = o && o.onVnodeBeforeUnmount) && fa(v, t, e), u & 6) ve(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Bn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, Se, r) : l && !l.hasOnce && (a !== Vi || d > 0 && d & 64) ? ye(l, t, n, !1, !0) : (a === Vi && d & 384 || !i && u & 16) && ye(c, t, n), r && ge(e);
		}
		let y = m != null && p == null;
		(g && (v = o && o.onVnodeUnmounted) || h || y) && z(() => {
			v && fa(v, t, e), h && Bn(e, null, t, "unmounted"), y && (e.el = null);
		}, n);
	}, ge = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === Vi;
		if (a && !i) {
			_e(n, r);
			return;
		}
		if (t === Wi) {
			w(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? rr(e) : e, c = () => {
			a ? m(n) && _e(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, _e = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ve = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Li(c), Li(l), r && se(r), i.stop(), a ? (a.flags |= 8, k(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, k(o, e, t, n)), s && z(s, t), z(() => {
			e.isUnmounted = !0;
		}, t);
	}, ye = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) k(e[o], t, n, r, i);
	}, be = (e) => {
		if (e.shapeFlag & 6) return be(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Zn];
		return n ? h(n) : t;
	}, xe = (e, t, n) => {
		Nn(() => {
			e == null ? t._vnode && k(t._vnode, null, null, !0) : y(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : ha());
	}, Se = {
		p: y,
		um: k,
		m: he,
		r: ge,
		mt: O,
		mc: E,
		pc: fe,
		pbc: D,
		n: be,
		o: e
	}, Ce, we;
	return i && ([Ce, we] = i(Se)), {
		render: xe,
		hydrate: Ce,
		createApp: Xr(xe, Ce)
	};
}
function ji({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Mi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ni(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Pi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = la(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Pi(t, a)), a.type === Hi && (a.patchFlag === -1 && (a = i[e] = la(a)), a.el = t.el), a.type === Ui && !a.el && (a.el = t.el);
	}
}
function Fi(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Ii(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ii(t);
}
function Li(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ri(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? Ri(t.subTree) : null;
}
var zi = (e) => e.__isSuspense;
function Bi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : kn(e);
}
var Vi = /* @__PURE__ */ Symbol.for("v-fgt"), Hi = /* @__PURE__ */ Symbol.for("v-txt"), Ui = /* @__PURE__ */ Symbol.for("v-cmt"), Wi = /* @__PURE__ */ Symbol.for("v-stc"), Gi = [], Ki = null;
function qi(e = !1) {
	Gi.push(Ki = e ? null : []);
}
function Ji() {
	Gi.pop(), Ki = Gi[Gi.length - 1] || null;
}
var Yi = 1;
function Xi(e, t = !1) {
	Yi += e, e < 0 && Ki && t && (Ki.hasOnce = !0);
}
function Zi(e) {
	return e.dynamicChildren = Yi > 0 ? Ki || n : null, Ji(), Yi > 0 && Ki && Ki.push(e), e;
}
function Qi(e, t, n, r, i, a) {
	return Zi(B(e, t, n, r, i, a, !0));
}
function $i(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function ea(e, t) {
	return e.type === t.type && e.key === t.key;
}
var ta = ({ key: e }) => e ?? null, na = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ P(e) || h(e) ? {
	i: In,
	r: e,
	k: t,
	f: !!n
} : e);
function B(e, t = null, n = null, r = 0, i = null, a = e === Vi ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ta(t),
		ref: t && na(t),
		scopeId: Ln,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: In
	};
	return s ? (ua(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), Yi > 0 && !o && Ki && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Ki.push(c), c;
}
var ra = ia;
function ia(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Or || (e = Ui), $i(e)) {
		let r = oa(e, t, !0);
		return n && ua(r, n), Yi > 0 && !a && Ki && (r.shapeFlag & 6 ? Ki[Ki.indexOf(e)] = r : Ki.push(r)), r.patchFlag = -2, r;
	}
	if (ja(e) && (e = e.__vccOpts), t) {
		t = aa(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = k(e)), y(n) && (/* @__PURE__ */ Jt(n) && !d(n) && (n = s({}, n)), t.style = de(n));
	}
	let o = g(e) ? 1 : zi(e) ? 128 : Qn(e) ? 64 : y(e) ? 4 : h(e) ? 2 : 0;
	return B(e, t, n, r, i, o, a, !0);
}
function aa(e) {
	return e ? /* @__PURE__ */ Jt(e) || pi(e) ? s({}, e) : e : null;
}
function oa(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? da(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && ta(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(na(t)) : [a, na(t)] : na(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== Vi ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && oa(e.ssContent),
		ssFallback: e.ssFallback && oa(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && nr(u, c.clone(u)), u;
}
function sa(e = " ", t = 0) {
	return ra(Hi, null, e, t);
}
function ca(e) {
	return e == null || typeof e == "boolean" ? ra(Ui) : d(e) ? ra(Vi, null, e.slice()) : $i(e) ? la(e) : ra(Hi, null, String(e));
}
function la(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : oa(e);
}
function ua(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), ua(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !pi(t) ? t._ctx = In : r === 3 && In && (In.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			ua(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: In
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [sa(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function da(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = k([t.class, r.class]));
		else if (e === "style") t.style = de([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function fa(e, t, n, r = null) {
	gn(e, t, 7, [n, r]);
}
var pa = Jr(), ma = 0;
function ha() {
	return ma;
}
function ga(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || pa, o = {
		uid: ma++,
		vnode: e,
		type: i,
		parent: n,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Oe(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: n ? n.provides : Object.create(a.provides),
		ids: n ? n.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: yi(i, a),
		emitsOptions: ti(i, a),
		emit: null,
		emitted: null,
		propsDefaults: t,
		inheritAttrs: i.inheritAttrs,
		ctx: t,
		data: t,
		props: t,
		attrs: t,
		slots: t,
		refs: t,
		setupState: t,
		setupContext: null,
		suspense: r,
		suspenseId: r ? r.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = $r.bind(null, o), e.ce && e.ce(o), o;
}
var V = null, _a = () => V || In, va, ya;
{
	let e = ue(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	va = t("__VUE_INSTANCE_SETTERS__", (e) => V = e), ya = t("__VUE_SSR_SETTERS__", (e) => Ca = e);
}
var ba = (e) => {
	let t = V;
	return va(e), e.scope.on(), () => {
		e.scope.off(), va(t);
	};
}, xa = () => {
	V && V.scope.off(), va(null);
};
function Sa(e) {
	return e.vnode.shapeFlag & 4;
}
var Ca = !1;
function wa(e, t = !1, n = !1) {
	t && ya(t);
	let { props: r, children: i } = e.vnode, a = Sa(e);
	mi(e, r, a, t), Di(e, i, n || t);
	let o = a ? Ta(e, t) : void 0;
	return t && ya(!1), o;
}
function Ta(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Mr);
	let { setup: r } = n;
	if (r) {
		Je();
		let n = e.setupContext = r.length > 1 ? ka(e) : null, i = ba(e), a = hn(r, e, 0, [e.props, n]), o = b(a);
		if (Ye(), i(), (o || e.sp) && !ur(e) && ar(e), o) {
			if (a.then(xa, xa), t) return a.then((n) => {
				ya(!0);
				try {
					Ea(e, n, t);
				} finally {
					ya(!1);
				}
			}).catch((t) => {
				_n(t, e, 0);
			});
			e.asyncDep = a;
		} else Ea(e, a, t);
	} else Da(e, t);
}
function Ea(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : y(t) && (e.setupState = nn(t)), Da(e, n);
}
function Da(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = ba(e);
		Je();
		try {
			Fr(e);
		} finally {
			Ye(), t();
		}
	}
}
var Oa = { get(e, t) {
	return M(e, "get", ""), e[t];
} };
function ka(e) {
	return {
		attrs: new Proxy(e.attrs, Oa),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Aa(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(nn(Yt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ar) return Ar[n](e);
		},
		has(e, t) {
			return t in e || t in Ar;
		}
	}) : e.proxy;
}
function ja(e) {
	return h(e) && "__vccOpts" in e;
}
var Ma = (e, t) => /* @__PURE__ */ cn(e, t, Ca), Na = "3.5.44", Pa = void 0, Fa = typeof window < "u" && window.trustedTypes;
if (Fa) try {
	Pa = /* @__PURE__ */ Fa.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ia = Pa ? (e) => Pa.createHTML(e) : (e) => e, La = "http://www.w3.org/2000/svg", Ra = "http://www.w3.org/1998/Math/MathML", za = typeof document < "u" ? document : null, Ba = za && /* @__PURE__ */ za.createElement("template"), Va = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? za.createElementNS(La, e) : t === "mathml" ? za.createElementNS(Ra, e) : n ? za.createElement(e, { is: n }) : za.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => za.createTextNode(e),
	createComment: (e) => za.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => za.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Ba.innerHTML = Ia(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Ba.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Ha = /* @__PURE__ */ Symbol("_vtc");
function Ua(e, t, n) {
	let r = e[Ha];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var Wa = /* @__PURE__ */ Symbol("_vod"), Ga = /* @__PURE__ */ Symbol("_vsh"), Ka = /* @__PURE__ */ Symbol(""), qa = /(?:^|;)\s*display\s*:/;
function Ja(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Xa(r, t, "");
			}
			else for (let e in t) n[e] ?? Xa(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Xa(r, i, "") : eo(e, i, !g(t) && t ? t[i] : void 0, o) || Xa(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Ka];
			e && (n += ";" + e), r.cssText = n, a = qa.test(n);
		}
	} else t && e.removeAttribute("style");
	Wa in e && (i && t === n || (e[Wa] = a ? r.display : ""), e[Ga] && (r.display = "none"));
}
var Ya = /\s*!important$/;
function Xa(e, t, n) {
	if (d(n)) n.forEach((n) => Xa(e, t, n));
	else if (n ??= "", t.startsWith("--")) Ya.test(n) ? e.setProperty(t, n.replace(Ya, ""), "important") : e.setProperty(t, n);
	else {
		let r = $a(e, t);
		Ya.test(n) ? e.setProperty(D(r), n.replace(Ya, ""), "important") : e[r] = n;
	}
}
var Za = [
	"Webkit",
	"Moz",
	"ms"
], Qa = {};
function $a(e, t) {
	let n = Qa[t];
	if (n) return n;
	let r = E(t);
	if (r !== "filter" && r in e) return Qa[t] = r;
	r = ie(r);
	for (let n = 0; n < Za.length; n++) {
		let i = Za[n] + r;
		if (i in e) return Qa[t] = i;
	}
	return t;
}
function eo(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var to = "http://www.w3.org/1999/xlink";
function no(e, t, n, r, i, a = ge(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(to, t.slice(6, t.length)) : e.setAttributeNS(to, t, n) : n == null || a && !_e(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : v(n) ? String(n) : n);
}
function ro(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ia(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = _e(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function io(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ao(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var oo = /* @__PURE__ */ Symbol("_vei");
function so(e, t, n, r, i = null) {
	let a = e[oo] || (e[oo] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = uo(t);
		r ? io(e, n, a[t] = ho(r, i), s) : o && (ao(e, n, o, s), a[t] = void 0);
	}
}
var co = /(Once|Passive|Capture)$/, lo = /^on:?(?:Once|Passive|Capture)$/;
function uo(e) {
	let t, n;
	for (; (n = e.match(co)) && !lo.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : D(e.slice(2)), t];
}
var fo = 0, po = /* @__PURE__ */ Promise.resolve(), mo = () => fo ||= (po.then(() => fo = 0), Date.now());
function ho(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (d(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && gn(e, t, 5, a);
			}
		} else gn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = mo(), n;
}
var go = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, _o = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? Ua(e, r, c) : t === "style" ? Ja(e, n, r) : a(t) ? o(t) || so(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : vo(e, t, r, c)) ? (ro(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || no(e, t, r, c, s, t !== "value")) : e._isVueCE && (yo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? ro(e, E(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), no(e, t, r, c));
};
function vo(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && go(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return go(t) && g(n) ? !1 : t in e;
}
function yo(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = E(t);
	return Array.isArray(n) ? n.some((e) => E(e) === r) : Object.keys(n).some((e) => E(e) === r);
}
var bo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => se(t, e) : t;
};
function xo(e) {
	e.target.composing = !0;
}
function So(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var Co = /* @__PURE__ */ Symbol("_assign"), wo = /* @__PURE__ */ Symbol("_initialValue");
function To(e, t, n) {
	return t && (e = e.trim()), n && (e = ce(e)), e;
}
var Eo = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[wo] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[wo] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[Co] = bo(i);
		let a = r || i.props && i.props.type === "number";
		io(e, t ? "change" : "input", (t) => {
			t.target.composing || e[Co](To(e.value, n, a));
		}), (n || a) && io(e, "change", () => {
			e.value = To(e.value, n, a);
		}), t || (io(e, "compositionstart", xo), io(e, "compositionend", So), io(e, "change", So));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[wo];
		delete e[wo], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Co](To(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[Co] = bo(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ce(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, Do = {
	deep: !0,
	created(e, t, n) {
		e[Co] = bo(n), io(e, "change", () => {
			let t = e._modelValue, n = ko(e), r = e.checked, i = e[Co];
			if (d(t)) {
				let e = Ce(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (p(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(Ao(e, r));
		});
	},
	mounted: Oo,
	beforeUpdate(e, t, n) {
		e[Co] = bo(n), Oo(e, t, n);
	}
};
function Oo(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (d(t)) i = Ce(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Se(t, Ao(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function ko(e) {
	return "_value" in e ? e._value : e.value;
}
function Ao(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var jo = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], Mo = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => jo.some((n) => e[`${n}Key`] && !t.includes(n))
}, No = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = Mo[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, Po = /* @__PURE__ */ s({ patchProp: _o }, Va), Fo;
function Io() {
	return Fo ||= ki(Po);
}
var Lo = ((...e) => {
	let t = Io().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = zo(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Ro(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function Ro(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function zo(e) {
	return g(e) ? document.querySelector(e) : e;
}
// node_modules/pinia/dist/pinia.mjs
var Bo, Vo = (e) => Bo = e, Ho = () => Un() && Hn(Uo) || Bo, Uo = Symbol();
function Wo(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var Go;
(function(e) {
	e.direct = "direct", e.patchObject = "patch object", e.patchFunction = "patch function";
})(Go ||= {});
var Ko = typeof window < "u", qo = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function Jo(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function Yo(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		es(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function Xo(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function Zo(e) {
	try {
		e.dispatchEvent(new MouseEvent("click"));
	} catch {
		let t = document.createEvent("MouseEvents");
		t.initMouseEvent("click", !0, !0, window, 0, 0, 0, 80, 20, !1, !1, !1, !1, 0, null), e.dispatchEvent(t);
	}
}
var Qo = typeof navigator == "object" ? navigator : { userAgent: "" }, $o = /Macintosh/.test(Qo.userAgent) && /AppleWebKit/.test(Qo.userAgent) && !/Safari/.test(Qo.userAgent), es = Ko ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !$o ? ts : "msSaveOrOpenBlob" in Qo ? ns : rs : () => {};
function ts(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? Zo(r) : Xo(r.href) ? Yo(e, t, n) : (r.target = "_blank", Zo(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		Zo(r);
	}, 0));
}
function ns(e, t = "download", n) {
	if (typeof e == "string") {
		if (Xo(e)) Yo(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				Zo(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(Jo(e, n), t);
}
function rs(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return Yo(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(qo.HTMLElement)) || "safari" in qo, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || $o) && typeof FileReader < "u") {
		let t = new FileReader();
		t.onloadend = function() {
			let e = t.result;
			if (typeof e != "string") throw r = null, Error("Wrong reader.result type");
			e = o ? e : e.replace(/^data:[^;]*;/, "data:attachment/file;"), r ? r.location.href = e : location.assign(e), r = null;
		}, t.readAsDataURL(e);
	} else {
		let t = URL.createObjectURL(e);
		r ? r.location.assign(t) : location.href = t, r = null, setTimeout(function() {
			URL.revokeObjectURL(t);
		}, 4e4);
	}
}
var { assign: is } = Object;
function as() {
	let e = ke(!0), t = e.run(() => /* @__PURE__ */ Qt({})), n = [], r = [], i = Yt({
		install(e) {
			Vo(i), i._a = e, e.provide(Uo, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
		},
		use(e) {
			return this._a ? n.push(e) : r.push(e), this;
		},
		_p: n,
		_a: null,
		_e: e,
		_s: /* @__PURE__ */ new Map(),
		state: t
	});
	return i;
}
var os = () => {};
function ss(e, t, n, r = os) {
	e.push(t);
	let i = () => {
		let n = e.indexOf(t);
		n > -1 && (e.splice(n, 1), r());
	};
	return !n && Ae() && je(i), i;
}
function cs(e, ...t) {
	e.slice().forEach((e) => {
		e(...t);
	});
}
var ls = (e) => e(), us = Symbol(), ds = Symbol();
function fs(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!t.hasOwnProperty(n)) continue;
		let r = t[n], i = e[n];
		e[n] = Wo(i) && Wo(r) && e.hasOwnProperty(n) && !/* @__PURE__ */ P(r) && !/* @__PURE__ */ Gt(r) ? fs(i, r) : r;
	}
	return e;
}
var ps = Symbol();
function ms(e) {
	return !Wo(e) || !e.hasOwnProperty(ps);
}
var { assign: hs } = Object;
function gs(e) {
	return !!(/* @__PURE__ */ P(e) && e.effect);
}
function _s(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || (n.state.value[e] = i ? i() : {}), hs(/* @__PURE__ */ rn(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = Yt(Ma(() => {
			Vo(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = vs(e, l, t, n, r, !0), c;
}
function vs(e, t, n = {}, r, i, a) {
	let o, s = hs({ actions: {} }, n), c = { deep: !0 }, l, u, d = [], f = [], p, m = r.state.value[e];
	!a && !m && (r.state.value[e] = {});
	let h;
	function g(t) {
		let n;
		l = u = !1, typeof t == "function" ? (t(r.state.value[e]), n = {
			type: Go.patchFunction,
			storeId: e,
			events: p
		}) : (fs(r.state.value[e], t), n = {
			type: Go.patchObject,
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		Tn().then(() => {
			h === i && (l = !0);
		}), u = !0, cs(d, n, r.state.value[e]);
	}
	let v = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			hs(e, t);
		});
	} : os;
	function y() {
		o.stop(), d = [], f = [], r._s.delete(e);
	}
	let b = (t, n = "") => {
		if (us in t) return t[ds] = n, t;
		let i = function() {
			Vo(r);
			let n = Array.from(arguments), a = [], o = [];
			function s(e) {
				a.push(e);
			}
			function c(e) {
				o.push(e);
			}
			cs(f, {
				args: n,
				name: i[ds],
				store: x,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : x, n);
			} catch (e) {
				throw cs(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (cs(a, e), e)).catch((e) => (cs(o, e), Promise.reject(e))) : (cs(a, l), l);
		};
		return i[us] = !0, i[ds] = n, i;
	}, x = /* @__PURE__ */ Vt({
		_p: r,
		$id: e,
		$onAction: ss.bind(null, f),
		$patch: g,
		$reset: v,
		$subscribe(t, n = {}) {
			let i = ss(d, t, n.detached, () => a()), a = o.run(() => qn(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: Go.direct,
					events: p
				}, r);
			}, hs({}, c, n)));
			return i;
		},
		$dispose: y
	});
	r._s.set(e, x);
	let S = (r._a && r._a.runWithContext || ls)(() => r._e.run(() => (o = ke()).run(() => t({ action: b }))));
	for (let t in S) {
		let n = S[t];
		/* @__PURE__ */ P(n) && !gs(n) || /* @__PURE__ */ Gt(n) ? a || (m && ms(n) && (/* @__PURE__ */ P(n) ? n.value = m[t] : fs(n, m[t])), r.state.value[e][t] = n) : typeof n == "function" && (S[t] = b(n, t), s.actions[t] = n);
	}
	return hs(x, S), hs(/* @__PURE__ */ N(x), S), Object.defineProperty(x, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				hs(t, e);
			});
		}
	}), r._p.forEach((e) => {
		hs(x, o.run(() => e({
			store: x,
			app: r._a,
			pinia: r,
			options: s
		})));
	}), m && a && n.hydrate && n.hydrate(x.$state, m), l = !0, u = !0, x;
}
function ys(e, t, n) {
	let r, i, a = typeof t == "function";
	typeof e == "string" ? (r = e, i = a ? n : t) : (i = e, r = e.id);
	function o(e, n) {
		let o = Un();
		return e ||= o ? Hn(Uo, null) : null, e && Vo(e), e = Bo, e._s.has(r) || (a ? vs(r, t, i, e) : _s(r, i, e)), e._s.get(r);
	}
	return o.$id = r, o;
}
// src/host-context.ts
function H() {
	return document;
}
function U() {
	return typeof window < "u" ? window : globalThis;
}
function bs() {
	return U().SillyTavern?.getContext?.() ?? {};
}
function xs() {
	let e = U();
	if (typeof e.saveSettingsDebounced == "function") {
		e.saveSettingsDebounced();
		return;
	}
	let t = bs();
	typeof t.saveSettingsDebounced == "function" && t.saveSettingsDebounced();
}
function Ss() {
	try {
		return U().localStorage ?? null;
	} catch {
		return null;
	}
}
// src/character-management-module.ts
var Cs = "th-modern-character-management", ws = "th-modern-character-panel", Ts = "th-modern-character-list", Es = "th-modern-character-editor", Ds = "th-modern-character-summary", Os = "th-modern-character-summary-main", ks = "th-modern-character-summary-identity", As = "th-modern-character-summary-buttons", js = "th-modern-character-summary-fields";
function Ms(e, t) {
	e.body.classList.toggle(Cs, t), e.querySelector("#right-nav-panel")?.classList.toggle(ws, t), e.querySelector("#rm_characters_block")?.classList.toggle(Ts, t), e.querySelector("#rm_ch_create_block")?.classList.toggle(Es, t);
}
function Ns(e, t, n) {
	let r = e.createComment(`th-modern-character-${t.id || t.classList[0] || "node"}`);
	return t.before(r), n.append(t), {
		marker: r,
		node: t
	};
}
function Ps(e) {
	e.marker.parentNode?.insertBefore(e.node, e.marker), e.marker.remove();
}
function Fs(e) {
	e && ([...e.moves].reverse().forEach(Ps), e.summary.classList.remove(Ds), e.main.remove(), e.fields.remove());
}
function Is(e) {
	let t = e.querySelector("#avatar-and-name-block"), n = e.querySelector("#avatar_div"), r = e.querySelector("#rm_PinAndTabs"), i = e.querySelector("#name_div"), a = e.querySelector("#avatar_controls > .form_create_bottom_buttons_block"), o = e.querySelector("#char-management-dropdown")?.closest("label"), s = e.querySelector("#tags_div");
	if (!t || !n || !r || !i || !a || !o || !s) return null;
	let c = e.createElement("div");
	c.className = Os;
	let l = e.createElement("div");
	l.className = ks;
	let u = e.createElement("div");
	u.className = As;
	let d = e.createElement("div");
	d.className = js;
	let f = [];
	try {
		f.push(Ns(e, n, c)), c.append(l, u), f.push(Ns(e, r, l)), f.push(Ns(e, i, l)), f.push(Ns(e, a, u)), f.push(Ns(e, o, d)), f.push(Ns(e, s, d)), t.append(c, d), t.classList.add(Ds);
	} catch (e) {
		throw [...f].reverse().forEach(Ps), c.remove(), d.remove(), e;
	}
	return {
		buttons: u,
		buttonsBlock: a,
		dropdown: o,
		fields: d,
		identity: l,
		main: c,
		moves: f,
		name: i,
		pinAndTabs: r,
		summary: t,
		tags: s
	};
}
function Ls(e, t) {
	return t.summary.isConnected && t.summary.classList.contains(Ds) && t.main.parentElement === t.summary && t.fields.parentElement === t.summary && t.moves.every((e) => e.marker.isConnected && e.node.isConnected) && e.querySelector("#rm_PinAndTabs") === t.pinAndTabs && t.pinAndTabs.parentElement === t.identity && e.querySelector("#name_div") === t.name && t.name.parentElement === t.identity && t.buttonsBlock.parentElement === t.buttons && e.querySelector("#char-management-dropdown")?.closest("label") === t.dropdown && t.dropdown.parentElement === t.fields && e.querySelector("#tags_div") === t.tags && t.tags.parentElement === t.fields;
}
function Rs(e) {
	return e?.dataset.menuType === "create" || e?.dataset.menuType === "character_edit";
}
function zs(e) {
	let t = H(), n = U(), r = n.MutationObserver, i = null, a = null, o = null, s = 0, c = () => {
		Fs(i), i = null;
	}, l = () => {
		a &&= (Ps(a), null);
	}, u = (e) => {
		let n = t.querySelector("#rm_button_panel_pin_div"), r = e?.querySelector(":scope > .th-modern-drawer-titlebar .th-modern-drawer-actions");
		a && a.marker.isConnected && a.node === n && a.node.parentElement === r || (l(), n && r && (a = Ns(t, n, r), r.prepend(n)));
	}, d = () => {
		c(), l(), t.querySelector("#right-nav-panel")?.classList.remove("th-modern-character-empty-header"), t.querySelector("#bulkSelectedCount")?.removeAttribute("data-th-modern-count"), Ms(t, !1);
	}, f = () => {
		if (s = 0, !(e.is_active && e.settings.modernCharacterManagement)) {
			h(null), d();
			return;
		}
		Ms(t, !0);
		let r = t.querySelector("#right-nav-panel");
		h(r), u(r);
		let a = r?.querySelector("#result_info");
		r?.classList.toggle("th-modern-character-empty-header", !Rs(r) && !r?.querySelector("#rm_button_selected_ch h2")?.textContent?.trim() && (!a || n.getComputedStyle(a).display === "none"));
		let o = r?.querySelector("#bulkSelectedCount");
		o?.toggleAttribute("data-th-modern-count", Number(o.textContent?.trim()) > 0), Rs(r) ? (i && !Ls(t, i) && c(), i ??= Is(t)) : c();
	}, p = () => {
		s ||= n.requestAnimationFrame(f);
	}, m = new r(p);
	function h(e) {
		e !== o && (m.disconnect(), o = e, e && m.observe(e, {
			attributes: !0,
			attributeFilter: ["data-menu-type"],
			childList: !0,
			characterData: !0,
			subtree: !0
		}));
	}
	let g = qn(() => [e.is_active, e.settings.modernCharacterManagement], p, { immediate: !0 });
	return { destroy() {
		g(), m.disconnect(), s &&= (n.cancelAnimationFrame(s), 0), d();
	} };
}
// src/pointer-drag.ts
function Bs({ target: e, event: t, onMove: n, onStop: r, cursor: i = "col-resize" }) {
	let a = e.ownerDocument, o = a.defaultView || (typeof window < "u" ? window : null);
	if (!o) return r(), () => {};
	let s = t.pointerId, c = a.createElement("div");
	c.className = "th-modern-drag-shield", c.setAttribute("aria-hidden", "true"), c.style.cssText = `position:fixed;inset:0;z-index:2147483647;pointer-events:auto;touch-action:none;cursor:${i};background:transparent`, a.body.append(c);
	let l = !0, u = () => {
		if (l) {
			l = !1, o.removeEventListener("pointermove", d, !0), o.removeEventListener("pointerup", f, !0), o.removeEventListener("pointercancel", f, !0), o.removeEventListener("blur", u), o.removeEventListener("keydown", m, !0), a.removeEventListener("visibilitychange", p), e.removeEventListener("lostpointercapture", f), c.remove();
			try {
				e.hasPointerCapture?.(s) && e.releasePointerCapture(s);
			} catch {}
			r();
		}
	}, d = (e) => {
		e.pointerId === s && (e.pointerType === "mouse" && !(e.buttons & 1) ? u() : n(e));
	}, f = (e) => {
		e.pointerId === s && u();
	}, p = () => {
		a.hidden && u();
	}, m = (e) => {
		e.key === "Escape" && u();
	};
	o.addEventListener("pointermove", d, !0), o.addEventListener("pointerup", f, !0), o.addEventListener("pointercancel", f, !0), o.addEventListener("blur", u), o.addEventListener("keydown", m, !0), a.addEventListener("visibilitychange", p), e.addEventListener("lostpointercapture", f);
	try {
		e.setPointerCapture?.(s);
	} catch {}
	return u;
}
// src/code-mirror-deletion.ts
function Vs(e, t, n) {
	if (e.key !== "Backspace" && e.key !== "Delete") return;
	let r = e.target, i = r?.shadowRoot?.querySelector(".cm-content") ?? r?.closest(".cm-content");
	if (!i) return;
	let a = i.innerText;
	t(() => {
		i.isConnected && i.innerText !== a && n();
	});
}
// src/native-save-feedback.ts
async function Hs(e, t) {
	let n, r = new Promise((e, t) => {
		n = setTimeout(() => t(new DOMException("Preset save timed out", "TimeoutError")), 3e4);
	});
	try {
		return await Promise.race([e(), r]), t();
	} finally {
		clearTimeout(n);
	}
}
function Us(e, t) {
	return e !== t;
}
// src/preset-prompt-model.ts
function Ws(e, t, n, r, i, a, o, s) {
	return JSON.stringify({
		order: e.map(({ identifier: e, enabled: t }) => [e, !!t]),
		groups: t.map((e) => [
			e.id,
			e.name,
			e.parentId ?? null,
			e.identifiers,
			!!e.single_select,
			!!e.collapsed
		]),
		prompts: n.map((e) => [
			e.identifier,
			e.name,
			e.role,
			!!e.marker,
			!!e.system_prompt,
			e.injection_position,
			e.injection_depth,
			e.injection_trigger,
			o ? e.content : void 0
		]),
		counts: Object.entries(r).sort(([e], [t]) => e.localeCompare(t)),
		tokenUsage: i,
		collapsed: [...a.entries()],
		search: o,
		onlyEnabled: s
	});
}
function Gs(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.id == "string" && Array.isArray(t.identifiers);
}
function Ks(e) {
	let t = e.extensions?.luker?.prompt_groups;
	return Array.isArray(t) ? t.filter(Gs) : [];
}
function qs(e) {
	let t = e.extensions ??= {}, n = t.luker ??= {};
	return Array.isArray(n.prompt_groups) || (n.prompt_groups = []), n.prompt_groups;
}
function Js(e, t) {
	let n = [], r = e.get(t);
	for (; r && !n.includes(r) && n.length < 100;) n.unshift(r), r = r.parentId ? e.get(r.parentId) : void 0;
	return n;
}
function Ys(e, t) {
	let n = [], r = (i) => {
		for (let a of e) a.parentId === i && !n.includes(a.id) && a.id !== t && (n.push(a.id), r(a.id));
	};
	return r(t), n;
}
function Xs(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of [t, ...Ys(e, t)]) e.find((e) => e.id === r)?.identifiers.forEach((e) => n.add(e));
	return [...n];
}
function Zs(e, t) {
	return e.find((e) => e.identifiers.includes(t)) ?? null;
}
function Qs(e, t, n) {
	let r = [], i = /* @__PURE__ */ new Set(), a = new Map(t.map((e) => [e.id, e])), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of e.identifiers) o.has(t) || o.set(t, e);
	let c = [];
	for (let t of e) {
		let e = o.get(t.identifier), l = e ? s.get(e.id) : void 0;
		!l && e && (l = Js(a, e.id), s.set(e.id, l)), l ??= [];
		let u = 0;
		for (; u < c.length && u < l.length && c[u] === l[u];) u += 1;
		c = c.slice(0, u);
		for (let e = u; e < l.length; e += 1) {
			let t = l[e];
			r.push({
				kind: "group",
				group: t,
				depth: e,
				continued: i.has(t.id),
				ancestors: l.slice(0, e).map((e) => e.id)
			}), i.add(t.id), c.push(t);
		}
		r.push({
			kind: "prompt",
			identifier: t.identifier,
			enabled: t.enabled,
			prompt: n(t.identifier),
			groupId: e?.id ?? null,
			depth: l.length,
			ancestors: l.map((e) => e.id)
		});
	}
	return r;
}
function $s(e, t) {
	let n = Zs(e, t);
	return n?.single_select ? n.identifiers.filter((e) => e !== t) : [];
}
function ec(e, t, n) {
	let r = new Set($s(t, n));
	return r.size ? e.map((e) => r.has(e.identifier) ? {
		...e,
		enabled: !1
	} : e) : [...e];
}
function tc(e, t) {
	for (let n of e) n.identifiers = n.identifiers.filter((e) => t.has(e));
	let n = !0;
	for (; n;) {
		n = !1;
		let t = new Set(e.map((e) => e.id));
		for (let r = e.length - 1; r >= 0; --r) {
			let i = e[r];
			i.parentId && !t.has(i.parentId) && (i.parentId = null);
			let a = e.some((e) => e.parentId === i.id);
			!i.identifiers.length && !a && (e.splice(r, 1), n = !0);
		}
	}
}
function nc(e, t, n) {
	let r = new Set(t);
	for (let t of e) t.identifiers = t.identifiers.filter((e) => !r.has(e));
	(n ? e.find((e) => e.id === n) : void 0)?.identifiers.push(...t);
}
function rc(e, t) {
	nc(e, t.identifiers, null);
	let n = {
		id: t.id,
		name: t.name,
		collapsed: !1,
		identifiers: [...t.identifiers],
		parentId: t.parentId,
		single_select: !!t.single_select
	};
	return e.push(n), n;
}
function ic(e, t) {
	let n = e.findIndex((e) => e.id === t);
	if (n === -1) return;
	let [r] = e.splice(n, 1), i = r.parentId ?? null;
	for (let n of e) n.parentId === t && (n.parentId = i);
	(i ? e.find((e) => e.id === i) : void 0)?.identifiers.push(...r.identifiers);
}
function ac(e, t, n) {
	if (n === t || n && Ys(e, t).includes(n)) return !1;
	let r = e.find((e) => e.id === t);
	return r ? (r.parentId = n, !0) : !1;
}
function oc(e, t, n, r) {
	if (t.has(n) || !e.some((e) => e.identifier === n)) return null;
	let i = e.filter((e) => t.has(e.identifier));
	if (!i.length) return null;
	let a = e.filter((e) => !t.has(e.identifier)), o = a.findIndex((e) => e.identifier === n), s = r === "before" ? o : o + 1, c = [
		...a.slice(0, s),
		...i,
		...a.slice(s)
	];
	return c.every((t, n) => t === e[n]) ? null : c;
}
function sc(e, t, n) {
	let r = e.flatMap((e, n) => t.has(e.identifier) ? [n] : []);
	if (!r.length) return null;
	let i = e[(n === -1 ? r[0] : r[r.length - 1]) + n];
	return i ? oc(e, t, i.identifier, n === -1 ? "before" : "after") : null;
}
function cc(e, t, n) {
	let r = n ? e.findIndex((e) => e.identifier === n) : -1, i = r === -1 ? e.length : r + 1;
	return [
		...e.slice(0, i),
		...t,
		...e.slice(i)
	];
}
// src/preset-module.ts
var lc = "th-modern-preset-enabled", uc = "data-th-preset-tab", dc = "th-modern-preset-pm-section", fc = "th-modern-pm-narrow", pc = "th-modern-pm-detail-open", mc = "th-modern-preset-tab", hc = "th-modern-preset-collapsed:", gc = "th-modern-preset-recovery", _c = [
	"main",
	"nsfw",
	"jailbreak"
], vc = 400, yc = 800, bc = 5e3, xc = 800, Sc = 4, Cc = 48, wc = 1, Tc = 450, Ec = 8, Dc = "is-multiselect", Oc = /* @__PURE__ */ new Set(), kc = {
	system: "系统",
	user: "用户",
	assistant: "AI"
}, Ac = [
	"normal",
	"continue",
	"regenerate",
	"swipe",
	"quiet"
], jc = {
	normal: "正常",
	continue: "继续",
	regenerate: "重新生成",
	swipe: "滑动",
	quiet: "静默"
};
function Mc(e) {
	return Array.isArray(e) ? e.filter((e) => typeof e == "string" && e.length > 0) : [];
}
function W(e) {
	let t = e;
	return t?.dataDetached ? (t.window?.toastr?.warning?.(`只读模式：${t.detachedReason || "未能确认与宿主提示词模块同源"}，修改不会写入宿主。`), !0) : !1;
}
function Nc(e, t) {
	let n = (e) => {
		if (typeof e == "string") return e.trim();
		if (e && typeof e == "object") {
			let t = e;
			for (let e of [
				"source",
				"name",
				"label",
				"extension",
				"title"
			]) {
				let n = t[e];
				if (typeof n == "string" && n.trim()) return n.trim();
			}
		}
		return "";
	};
	try {
		if (!e || typeof e != "object") return "";
		let r = e;
		if (typeof r.get == "function") return n(r.get(t));
		if (Array.isArray(e)) {
			for (let r of e) if (r && typeof r == "object" && r.identifier === t) return n(r);
			return "";
		}
		return n(e[t]);
	} catch {
		return "";
	}
}
var Pc = [
	{
		id: "params",
		label: "参数"
	},
	{
		id: "prompts",
		label: "提示词"
	},
	{
		id: "advanced",
		label: "高级"
	}
], Fc = {
	"bi-arrow-clockwise": "fa-solid fa-rotate",
	"bi-arrow-counterclockwise": "fa-solid fa-arrow-rotate-left",
	"bi-arrow-left": "fa-solid fa-arrow-left",
	"bi-box-arrow-in-down": "fa-solid fa-file-import",
	"bi-box-arrow-right": "fa-solid fa-arrow-right-from-bracket",
	"bi-box-arrow-up": "fa-solid fa-file-export",
	"bi-check2-square": "fa-solid fa-square-check",
	"bi-check-all": "fa-solid fa-check-double",
	"bi-check-lg": "fa-solid fa-check",
	"bi-chevron-down": "fa-solid fa-chevron-down",
	"bi-chevron-right": "fa-solid fa-chevron-right",
	"bi-files": "fa-solid fa-copy",
	"bi-folder": "fa-solid fa-folder",
	"bi-folder2-open": "fa-solid fa-folder-open",
	"bi-folder-plus": "fa-solid fa-folder-plus",
	"bi-folder-x": "fa-solid fa-folder-minus",
	"bi-grip-vertical": "fa-solid fa-grip-vertical",
	"bi-pin-angle-fill": "fa-solid fa-thumbtack",
	"bi-plus-lg": "fa-solid fa-plus",
	"bi-search": "fa-solid fa-magnifying-glass",
	"bi-three-dots": "fa-solid fa-ellipsis",
	"bi-toggle-off": "fa-solid fa-toggle-off",
	"bi-toggle-on": "fa-solid fa-toggle-on",
	"bi-trash3": "fa-solid fa-trash-can",
	"bi-x-lg": "fa-solid fa-xmark"
};
function G(e) {
	return Fc[e] ?? (e.startsWith("fa-") ? e : `fa-solid ${e}`);
}
function Ic(e) {
	try {
		return U().localStorage.getItem(e);
	} catch {
		return null;
	}
}
function Lc(e, t) {
	try {
		let n = U().localStorage;
		t === null ? n.removeItem(e) : n.setItem(e, t);
	} catch {}
}
function K(e, t, n = "", r = "") {
	let i = e.createElement(t);
	return n && (i.className = n), r && (i.textContent = r), i;
}
function Rc(e, t, n, r) {
	let i = K(e, "button", `th-modern-pm-icon-button ${t}`.trim());
	return i.type = "button", i.title = n, i.setAttribute("aria-label", n), i.append(K(e, "i", G(r))), i;
}
function zc(e, t, n) {
	let r = K(e, "button", "th-modern-pm-toggle");
	return r.type = "button", r.setAttribute("role", "switch"), r.setAttribute("aria-checked", t === "mixed" ? "false" : String(t)), r.toggleAttribute("data-mixed", t === "mixed"), r.setAttribute("aria-label", t === "mixed" ? `${n}（部分开启）` : n), r.title = n, r;
}
function Bc(e, t) {
	let n = e.ownerDocument.createComment("th-modern-preset");
	return e.before(n), t.append(e), {
		marker: n,
		node: e
	};
}
function Vc(e, t) {
	e && (e.marker.isConnected ? e.marker.replaceWith(e.node) : t && t(e.node), e.marker.remove());
}
function Hc(e, t) {
	return e?.name?.trim() || t;
}
function Uc(e) {
	let t = 2166136261;
	for (let n of e) {
		for (let e = 0; e < n.length; e += 1) t ^= n.charCodeAt(e), t = Math.imul(t, 16777619);
		t = Math.imul(t ^ 31, 16777619);
	}
	return (t >>> 0).toString(36);
}
function Wc(e, t) {
	try {
		let n = e.performance?.getEntriesByType?.("resource") ?? [], r = `/scripts/${t}`;
		for (let e of n) {
			let t = e.name;
			if (typeof t == "string" && t.split("?")[0].split("#")[0].endsWith(r)) return t;
		}
	} catch {}
	return null;
}
function Gc(e, t, n) {
	if (!e) return null;
	try {
		let r = t.promptManager;
		if (r && r !== e) return "导入的提示词模块实例与页面全局 promptManager 不是同一个对象";
		let i = e.configuration?.prefix ?? "completion_", a = typeof n?.getElementById == "function" ? n.getElementById(`${i}prompt_manager`) : null, o = a ? a.querySelectorAll("li").length : 0;
		if (o > 0) {
			let t = 0;
			try {
				t = e.serviceSettings?.prompts?.length ?? 0;
			} catch {
				return "导入的提示词模块读取条目数据时抛错，判定为不同源实例";
			}
			if (t === 0) return `页面已渲染 ${o} 行条目，但导入的模块条目数据为空`;
			if (e.activeCharacter) try {
				let t = e.getPromptOrderForCharacter(e.activeCharacter);
				if (Array.isArray(t) && t.length === 0) return `页面已渲染 ${o} 行条目，但导入的模块排序数据为空`;
			} catch {}
		}
	} catch {}
	return null;
}
async function Kc() {
	let e = U(), t = H(), n = t.baseURI || e.location.href, r = Wc(e, "openai.js") ?? new URL("scripts/openai.js", n).href;
	try {
		let i = e.Function("url", "return import(url);"), a = await i(r), o = Wc(e, "preset-manager.js") ?? new URL("scripts/preset-manager.js", n).href, s = {};
		try {
			s = await i(o);
		} catch (e) {
			console.warn("[现代化预设] 无法加载宿主预设保存接口：", o, e);
		}
		let c = Gc(a.promptManager ?? null, e, t);
		return c && console.warn("[现代化预设] 提示词模块身份自检失败，已降级为只读模式：", c, r), {
			getPromptManager: () => a.promptManager ?? e.promptManager ?? null,
			getPreset: a.getChatCompletionPreset,
			detached: !!c,
			detachedReason: c ?? void 0,
			savePreset: c ? void 0 : s.getPresetManager && (async (e, t) => {
				let n = s.getPresetManager?.("openai");
				if (!n?.savePreset || !n.getPresetList) throw Error("宿主未提供预设保存接口");
				await n.savePreset(e, t, { skipUpdate: !0 });
				let { presets: r, preset_names: i } = n.getPresetList();
				Object.hasOwn(i, e) && (r[i[e]] = t);
			})
		};
	} catch (t) {
		return console.warn("[现代化预设] 无法加载宿主提示词接口：", r, t), { getPromptManager: () => e.promptManager ?? null };
	}
}
var qc = class {
	store;
	options;
	document = H();
	window = U();
	customCheckDirty;
	host;
	hostLoading = !1;
	scheduledSync = 0;
	panel;
	toolbar;
	presetsMove;
	pinMove;
	tabButtons = /* @__PURE__ */ new Map();
	dirtyBadge;
	saveButton;
	promptSection;
	shell;
	list;
	dropLine;
	editorHeader;
	editorExtra;
	editorBody;
	editorPlaceholder;
	editAreaMove;
	inspectMove;
	multiButton;
	batchBar;
	batchCount;
	tokenTotal;
	resizeObserver;
	isSwitchingPreset = !1;
	presetSwitchTimer = 0;
	dataDetached = !1;
	detachedReason = "";
	detachedNotice;
	sourceCacheKey = "";
	sourceCacheText = "";
	observer;
	observedPanel;
	observedSettings;
	observedContainer;
	tab;
	search = "";
	onlyEnabled = !1;
	unusedOpen = !1;
	selected = /* @__PURE__ */ new Set();
	activeId = null;
	activeGroupId = null;
	anchorId = null;
	editingId = null;
	editingPrompt = null;
	detailOpen = !1;
	collapsed = /* @__PURE__ */ new Map();
	collapsedKey = "";
	rows = [];
	visibleRows = [];
	renderedRows = /* @__PURE__ */ new Map();
	promptContents = [];
	unusedSection;
	editorHeaderSignature = "";
	groups = [];
	orderMap = /* @__PURE__ */ new Map();
	listSignature = "";
	suppressEditorEvents = !1;
	applyTimer = 0;
	dirtyTimer = 0;
	dirtyInterval = 0;
	dirty = null;
	localDirty = !1;
	editRevision = 0;
	stopSaveFeedback;
	presetSelectCleanup;
	editorApplyPending = !1;
	stopDrag;
	autoScrollFrame = 0;
	multiSelect = !1;
	longPress;
	suppressNextClick = !1;
	editorView = "edit";
	previewSource = void 0;
	lastCleanSnapshot = "";
	baselineStale = !1;
	boundHostEvents = [];
	destroyed = !1;
	constructor(e, t = {}) {
		this.store = e, this.options = t, this.customCheckDirty = t.checkDirty;
		let n = Ic(mc);
		this.tab = Pc.some((e) => e.id === n) ? n : "params";
		let r = this.window.MutationObserver;
		this.observer = new r((e) => {
			let t = this.observedPanel, n = t?.classList.contains("openDrawer");
			this.dirtyInterval && !n && this.stopDirtyPolling(), n && e.some((e) => e.target === t && !e.oldValue?.split(/\s+/).includes("openDrawer")) ? this.sync() : !n && !e.some((e) => e.target === t || e.target === this.observedSettings) ? this.listSignature = "" : this.scheduleSync();
		}), this.bindHostEventListeners();
	}
	scheduleSync = (e = 120) => {
		this.destroyed || this.isInternalCommitting || (this.scheduledSync &&= (this.window.clearTimeout(this.scheduledSync), 0), this.scheduledSync = this.window.setTimeout(() => {
			this.scheduledSync = 0, this.isInternalCommitting || this.sync();
		}, e));
	};
	destroy() {
		this.destroyed = !0, this.scheduledSync &&= (this.window.clearTimeout(this.scheduledSync), 0), this.presetSwitchTimer &&= (this.window.clearTimeout(this.presetSwitchTimer), 0), this.unbindHostEventListeners(), this.observer.disconnect(), this.observedPanel = void 0, this.observedSettings = void 0, this.observedContainer = void 0, this.teardown();
	}
	get promptManager() {
		return this.host?.getPromptManager() ?? null;
	}
	bindHostEventListeners() {
		let e = this.hostEventSource;
		if (!e || typeof e.on != "function") return;
		let t = () => {
			if (!this.flushEditorApply()) {
				let e = this.promptManager?.configuration?.prefix ?? "completion_", t = this.document.getElementById(`${e}prompt_manager_popup_entry_form_prompt`);
				if (t) {
					let e = !1;
					try {
						this.window.localStorage.setItem(gc, t.value), e = !0;
					} catch (n) {
						console.warn("[现代化界面] 保存预设恢复草稿到 localStorage 失败。", n);
						try {
							this.window.localStorage.removeItem(gc), this.window.localStorage.setItem(gc, t.value), e = !0;
						} catch {}
					}
					let n = e ? "切换前内容写回失败，草稿已保存在本机浏览器（键名 th-modern-preset-recovery）。" : "切换前内容写回失败，且浏览器本地存储不可用，请手动备份当前编辑内容。";
					this.window.toastr?.error?.(n);
				}
				this.editorApplyPending = !1;
			}
			this.cancelSaveFeedback(), this.isSwitchingPreset = !0, this.activeId = null, this.activeGroupId = null, this.anchorId = null, this.selected.clear(), this.editingId = null, this.editingPrompt = null, this.presetSwitchTimer && this.window.clearTimeout(this.presetSwitchTimer), this.presetSwitchTimer = this.window.setTimeout(() => {
				this.isSwitchingPreset = !1, this.presetSwitchTimer = 0, this.shell?.classList.remove("is-loading-preset"), this.listSignature = "", this.panel?.classList.contains("openDrawer") && this.scheduleSync(0);
			}, 1500), this.shell && this.shell.classList.add("is-loading-preset");
		}, n = (e, t = !1) => {
			try {
				if (t && (this.editingPrompt = null), e && (this.baselineStale = !0), this.listSignature = "", !this.panel?.classList.contains("openDrawer")) return;
				this.scheduleSync(16);
			} catch (e) {
				console.error("[现代化预设] 预设切换刷新异常：", e);
			}
		}, r = () => {
			this.isSwitchingPreset = !1, this.editRevision++, this.presetSwitchTimer && this.window.clearTimeout(this.presetSwitchTimer), this.presetSwitchTimer = 0, this.shell && this.shell.classList.remove("is-loading-preset"), this.activeId = null, this.activeGroupId = null, this.anchorId = null, this.selected.clear(), this.editingId = null, this.editingPrompt = null, n(!0);
		}, i = () => {
			n(!0, !0);
		}, a = () => {
			n(!this.localDirty);
		}, o = [
			["oai_preset_changed_before", t],
			["oai_preset_changed_after", r],
			["preset_changed", r],
			["oai_preset_import_ready", i],
			["main_api_changed", () => this.sync()],
			["chatLoaded", a],
			["chat_id_changed", a]
		];
		for (let [t, n] of o) e.on(t, n), this.boundHostEvents.push({
			event: t,
			handler: n
		});
	}
	unbindHostEventListeners() {
		let e = this.hostEventSource;
		if (e && typeof e.removeListener == "function") {
			for (let { event: t, handler: n } of this.boundHostEvents) try {
				e.removeListener(t, n);
			} catch {}
			this.boundHostEvents = [];
		}
	}
	get hostEventSource() {
		let e = this.window;
		return e.eventSource ?? e.SillyTavern?.getContext?.()?.eventSource;
	}
	isChatCompletionApi() {
		let e = this.document.getElementById("main_api");
		if (e?.value) return e.value === "openai";
		let t = this.window;
		return (t.SillyTavern?.getContext?.()?.mainApi || t.main_api) === "openai";
	}
	sync() {
		if (!this.store.is_active || !this.store.settings.modernPresetEditor) {
			this.observe(void 0, void 0, void 0), this.teardown();
			return;
		}
		if (!this.host) {
			this.ensureHost();
			return;
		}
		let e = this.document.getElementById("left-nav-panel") ?? void 0, t = this.document.getElementById("openai_settings") ?? void 0, n = this.document.getElementById("completion_prompt_manager") ?? void 0;
		this.observe(e, t, n);
		let r = this.document.getElementById("respective-presets-block"), i = this.promptManager;
		if (!this.isChatCompletionApi()) {
			this.teardown();
			return;
		}
		if (!e || !r || !t || !n || !i) return;
		let a = e.classList.contains("openDrawer");
		if (this.panel = e, e.classList.toggle(lc, !0), this.ensurePanelPin(e), this.ensureToolbar(r), this.ensurePromptShell(n), this.applyTab(), a) {
			this.baselineStale && (this.baselineStale = !1, this.resetCleanBaseline()), this.loadCollapsed(), this.groups = Ks(i.serviceSettings);
			let e = this.buildListSignature();
			e !== this.listSignature || this.search && i.serviceSettings.prompts.some((e, t) => e.content !== this.promptContents[t]) ? this.renderList(e) : this.syncEditor(), this.ensureDirtyPolling();
		} else this.stopDirtyPolling();
	}
	ensureHost() {
		this.hostLoading || (this.hostLoading = !0, (this.options.loadHost ?? Kc)().then((e) => {
			this.destroyed || (this.host = e, this.dataDetached = !!e.detached, this.detachedReason = e.detachedReason ?? "", this.dataDetached && this.window.toastr?.warning?.(`预设编辑器已进入只读模式：${this.detachedReason || "未能确认与宿主提示词模块同源"}。修改不会生效，请使用原生界面或刷新页面。`), this.resetCleanBaseline(), this.scheduleSync());
		}).catch((e) => {
			console.warn("[现代化界面] 预设界面无法读取酒馆提示词管理器，已保留原生界面。", e);
		}).finally(() => {
			this.hostLoading = !1;
		}));
	}
	observe(e, t, n) {
		(e !== this.observedPanel || t !== this.observedSettings || n !== this.observedContainer) && (this.observer.disconnect(), this.observedPanel = e, this.observedSettings = t, this.observedContainer = n, e && this.observer.observe(e, {
			attributes: !0,
			attributeFilter: ["class"],
			attributeOldValue: !0
		}), t && this.observer.observe(t, {
			attributes: !0,
			attributeFilter: ["style"]
		}), n && this.observer.observe(n, {
			childList: !0,
			subtree: !0
		}));
	}
	teardown() {
		this.cancelSaveFeedback(), this.flushEditorApply(), this.presetSelectCleanup?.(), this.presetSelectCleanup = void 0, this.stopDrag?.(), this.stopDrag = void 0, this.stopDirtyPolling(), this.presetSwitchTimer && this.window.clearTimeout(this.presetSwitchTimer), this.presetSwitchTimer = 0, this.isSwitchingPreset = !1, this.dirtyTimer = 0, this.dirtyInterval = 0, this.resizeObserver?.disconnect(), this.resizeObserver = void 0, this.cancelLongPress(), Vc(this.editAreaMove, (e) => {
			let t = this.document.getElementById("completion_prompt_manager_popup");
			t && t.append(e);
		}), this.editAreaMove = void 0, Vc(this.inspectMove, (e) => {
			let t = this.document.getElementById("completion_prompt_manager_popup");
			t && t.prepend(e);
		}), this.inspectMove = void 0, this.previewSource = void 0;
		let e = this.presetsMove?.node ?? this.document.getElementById("respective-presets-block");
		if (Vc(this.presetsMove, (e) => {
			let t = this.document.getElementById("ai_response_configuration");
			t && t.prepend(e);
		}), this.presetsMove = void 0, e && (this.toolbar?.contains(e) || !e.isConnected)) {
			let t = this.document.getElementById("ai_response_configuration");
			t && t.prepend(e);
		}
		let t = this.pinMove?.node ?? this.document.getElementById("lm_button_panel_pin_div");
		if (Vc(this.pinMove, (e) => {
			let t = this.document.getElementById("lm_button_panel_pin_div_parent") ?? this.document.getElementById("left-nav-panel");
			t && t.prepend(e);
		}), this.pinMove = void 0, t && (t.parentElement?.classList.contains("th-modern-drawer-actions") || !t.isConnected)) {
			let e = this.document.getElementById("lm_button_panel_pin_div_parent") ?? this.document.getElementById("left-nav-panel");
			e && e.prepend(t);
		}
		this.toolbar?.remove(), this.toolbar = void 0, this.tabButtons.clear(), this.shell?.remove(), this.shell = void 0, this.list = void 0, this.unusedSection = void 0, this.renderedRows.clear(), this.promptContents = [], this.editingId = null, this.editingPrompt = null, this.promptSection?.classList.remove(dc), this.promptSection = void 0, this.panel?.classList.remove(lc), this.panel?.removeAttribute(uc), this.panel = void 0;
	}
	ensurePanelPin(e) {
		let t = this.document.getElementById("lm_button_panel_pin_div"), n = e.querySelector(":scope > .th-modern-drawer-titlebar .th-modern-drawer-actions");
		if (!(this.pinMove && this.pinMove.marker.isConnected && this.pinMove.node === t && t?.parentElement === n) && (Vc(this.pinMove), this.pinMove = void 0, t && n)) {
			let e = this.document.createComment("th-modern-preset-pin");
			t.before(e), n.prepend(t), this.pinMove = {
				marker: e,
				node: t
			};
		}
	}
	ensureToolbar(e) {
		if (this.toolbar?.isConnected && e.parentElement === this.toolbar) return;
		let t = this.document.getElementById("ai_response_configuration");
		Vc(this.presetsMove, (e) => {
			t && t.prepend(e);
		}), this.presetsMove = void 0, this.toolbar && this.toolbar.contains(e) && t && t.prepend(e), this.toolbar?.remove();
		let n = K(this.document, "div", "th-modern-preset-toolbar");
		e.before(n), this.presetsMove = Bc(e, n), this.presetSelectCleanup?.();
		{
			let t = e.querySelector("#settings_preset_openai")?.value ?? "", n = (e) => {
				let n = e.target;
				n.matches("#settings_preset_openai") && (this.flushEditorApply() ? (t = n.value, this.isSwitchingPreset = !0, this.activeId = null, this.activeGroupId = null, this.anchorId = null, this.selected.clear(), this.editingId = null, this.editingPrompt = null, this.presetSwitchTimer && this.window.clearTimeout(this.presetSwitchTimer), this.presetSwitchTimer = this.window.setTimeout(() => {
					this.isSwitchingPreset = !1, this.presetSwitchTimer = 0, this.shell?.classList.remove("is-loading-preset"), this.listSignature = "", this.panel?.classList.contains("openDrawer") && this.scheduleSync(0);
				}, 1500), this.shell && this.shell.classList.add("is-loading-preset")) : (e.stopImmediatePropagation(), n.value = t));
			};
			e.addEventListener("change", n, !0), this.presetSelectCleanup = () => e.removeEventListener("change", n, !0);
		}
		let r = K(this.document, "div", "th-modern-preset-tabs"), i = K(this.document, "div", "th-modern-preset-tablist");
		i.setAttribute("role", "tablist"), this.tabButtons.clear();
		for (let e of Pc) {
			let t = K(this.document, "button", "th-modern-preset-tab");
			t.type = "button", t.setAttribute("role", "tab"), t.dataset.tab = e.id, t.append(K(this.document, "span", "", e.label)), e.id === "prompts" && t.append(K(this.document, "span", "th-modern-preset-tab-count")), t.addEventListener("click", () => this.setTab(e.id)), i.append(t), this.tabButtons.set(e.id, t);
		}
		let a = K(this.document, "div", "th-modern-preset-status");
		this.dirtyBadge = K(this.document, "span", "th-modern-preset-dirty"), this.saveButton = K(this.document, "button", "th-modern-preset-save menu_button", "保存预设"), this.saveButton.type = "button", this.saveButton.addEventListener("click", async () => {
			if (W(this)) return;
			if (this.editingId && this.editorView === "edit" && !this.applyEditor()) {
				this.window.toastr?.error?.("条目内容未能写回，未发起预设保存，请查看控制台错误");
				return;
			}
			if (!this.flushEditorApply()) return;
			let e = () => this.document.getElementById("settings_preset_openai")?.selectedOptions[0]?.textContent, t = e(), n = this.host, r = n?.getPreset?.(), i = this.window.toastr;
			if (!t?.trim() || !r || !n?.savePreset) {
				i?.error?.("宿主预设保存接口不可用，请使用原生保存按钮。");
				return;
			}
			if (Oc.has(t)) {
				i?.info?.("此预设的上一次保存仍在等待宿主响应，请稍后再试。");
				return;
			}
			this.cancelSaveFeedback();
			let a = this.takeSnapshot(), o = this.editRevision, s = !0, c = () => s && e() === t;
			this.stopSaveFeedback = () => {
				s = !1;
			}, this.saveButton.disabled = !0, this.saveButton.textContent = "保存中…", Oc.add(t);
			try {
				await Hs(async () => {
					try {
						await n.savePreset(t, r);
					} finally {
						Oc.delete(t);
					}
				}, c) && a && (this.lastCleanSnapshot = a, this.localDirty = Us(o, this.editRevision), this.runDirtyCheck(), i?.success?.("预设已更新"));
			} catch (e) {
				console.error("[现代化预设] 保存失败", e), c() && i?.error?.(e?.name === "TimeoutError" ? "等待保存结果超时。可继续编辑，宿主响应后可再次保存。" : "预设保存失败，请重试。");
			} finally {
				s && this.cancelSaveFeedback();
			}
		}), a.append(this.dirtyBadge, this.saveButton), r.append(i, a), n.append(r), this.toolbar = n, this.renderDirty();
	}
	cancelSaveFeedback() {
		this.stopSaveFeedback?.(), this.stopSaveFeedback = void 0, this.saveButton && (this.saveButton.disabled = !1, this.saveButton.textContent = "保存预设");
	}
	setTab(e) {
		this.tab !== e && this.flushEditorApply() && (this.tab = e, Lc(mc, e), this.applyTab(), e === "prompts" && (this.activeId = null, this.activeGroupId = null, this.anchorId = null, this.clearSelection(), this.updateNarrow()), this.panel?.querySelector(".scrollableInner")?.scrollTo({ top: 0 }));
	}
	applyTab() {
		this.panel?.setAttribute(uc, this.tab);
		for (let [e, t] of this.tabButtons) {
			let n = e === this.tab;
			t.classList.toggle("is-active", n), t.setAttribute("aria-selected", String(n));
		}
	}
	getActiveCharacterTarget() {
		let e = this.promptManager;
		if (!e) return;
		if (e.activeCharacter && e.getPromptOrderForCharacter(e.activeCharacter)?.length) return e.activeCharacter;
		let t = e.configuration?.promptOrder?.dummyId;
		if (t !== void 0 && e.getPromptOrderForCharacter({ id: t })?.length) return { id: t };
		if (Array.isArray(e.serviceSettings?.prompt_order) && e.serviceSettings.prompt_order.length > 0) {
			let t = e.serviceSettings.prompt_order.find((e) => Array.isArray(e?.order) && e.order.length > 0);
			if (t && t.character_id !== void 0) return { id: t.character_id };
		}
		return e.activeCharacter ?? (t === void 0 ? void 0 : { id: t });
	}
	takeSnapshot() {
		let e = this.promptManager;
		if (!e) return "";
		try {
			let t = [];
			for (let e of this.getOrder()) t.push(e.identifier, e.enabled ? "1" : "0");
			let n = [...e.serviceSettings.prompts || []].sort((e, t) => String(e.identifier).localeCompare(String(t.identifier)));
			for (let e of n) t.push(e.identifier, e.name || "", e.role || "system", e.content || "", e.system_prompt ? "1" : "0", e.marker ? "1" : "0", String(e.injection_position ?? 0), String(e.injection_depth ?? 0));
			let r = [...Ks(e.serviceSettings) || []].sort((e, t) => String(e.id).localeCompare(String(t.id)));
			for (let e of r) t.push(e.id, e.name, [...e.identifiers || []].sort().join(""), e.parentId || "", e.single_select ? "1" : "0");
			let i = this.host?.getPreset?.() ?? e.serviceSettings;
			if (i && typeof i == "object") {
				let { prompts: e, prompt_order: n, ...r } = i;
				t.push(JSON.stringify(r));
			}
			return Uc(t);
		} catch {
			return "";
		}
	}
	resetCleanBaseline() {
		this.cancelSaveFeedback(), this.lastCleanSnapshot = this.takeSnapshot(), this.localDirty = !1, this.dirty = !this.lastCleanSnapshot && null, this.renderDirty();
	}
	checkDirtyState() {
		if (this.customCheckDirty) return this.customCheckDirty();
		let e = this.takeSnapshot();
		return !e || !this.lastCleanSnapshot ? null : e !== this.lastCleanSnapshot;
	}
	stopDirtyPolling() {
		this.dirtyInterval &&= (this.window.clearInterval(this.dirtyInterval), 0), this.dirtyTimer &&= (this.window.clearTimeout(this.dirtyTimer), 0);
	}
	ensureDirtyPolling() {
		this.dirtyInterval || (this.dirtyInterval = this.window.setInterval(() => {
			if (!this.panel?.classList.contains("openDrawer")) {
				this.stopDirtyPolling();
				return;
			}
			if (this.document.hidden || this.document.documentElement?.classList.contains("st-oce-streaming")) return;
			let e = !this.localDirty && !this.applyTimer && this.checkDirtyState() === !0;
			this.runDirtyCheck(), e && this.scheduleSync();
		}, bc), this.scheduleDirtyCheck());
	}
	scheduleDirtyCheck = (e = yc) => {
		this.toolbar && (this.window.clearTimeout(this.dirtyTimer), this.dirtyTimer = this.window.setTimeout(() => {
			this.dirtyTimer = 0, this.runDirtyCheck();
		}, e));
	};
	runDirtyCheck() {
		let e = this.localDirty || this.applyTimer ? !0 : this.checkDirtyState();
		e !== this.dirty && (this.dirty = e, this.renderDirty());
	}
	renderDirty() {
		if (!this.dirtyBadge || !this.saveButton) return;
		let e = this.dirty === !0;
		this.dirtyBadge.textContent = e ? "未保存的修改" : this.dirty === !1 ? "已保存" : "", this.dirtyBadge.classList.toggle("is-dirty", e), this.saveButton.classList.toggle("is-dirty", e);
	}
	ensurePromptShell(e) {
		let t = this.findPromptSection(e);
		if (t !== this.promptSection && (this.promptSection?.classList.remove(dc), this.promptSection = t ?? void 0, this.promptSection?.classList.add(dc)), this.shell?.isConnected) {
			this.shell.previousElementSibling !== e && e.after(this.shell);
			return;
		}
		let n = K(this.document, "div", "th-modern-pm");
		if (e.after(n), this.shell = n, this.listSignature = "", n.append(this.buildPromptToolbar(), this.buildBatchBar()), this.dataDetached) {
			let e = K(this.document, "div", "th-modern-pm-detached-notice");
			e.setAttribute("role", "status"), e.textContent = `只读模式：${this.detachedReason || "未能确认与宿主提示词模块同源"}。这里只能查看，改动不会写入宿主。`, n.append(e), this.detachedNotice = e, n.classList.add("is-detached");
		}
		let r = K(this.document, "div", "th-modern-pm-body"), i = K(this.document, "div", "th-modern-pm-list");
		i.setAttribute("role", "listbox"), i.setAttribute("aria-multiselectable", "true"), i.tabIndex = 0, i.style.setProperty("--th-modern-pm-indent-step", `${wc}rem`), i.addEventListener("click", this.handleListClick), i.addEventListener("pointerdown", this.handleListPointerDown), i.addEventListener("pointerdown", this.handleLongPressStart), i.addEventListener("pointermove", this.handleLongPressMove), i.addEventListener("pointerup", this.cancelLongPress), i.addEventListener("pointercancel", this.cancelLongPress), i.addEventListener("contextmenu", this.handleListContextMenu), i.addEventListener("keydown", this.handleListKeyDown), this.dropLine = K(this.document, "div", "th-modern-pm-drop-line"), this.list = i;
		let a = K(this.document, "section", "th-modern-pm-editor");
		this.editorHeader = K(this.document, "div", "th-modern-pm-editor-header"), this.editorHeaderSignature = "", this.editorExtra = K(this.document, "div", "th-modern-pm-editor-extra"), this.editorBody = K(this.document, "div", "th-modern-pm-editor-body"), this.editorBody.addEventListener("input", this.handleEditorInput, !0), this.editorBody.addEventListener("change", this.handleEditorInput, !0), this.editorBody.addEventListener("keydown", this.handleEditorKeyDown, !0), this.editorBody.addEventListener("focusout", this.flushEditorApplyOnFocusOut, !0), this.editorBody.addEventListener("click", this.handleEditorClick, !0), this.editorPlaceholder = K(this.document, "div", "th-modern-pm-editor-placeholder"), a.append(this.editorHeader, this.editorExtra, this.editorBody, this.editorPlaceholder), r.append(i, a), n.append(r), n.classList.toggle(Dc, this.multiSelect), this.editingId = null, this.editingPrompt = null;
		let o = this.window.ResizeObserver;
		this.resizeObserver?.disconnect(), this.resizeObserver = o ? new o(() => this.updateNarrow()) : void 0, this.resizeObserver?.observe(n), this.updateNarrow();
	}
	findPromptSection(e) {
		let t = e;
		for (; t?.parentElement && t.parentElement.id !== "openai_settings";) t = t.parentElement;
		return t?.parentElement ? t : null;
	}
	updateNarrow() {
		if (!this.shell) return;
		let e = this.shell.getBoundingClientRect().width, t = e > 0 && e < xc;
		this.shell.classList.toggle(fc, t), this.shell.classList.toggle(pc, t && this.detailOpen);
		for (let e of this.shell.querySelectorAll(".th-modern-pm-editor-more")) e.open = !t;
	}
	buildPromptToolbar() {
		let e = K(this.document, "div", "th-modern-pm-toolbar"), t = K(this.document, "label", "th-modern-pm-search");
		t.append(K(this.document, "i", G("bi-search")));
		let n = K(this.document, "input", "text_pole");
		n.type = "search", n.placeholder = "搜索条目名称或内容", n.value = this.search, n.addEventListener("input", () => {
			let e = n.value.trim().toLowerCase();
			e !== this.search && (this.search = e, this.renderFilteredRows());
		}), t.append(n);
		let r = K(this.document, "button", "th-modern-pm-chip", "仅显示启用");
		r.type = "button", r.setAttribute("aria-pressed", String(this.onlyEnabled)), r.addEventListener("click", () => {
			this.onlyEnabled = !this.onlyEnabled, r.setAttribute("aria-pressed", String(this.onlyEnabled)), this.renderFilteredRows();
		});
		let i = K(this.document, "button", "th-modern-pm-chip th-modern-pm-multi");
		i.type = "button", i.title = "多选模式：单击条目即可勾选，手机上也可以长按条目进入", i.append(K(this.document, "i", G("bi-check2-square")), K(this.document, "span", "", "多选")), i.setAttribute("aria-pressed", String(this.multiSelect)), i.addEventListener("click", () => this.setMultiSelect(!this.multiSelect)), this.multiButton = i, this.tokenTotal = K(this.document, "span", "th-modern-pm-token-total");
		let a = K(this.document, "button", "th-modern-pm-add menu_button");
		a.type = "button", a.append(K(this.document, "i", G("bi-plus-lg")), K(this.document, "span", "", "新增")), a.title = "在选中条目下方新增条目", a.addEventListener("click", () => this.addPromptEntry());
		let o = K(this.document, "details", "th-modern-pm-more"), s = K(this.document, "summary", "th-modern-pm-icon-button");
		s.title = "更多操作", s.setAttribute("aria-label", "更多操作"), s.append(K(this.document, "i", G("bi-three-dots")));
		let c = K(this.document, "div", "th-modern-pm-menu"), l = [
			[
				"bi-box-arrow-in-down",
				"导入条目",
				() => {
					W(this) || this.promptManager?.handleImport?.();
				}
			],
			[
				"bi-box-arrow-up",
				"导出条目",
				() => {
					W(this) || this.promptManager?.handleFullExport?.();
				}
			],
			[
				"bi-arrow-counterclockwise",
				"重置当前角色的排序",
				() => {
					W(this) || this.promptManager?.handleCharacterReset?.();
				}
			]
		];
		for (let [e, t, n] of l) {
			let r = K(this.document, "button", "th-modern-pm-menu-item");
			r.type = "button", r.append(K(this.document, "i", G(e)), K(this.document, "span", "", t)), r.addEventListener("click", () => {
				o.open = !1, n();
			}), c.append(r);
		}
		return o.append(s, c), e.append(t, r, i, this.tokenTotal, a, o), e;
	}
	buildBatchBar() {
		let e = K(this.document, "div", "th-modern-pm-batch");
		e.hidden = !0, this.batchCount = K(this.document, "span", "th-modern-pm-batch-count");
		let t = [
			[
				"bi-toggle-on",
				"开启",
				() => this.setEnabled([...this.selected], !0)
			],
			[
				"bi-toggle-off",
				"关闭",
				() => this.setEnabled([...this.selected], !1)
			],
			[
				"bi-folder-plus",
				"建组",
				() => void this.createGroupFromSelection()
			],
			[
				"bi-files",
				"复制",
				() => this.copyEntries([...this.selected])
			],
			[
				"bi-trash3",
				"删除",
				() => void this.deleteEntries([...this.selected])
			],
			[
				"bi-check-all",
				"全选",
				() => this.selectAllVisible()
			],
			[
				"bi-x-lg",
				"完成",
				() => this.clearSelection()
			]
		];
		e.append(this.batchCount);
		for (let [n, r, i] of t) {
			let t = K(this.document, "button", "th-modern-pm-batch-button");
			t.type = "button", t.append(K(this.document, "i", G(n)), K(this.document, "span", "", r)), t.addEventListener("click", i), e.append(t);
		}
		return this.batchBar = e, e;
	}
	getOrder() {
		let e = this.promptManager;
		if (!e) return [];
		let t = this.getActiveCharacterTarget(), n = e.getPromptOrderForCharacter(t);
		if ((!n || !n.length) && Array.isArray(e.serviceSettings?.prompt_order) && e.serviceSettings.prompt_order.length > 0) {
			let t = e.serviceSettings.prompt_order.find((e) => Array.isArray(e?.order) && e.order.length > 0);
			t?.order && (n = t.order);
		}
		return n ?? [];
	}
	getPrompt(e) {
		return this.promptManager?.getPromptById(e) ?? null;
	}
	getGroup(e) {
		return e ? this.groups.find((t) => t.id === e) : void 0;
	}
	loadCollapsed() {
		let e = `${hc}${this.document.querySelector("#settings_preset_openai")?.selectedOptions[0]?.textContent ?? ""}`;
		if (e !== this.collapsedKey) {
			this.collapsedKey = e, this.collapsed = /* @__PURE__ */ new Map();
			try {
				let t = JSON.parse(Ic(e) ?? "{}");
				if (t && typeof t == "object" && !Array.isArray(t)) for (let [e, n] of Object.entries(t)) typeof n == "boolean" && this.collapsed.set(e, n);
			} catch {}
		}
	}
	isCollapsed(e) {
		return this.collapsed.get(e.id) ?? !!e.collapsed;
	}
	toggleCollapsed(e) {
		let t = this.getGroup(e);
		t && (this.collapsed.set(e, !this.isCollapsed(t)), Lc(this.collapsedKey, JSON.stringify(Object.fromEntries(this.collapsed))), this.renderList());
	}
	matchesFilter(e) {
		return this.onlyEnabled && !e.enabled ? !1 : !this.search || Hc(e.prompt, e.identifier).toLowerCase().includes(this.search) || (e.prompt?.content ?? "").toLowerCase().includes(this.search);
	}
	computeVisibleRows() {
		if (this.search || this.onlyEnabled) {
			let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
			for (let n of this.rows) n.kind === "prompt" && this.matchesFilter(n) && (t.add(n), n.ancestors.forEach((t) => e.add(t)));
			return this.rows.filter((n) => n.kind === "group" ? e.has(n.group.id) : t.has(n));
		}
		let e = new Set(this.groups.filter((e) => this.isCollapsed(e)).map((e) => e.id));
		return this.rows.filter((t) => !t.ancestors.some((t) => e.has(t)));
	}
	buildListSignature() {
		let e = this.promptManager;
		return e ? Ws(this.getOrder(), this.groups, e.serviceSettings.prompts || [], e.tokenHandler?.getCounts?.() ?? {}, e.tokenUsage, this.collapsed, "", !1) : "";
	}
	renderList(e) {
		let t = this.promptManager, n = this.list;
		if (!t || !n) return;
		this.loadCollapsed();
		let r = this.getOrder();
		this.orderMap = new Map(r.map((e) => [e.identifier, e])), this.groups = Ks(t.serviceSettings);
		let i = /* @__PURE__ */ new Map();
		this.promptContents = [];
		for (let e of t.serviceSettings.prompts) i.has(e.identifier) || i.set(e.identifier, e), this.promptContents.push(e.content);
		this.rows = Qs(r, this.groups, (e) => i.get(e) ?? null);
		let a = new Set(r.map((e) => e.identifier));
		for (let e of [...this.selected]) a.has(e) || this.selected.delete(e);
		this.activeId && !a.has(this.activeId) && !this.getPrompt(this.activeId) && (this.activeId = null), this.activeGroupId && !this.getGroup(this.activeGroupId) && (this.activeGroupId = null);
		let o = t.tokenHandler?.getCounts?.() ?? {};
		n.classList.toggle("has-tokens", r.some((e) => typeof o[e.identifier] == "number"));
		let s = n.scrollTop;
		this.renderedRows.clear(), this.unusedSection = this.createUnusedSection(t, a), n.replaceChildren(this.unusedSection, ...this.dropLine ? [this.dropLine] : []), this.renderFilteredRows(!0), n.scrollTop = s;
		let c = this.tabButtons.get("prompts")?.querySelector(".th-modern-preset-tab-count");
		c && (c.textContent = String(r.length)), this.tokenTotal && (this.tokenTotal.textContent = t.tokenUsage ? `总 Token：${t.tokenUsage}` : ""), this.renderBatchBar(), this.syncEditor(), this.listSignature = e ?? this.buildListSignature();
	}
	buildGroupStates() {
		let e = /* @__PURE__ */ new Map();
		for (let t of this.groups) e.set(t.id, {
			enabled: 0,
			total: 0
		});
		for (let t of this.rows) if (t.kind === "prompt") for (let n of t.ancestors) {
			let r = e.get(n);
			r && (r.total += 1, t.enabled && (r.enabled += 1));
		}
		return e;
	}
	renderFilteredRows(e = !1) {
		let { list: t, promptManager: n, unusedSection: r } = this;
		if (!t || !n || !r) return;
		let i = e ? 0 : t.scrollTop;
		this.visibleRows = this.computeVisibleRows();
		let a = new Set(this.visibleRows);
		for (let [e, t] of this.renderedRows) a.has(e) || (t.remove(), this.renderedRows.delete(e));
		let o = t.querySelector(":scope > .th-modern-pm-empty");
		if (!this.visibleRows.length) {
			o || t.insertBefore(K(this.document, "div", "th-modern-pm-empty", this.rows.length ? "没有符合条件的条目" : "列表里还没有条目"), r);
			return;
		}
		o?.remove();
		let s = n.tokenHandler?.getCounts?.() ?? {}, c = this.groups.length ? this.buildGroupStates() : void 0, l = this.document.createDocumentFragment();
		for (let e of this.visibleRows) {
			let r = this.renderedRows.get(e);
			if (r) {
				l.firstChild && t.insertBefore(l, r);
				continue;
			}
			let i = e.kind === "group" ? this.createGroupRow(e, c?.get(e.group.id)) : this.createPromptRow(n, e, s[e.identifier]);
			this.renderedRows.set(e, i), l.append(i);
		}
		l.firstChild && t.insertBefore(l, r), e || (t.scrollTop = i);
	}
	getGroupState(e) {
		let t = Xs(this.groups, e.id);
		return {
			enabled: t.filter((e) => this.orderMap.get(e)?.enabled).length,
			total: t.length
		};
	}
	createGroupRow(e, t) {
		let { group: n } = e, r = this.isCollapsed(n), i = t ?? this.getGroupState(n), a = K(this.document, "div", "th-modern-pm-row is-group-header");
		a.tabIndex = 0, a.setAttribute("role", "option"), a.dataset.groupId = n.id, a.style.setProperty("--th-modern-pm-indent-level", String(e.depth)), a.classList.toggle("is-active", n.id === this.activeGroupId), a.classList.toggle("is-disabled", i.enabled === 0), a.classList.toggle("is-continued", e.continued);
		let o = K(this.document, "span", "th-modern-pm-handle");
		o.title = "拖动整组", o.append(K(this.document, "i", G("bi-grip-vertical")));
		let s = Rc(this.document, "th-modern-pm-collapse", r ? "展开分组" : "折叠分组", r ? "bi-chevron-right" : "bi-chevron-down");
		s.setAttribute("aria-expanded", String(!r)), s.addEventListener("click", (e) => {
			e.stopPropagation(), this.toggleCollapsed(n.id);
		});
		let c = K(this.document, "span", "th-modern-pm-main");
		c.append(K(this.document, "i", `th-modern-pm-kind ${G(r ? "bi-folder" : "bi-folder2-open")}`), K(this.document, "span", "th-modern-pm-name", n.name || "未命名分组"), K(this.document, "span", "th-modern-pm-group-count", `${i.enabled}/${i.total}`)), n.single_select && c.append(K(this.document, "span", "th-modern-pm-badge is-mode", "单选")), e.continued && c.append(K(this.document, "span", "th-modern-pm-badge", "续"));
		let l = n.single_select ? i.enabled > 0 : i.enabled === i.total ? !0 : i.enabled ? "mixed" : !1, u = zc(this.document, l, n.single_select ? "单选组：有选项开启时点击全部关闭，否则开启第一项" : "开启或关闭组内全部条目");
		u.disabled = !i.total, u.addEventListener("click", (e) => {
			e.stopPropagation(), e.preventDefault(), this.toggleGroup(n.id);
		});
		let d = Xs(this.groups, n.id), f = d.length > 0 && d.every((e) => this.selected.has(e));
		return a.classList.toggle("is-selected", this.multiSelect && f), a.setAttribute("aria-selected", String(this.multiSelect && f)), a.append(o, this.createCheck(f), s, c, u), a;
	}
	createPromptRow(e, t, n) {
		let { identifier: r, prompt: i } = t, a = K(this.document, "div", "th-modern-pm-row");
		a.tabIndex = 0, a.dataset.id = r, a.style.setProperty("--th-modern-pm-indent-level", String(t.depth)), a.setAttribute("role", "option"), a.setAttribute("aria-selected", String(this.selected.has(r))), a.classList.toggle("is-disabled", !t.enabled), a.classList.toggle("is-active", r === this.activeId && !this.activeGroupId), a.classList.toggle("is-selected", this.selected.has(r)), a.classList.toggle("is-marker", !!i?.marker), a.classList.toggle("is-grouped", t.depth > 0), a.classList.toggle("is-missing", !i);
		let o = K(this.document, "span", "th-modern-pm-handle");
		if (o.title = "拖动排序；选中多项后可一起拖动", o.append(K(this.document, "i", G("bi-grip-vertical"))), a.append(o, this.createCheck(this.selected.has(r))), i?.marker) {
			let e = K(this.document, "i", `th-modern-pm-kind ${G("bi-pin-angle-fill")}`);
			e.title = "占位条目：内容由酒馆在生成时填入", a.append(e);
		}
		let s = K(this.document, "span", "th-modern-pm-main");
		s.append(K(this.document, "span", "th-modern-pm-name", Hc(i, r))), a.append(s);
		let c = K(this.document, "span", "th-modern-pm-badges");
		i && !i.marker && i.role && c.append(K(this.document, "span", `th-modern-pm-badge is-role-${i.role}`, kc[i.role] ?? i.role)), i?.injection_position === 1 && c.append(K(this.document, "span", "th-modern-pm-badge is-depth", `@${i.injection_depth ?? 4}`));
		let l = Mc(i?.injection_trigger);
		if (l.length) {
			let e = K(this.document, "span", "th-modern-pm-badge is-trigger", `⟳ ${l.length}`);
			e.title = `触发时机：${l.map((e) => jc[e] ?? e).join(" / ")}`, c.append(e);
		}
		i || c.append(K(this.document, "span", "th-modern-pm-badge is-warning", "缺失")), a.append(c), a.append(K(this.document, "span", "th-modern-pm-tokens", typeof n == "number" ? String(n) : ""));
		let u = K(this.document, "span", "th-modern-pm-actions");
		if (i && !i.marker) {
			let e = Rc(this.document, "th-modern-pm-copy", "复制条目", "bi-files");
			e.addEventListener("click", (e) => {
				e.stopPropagation(), this.copyEntries([r]);
			}), u.append(e);
		}
		if (i) {
			let t = e.isPromptDeletionAllowed(i), n = Rc(this.document, "th-modern-pm-delete", t ? "删除条目" : "移出列表（内置条目不能删除）", t ? "bi-trash3" : "bi-box-arrow-right");
			n.addEventListener("click", (e) => {
				e.stopPropagation(), this.deleteEntries([r]);
			}), u.append(n);
		}
		a.append(u);
		let d = zc(this.document, t.enabled, t.enabled ? "已启用，点击关闭" : "已关闭，点击启用");
		return d.disabled = !i || !e.isPromptToggleAllowed(i), d.addEventListener("click", (e) => {
			e.stopPropagation(), e.preventDefault(), this.toggleEntry(r);
		}), a.append(d), a;
	}
	createUnusedSection(e, t) {
		let n = e.serviceSettings.prompts.filter((e) => e && !t.has(e.identifier)), r = K(this.document, "details", "th-modern-pm-unused");
		r.open = this.unusedOpen, r.hidden = !n.length, r.addEventListener("toggle", () => {
			this.unusedOpen = r.open;
		}), r.append(K(this.document, "summary", "", `未加入列表的条目（${n.length}）`));
		for (let e of n) {
			let t = K(this.document, "div", "th-modern-pm-unused-item");
			t.append(K(this.document, "span", "th-modern-pm-name", Hc(e, e.identifier)));
			let n = K(this.document, "button", "th-modern-pm-unused-add menu_button", "加入");
			n.type = "button", n.title = "加入到选中条目下方", n.addEventListener("click", () => this.attachEntry(e.identifier)), t.append(n), r.append(t);
		}
		return r;
	}
	renderBatchBar() {
		this.batchBar && this.batchCount && (this.batchBar.hidden = !this.multiSelect && this.selected.size < 2, this.batchCount.textContent = `已选 ${this.selected.size} 项`);
	}
	handleGroupRowClick(e, t) {
		if (this.multiSelect) this.toggleGroupSelection(e);
		else {
			if (!this.flushEditorApply()) return;
			this.activeGroupId = e, this.selected.clear(), this.openDetail(), this.renderList();
		}
	}
	handlePromptRowClick(e, t) {
		if (this.suppressNextClick) this.suppressNextClick = !1;
		else try {
			if (t && t.shiftKey && this.anchorId) {
				let t = this.visibleRows.flatMap((e) => e.kind === "prompt" ? [e.identifier] : []), n = t.indexOf(this.anchorId), r = t.indexOf(e);
				n !== -1 && r !== -1 && (this.selected = new Set(t.slice(Math.min(n, r), Math.max(n, r) + 1)));
			} else t && (this.multiSelect || t.ctrlKey || t.metaKey) ? (this.selected.has(e) && (this.multiSelect || this.selected.size > 1) ? this.selected.delete(e) : this.selected.add(e), this.anchorId = e, this.activeId = e, this.activeGroupId = null, this.openDetail()) : this.select(e);
			this.updateActiveRowStyles(), this.syncEditor();
		} catch (e) {
			console.error("[现代化预设] 提示词条目点选异常：", e);
		}
	}
	handleListClick = (e) => {
		let t = e.target, n = t?.closest(".th-modern-pm-row");
		if (this.suppressNextClick) this.suppressNextClick = !1;
		else if (n && !t?.closest(".th-modern-pm-handle")) try {
			let r = n.dataset.groupId;
			if (r) {
				t?.closest(".th-modern-pm-toggle") ? this.toggleGroup(r) : t?.closest(".th-modern-pm-collapse") ? this.toggleCollapsed(r) : this.handleGroupRowClick(r, e);
				return;
			}
			let i = n.dataset.id;
			if (!i) return;
			if (t?.closest(".th-modern-pm-toggle")) {
				this.toggleEntry(i);
				return;
			}
			if (t?.closest(".th-modern-pm-copy")) {
				this.copyEntries(this.selected.has(i) ? [...this.selected] : [i]);
				return;
			}
			if (t?.closest(".th-modern-pm-delete")) {
				this.deleteEntries(this.selected.has(i) ? [...this.selected] : [i]);
				return;
			}
			this.handlePromptRowClick(i, e);
		} catch (e) {
			console.error("[现代化预设] 提示词条目点击处理异常：", e);
		}
	};
	updateActiveRowStyles() {
		if (!this.list) return;
		let e = this.list.querySelectorAll(".th-modern-pm-row");
		for (let t of e) {
			let e = t.dataset.id, n = t.dataset.groupId;
			e ? (t.classList.toggle("is-active", e === this.activeId && !this.activeGroupId), t.classList.toggle("is-selected", this.selected.has(e)), t.setAttribute("aria-selected", String(this.selected.has(e)))) : n && t.classList.toggle("is-active", n === this.activeGroupId);
		}
		this.renderBatchBar();
	}
	handleListKeyDown = (e) => {
		let t = e.target;
		if (t === this.list || t.classList.contains("th-modern-pm-row")) {
			let n = [...this.list?.querySelectorAll(".th-modern-pm-row") ?? []];
			if (e.key === "ArrowUp" || e.key === "ArrowDown") {
				let r = n.indexOf(t);
				(r < 0 ? n[0] : n[r + (e.key === "ArrowUp" ? -1 : 1)])?.focus(), e.preventDefault();
				return;
			}
			if (t !== this.list && (e.key === "Enter" || e.key === " ")) {
				e.preventDefault();
				let n = t.dataset.id, r = t.dataset.groupId;
				n ? this.handlePromptRowClick(n, e) : r && this.handleGroupRowClick(r, e), r && [...this.list?.querySelectorAll(".th-modern-pm-row") ?? []].find((e) => e.dataset.groupId === r)?.focus();
				return;
			}
		}
		e.key === "Escape" && (this.multiSelect || this.selected.size > 1) && (e.preventDefault(), this.clearSelection());
	};
	clearSelection() {
		this.multiSelect = !1, this.selected = new Set(this.activeId && !this.activeGroupId ? [this.activeId] : []), this.applyMultiSelectState(), this.renderList();
	}
	setMultiSelect(e) {
		e ? (this.multiSelect = !0, this.applyMultiSelectState(), this.renderList()) : this.clearSelection();
	}
	applyMultiSelectState() {
		this.shell?.classList.toggle(Dc, this.multiSelect), this.multiButton?.setAttribute("aria-pressed", String(this.multiSelect));
	}
	selectAllVisible() {
		let e = this.visibleRows.flatMap((e) => e.kind === "prompt" ? [e.identifier] : []), t = e.length > 0 && e.every((e) => this.selected.has(e));
		this.selected = t ? /* @__PURE__ */ new Set() : new Set(e), this.multiSelect = !0, this.applyMultiSelectState(), this.renderList();
	}
	toggleGroupSelection(e) {
		let t = Xs(this.groups, e), n = t.every((e) => this.selected.has(e));
		for (let e of t) n ? this.selected.delete(e) : this.selected.add(e);
		this.renderList();
	}
	createCheck(e) {
		let t = K(this.document, "span", "th-modern-pm-check");
		return t.setAttribute("aria-hidden", "true"), e && t.append(K(this.document, "i", G("bi-check-lg"))), t;
	}
	handleLongPressStart = (e) => {
		if (e.pointerType === "mouse" || e.button !== 0) return;
		let t = e.target, n = t?.closest(".th-modern-pm-row");
		if (!n || t?.closest(".th-modern-pm-handle, .th-modern-pm-toggle, button")) return;
		this.cancelLongPress();
		let r = this.window.setTimeout(() => {
			this.longPress = void 0, this.suppressNextClick = !0, this.multiSelect = !0, n.dataset.groupId ? this.toggleGroupSelection(n.dataset.groupId) : n.dataset.id && (this.selected.add(n.dataset.id), this.anchorId = n.dataset.id), this.applyMultiSelectState(), this.renderList(), this.window.navigator.vibrate?.(15);
		}, Tc);
		this.longPress = {
			timer: r,
			x: e.clientX,
			y: e.clientY,
			pointerId: e.pointerId
		};
	};
	handleLongPressMove = (e) => {
		let t = this.longPress;
		t && t.pointerId === e.pointerId && Math.hypot(e.clientX - t.x, e.clientY - t.y) > Ec && this.cancelLongPress();
	};
	cancelLongPress = () => {
		this.longPress &&= (this.window.clearTimeout(this.longPress.timer), void 0);
	};
	handleListContextMenu = (e) => {
		(this.longPress || this.suppressNextClick) && e.preventDefault();
	};
	openDetail() {
		this.detailOpen = !0, this.updateNarrow();
	}
	select(e) {
		this.flushEditorApply() && (this.activeId = e, this.activeGroupId = null, this.anchorId = e, this.selected = /* @__PURE__ */ new Set([e]), this.openDetail());
	}
	isInternalCommitting = !1;
	commit(e = !0, t = !0) {
		let n = this.promptManager;
		if (n && !W(this)) {
			this.isInternalCommitting = !0;
			try {
				Promise.resolve(n.saveServiceSettings()).catch((e) => console.error("[现代化界面] 保存提示词设置失败", e)), t && n.render(!1), e && this.renderList(), this.localDirty = !0, this.editRevision++, this.dirty = !0, this.renderDirty();
			} finally {
				this.window.setTimeout(() => {
					this.isInternalCommitting = !1;
				}, 150);
			}
		}
	}
	replaceOrder(e) {
		let t = this.promptManager;
		if (!t) return;
		let n = this.getActiveCharacterTarget();
		n && (t.removePromptOrderForCharacter(n), t.addPromptOrderForCharacter(n, e));
	}
	addMoveButtons(e, t) {
		for (let [n, r, i] of [[
			-1,
			"上移",
			"fa-solid fa-arrow-up"
		], [
			1,
			"下移",
			"fa-solid fa-arrow-down"
		]]) {
			let a = Rc(this.document, "", r, i);
			a.dataset.moveDirection = String(n), a.disabled = !sc(this.getOrder(), new Set(t), n), a.addEventListener("click", () => {
				if (!this.flushEditorApply()) return;
				let e = sc(this.getOrder(), new Set(t), n);
				if (!e) return;
				this.replaceOrder(e), this.commit();
				let r = this.editorHeader?.querySelector(`[data-move-direction="${n}"]`);
				r && !r.disabled ? r.focus() : this.editorHeader?.querySelector("[data-move-direction]:not(:disabled)")?.focus();
			}), e.append(a);
		}
	}
	cleanupGroupData() {
		let e = this.promptManager;
		e && Ks(e.serviceSettings).length && tc(qs(e.serviceSettings), new Set(this.getOrder().map((e) => e.identifier)));
	}
	resetTokenCount(e) {
		let t = this.promptManager?.tokenHandler?.getCounts?.();
		t && (t[e] = null);
	}
	toggleEntry(e) {
		if (W(this)) return;
		let t = this.getOrder().find((t) => t.identifier === e);
		if (t) {
			let n = !t.enabled, r = this.list?.querySelector(`.th-modern-pm-row[data-id="${e}"]`);
			if (r) {
				r.classList.toggle("is-disabled", !n);
				let e = r.querySelector(".th-modern-pm-toggle");
				e && (e.setAttribute("aria-checked", String(n)), e.title = n ? "已启用，点击关闭" : "已关闭，点击启用", e.setAttribute("aria-label", e.title));
			}
			let i = this.editorHeader?.querySelector(".th-modern-pm-toggle");
			i && this.editingId === e && (i.setAttribute("aria-checked", String(n)), i.title = n ? "提示词条目状态：已启用（点击关闭）" : "提示词条目状态：已关闭（点击启用）", i.setAttribute("aria-label", i.title)), this.setEnabled([e], n);
		}
	}
	setEnabled(e, t) {
		let n = this.promptManager;
		if (!n || W(this)) return;
		let r = this.getOrder(), i = !1;
		for (let a of e) {
			let e = r.find((e) => e.identifier === a), o = this.getPrompt(a);
			if (e && o && n.isPromptToggleAllowed(o) && e.enabled !== t && (e.enabled = t, this.resetTokenCount(a), i = !0, t)) for (let e of $s(this.groups, a)) {
				let t = r.find((t) => t.identifier === e);
				t?.enabled && (t.enabled = !1, this.resetTokenCount(e));
			}
		}
		i && this.commit();
	}
	toggleGroup(e) {
		let t = this.getGroup(e);
		if (!t) return;
		let n = this.getOrder();
		if (t.single_select) {
			let e = t.identifiers.filter((e) => n.find((t) => t.identifier === e)?.enabled);
			if (e.length) this.setEnabled(e, !1);
			else {
				let e = n.find((e) => t.identifiers.includes(e.identifier));
				e && this.setEnabled([e.identifier], !0);
			}
			return;
		}
		let r = Xs(this.groups, e), i = r.every((e) => n.find((t) => t.identifier === e)?.enabled);
		this.setEnabled(r, !i);
	}
	createIdentifier() {
		let e = this.window.crypto;
		return this.promptManager?.getUuidv4?.() ?? e?.randomUUID?.() ?? `th-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
	}
	insertNear(e, t) {
		let n = this.promptManager;
		if (!n) return;
		this.replaceOrder(cc(this.getOrder(), e, t));
		let r = t ? Zs(this.groups, t) : null;
		r && nc(qs(n.serviceSettings), e.map((e) => e.identifier), r.id);
	}
	getInsertAnchor() {
		if (this.activeGroupId) {
			let e = Xs(this.groups, this.activeGroupId);
			return [...this.getOrder()].reverse().find((t) => e.includes(t.identifier))?.identifier ?? null;
		}
		return this.activeId;
	}
	addPromptEntry() {
		let e = this.promptManager;
		if (!e || W(this) || !this.flushEditorApply()) return;
		let t = this.createIdentifier();
		e.addPrompt({
			name: "新条目",
			role: "system",
			content: "",
			system_prompt: !1,
			marker: !1,
			injection_position: 0,
			injection_depth: 4,
			injection_order: 100,
			injection_trigger: [],
			forbid_overrides: !1
		}, t), this.insertNear([{
			identifier: t,
			enabled: !1
		}], this.getInsertAnchor()), this.select(t), this.commit(), this.focusEditorName();
	}
	attachEntry(e) {
		W(this) || this.getOrder().some((t) => t.identifier === e) || (this.insertNear([{
			identifier: e,
			enabled: !1
		}], this.getInsertAnchor()), this.select(e), this.commit());
	}
	copyEntries(e) {
		let t = this.promptManager;
		if (!t || W(this) || !this.flushEditorApply()) return;
		let n = this.getOrder().filter((t) => e.includes(t.identifier)), r = null;
		for (let e of n) {
			let n = this.getPrompt(e.identifier);
			if (!n || n.marker) continue;
			let i = this.createIdentifier(), a = JSON.parse(JSON.stringify(n));
			t.serviceSettings.prompts.push({
				...a,
				identifier: i,
				name: `${Hc(n, e.identifier)} 副本`,
				system_prompt: !1,
				marker: !1
			}), this.insertNear([{
				identifier: i,
				enabled: e.enabled
			}], e.identifier), r = i;
		}
		r && (this.select(r), this.commit(), this.window.toastr?.success?.(`已创建 ${n.length} 个条目副本`));
	}
	getSillyTavernPopupContext() {
		let e = this.window, t = e.SillyTavern?.getContext?.() ?? {};
		return {
			callGenericPopup: t.callGenericPopup ?? e.callGenericPopup ?? e.Popup?.callGenericPopup ?? e.SillyTavern?.callGenericPopup,
			POPUP_TYPE: t.POPUP_TYPE ?? e.POPUP_TYPE ?? e.SillyTavern?.POPUP_TYPE ?? {
				TEXT: 0,
				CONFIRM: 1,
				INPUT: 2,
				FORM: 3
			},
			POPUP_RESULT: t.POPUP_RESULT ?? e.POPUP_RESULT ?? e.SillyTavern?.POPUP_RESULT ?? {
				AFFIRMATIVE: 1,
				NEGATIVE: 0,
				CANCELLED: -1
			}
		};
	}
	async confirm(e) {
		let { callGenericPopup: t, POPUP_TYPE: n, POPUP_RESULT: r } = this.getSillyTavernPopupContext();
		try {
			if (typeof t == "function" && n?.CONFIRM !== void 0) {
				let i = await t(e, n.CONFIRM);
				return i === !0 || i === 1 || i === r?.AFFIRMATIVE;
			}
			return this.window.confirm(e);
		} catch (t) {
			console.warn("[现代化预设] 确认弹窗异常：", t);
			try {
				return this.window.confirm(e);
			} catch {
				return !1;
			}
		}
	}
	captureOperationContext() {
		let e = this.promptManager, t = e?.serviceSettings, n = this.getActiveCharacterTarget()?.id, r = this.takeSnapshot(), i = this.editRevision, a = this.document.querySelector("#settings_preset_openai")?.value;
		return () => {
			if (this.destroyed || !this.store.is_active || !this.store.settings.modernPresetEditor) return !1;
			let o = !this.isSwitchingPreset && this.isChatCompletionApi() && this.promptManager === e && e?.serviceSettings === t && this.getActiveCharacterTarget()?.id === n && this.editRevision === i && !!r && this.document.querySelector("#settings_preset_openai")?.value === a && this.takeSnapshot() === r;
			return o || this.window.toastr?.warning?.("预设内容或编辑对象已变更，请重新操作。"), o;
		};
	}
	async deleteEntries(e) {
		let t = this.promptManager;
		if (!t || !e.length || W(this) || !this.flushEditorApply()) return;
		let n = e.map((e) => this.getPrompt(e)), r = e.filter((e, r) => {
			let i = n[r];
			return !i || t.isPromptDeletionAllowed(i);
		}), i = e.filter((e) => !r.includes(e)), a = e.slice(0, 3).map((e, t) => Hc(n[t], e)), o = e.length === 1 ? `「${a[0]}」` : `${a.join("、")}${e.length > 3 ? " 等" : ""} ${e.length} 个条目`, s = i.length ? `\n其中 ${i.length} 个是酒馆内置条目，只会移出列表，可在列表底部重新加入。` : "", c = this.captureOperationContext();
		if (!await this.confirm(`确定要删除${o}吗？${s}`) || !c()) return;
		let l = new Set(r), u = new Set(i), d = this.getOrder(), f = this.rows.flatMap((e) => e.kind === "prompt" ? [e.identifier] : []);
		for (let e of t.serviceSettings.prompt_order ?? []) {
			let t = e.order === d;
			for (let n = e.order.length - 1; n >= 0; --n) {
				let r = e.order[n].identifier;
				(l.has(r) || t && u.has(r)) && e.order.splice(n, 1);
			}
		}
		for (let e = t.serviceSettings.prompts.length - 1; e >= 0; --e) l.has(t.serviceSettings.prompts[e]?.identifier) && t.serviceSettings.prompts.splice(e, 1);
		if (this.cleanupGroupData(), this.activeId && (l.has(this.activeId) || u.has(this.activeId))) {
			let e = new Set(this.getOrder().map((e) => e.identifier)), t = f.indexOf(this.activeId);
			this.activeId = f.slice(t + 1).find((t) => e.has(t)) ?? f.slice(0, t).reverse().find((t) => e.has(t)) ?? null;
		}
		this.selected = new Set(this.activeId ? [this.activeId] : []), this.anchorId = this.activeId, this.commit(), this.window.toastr?.success?.("已删除条目");
	}
	async askGroupName(e = "") {
		let { callGenericPopup: t, POPUP_TYPE: n } = this.getSillyTavernPopupContext();
		try {
			if (typeof t == "function" && n?.INPUT !== void 0) {
				let r = await t("新建分组", n.INPUT, e, {
					okButton: "创建",
					cancelButton: "取消"
				});
				return typeof r == "string" && r.trim() ? r.trim() : null;
			}
			let r = this.window.prompt("请输入分组名称：", e);
			return r && r.trim() ? r.trim() : null;
		} catch (e) {
			return console.warn("[现代化预设] 打开分组输入框失败：", e), null;
		}
	}
	async createGroupFromSelection(e = [...this.selected]) {
		let t = this.promptManager;
		if (!t || !e.length || W(this) || !this.flushEditorApply()) return;
		let n = this.captureOperationContext(), r = await this.askGroupName();
		if (!r || !n()) return;
		let i = this.getOrder(), a = new Set(e), o = i.findIndex((e) => a.has(e.identifier));
		if (o === -1) return;
		let s = i.filter((e) => a.has(e.identifier)), c = i.filter((e) => !a.has(e.identifier)), l = i.slice(0, o).filter((e) => !a.has(e.identifier)).length;
		this.replaceOrder([
			...c.slice(0, l),
			...s,
			...c.slice(l)
		]);
		let u = qs(t.serviceSettings), d = new Set(s.map((e) => Zs(u, e.identifier)?.id ?? null)), f = d.size === 1 ? [...d][0] : null, p = rc(u, {
			id: `grp_${this.createIdentifier()}`,
			name: r,
			identifiers: s.map((e) => e.identifier),
			parentId: f
		});
		this.cleanupGroupData(), this.activeGroupId = p.id, this.selected.clear(), this.commit(), this.window.toastr?.success?.(`已创建分组「${r}」`);
	}
	updateGroup(e, t) {
		let n = this.getGroup(e);
		n && (W(this) || (t(n), this.commit()));
	}
	async dissolveGroup(e) {
		let t = this.promptManager, n = this.getGroup(e);
		if (!t || !n || W(this)) return;
		let r = this.captureOperationContext();
		await this.confirm(`解散分组「${n.name}」？组内条目会保留，只是不再归组。`) && r() && (ic(qs(t.serviceSettings), e), this.cleanupGroupData(), this.activeGroupId = null, this.activeId = n.identifiers[0] ?? this.activeId, this.commit());
	}
	handleListPointerDown = (e) => {
		if (e.button !== 0 || this.dataDetached) return;
		let t = e.target?.closest(".th-modern-pm-handle"), n = t?.closest(".th-modern-pm-row");
		if (!t || !n || !this.list) return;
		e.preventDefault();
		let r = n.dataset.groupId ?? null, i = n.dataset.id, a, o = /* @__PURE__ */ new Set();
		if (r) a = new Set(Xs(this.groups, r)), o = /* @__PURE__ */ new Set([r, ...Ys(this.groups, r)]);
		else if (i) a = this.selected.has(i) ? new Set(this.selected) : /* @__PURE__ */ new Set([i]);
		else return;
		if (!a.size) return;
		let s = e.clientY, c = !1, l = null, u = e.clientY, d = K(this.document, "div", "th-modern-pm-drag-ghost", r ? `移动分组（${a.size} 项）` : `移动 ${a.size} 项`), f = (e) => e.dataset.groupId ? o.has(e.dataset.groupId) : a.has(e.dataset.id ?? ""), p = () => {
			if (this.autoScrollFrame = 0, !c || !this.list) return;
			let e = this.list.getBoundingClientRect(), t = 0;
			u < e.top + Cc && (t = -Math.ceil((e.top + Cc - u) / 3)), u > e.bottom - Cc && (t = Math.ceil((u - e.bottom + Cc) / 3)), t && (this.list.scrollTop += t, l = this.updateDropTarget(u, f, a, o), this.autoScrollFrame = this.window.requestAnimationFrame(p));
		};
		this.stopDrag?.(), this.stopDrag = Bs({
			target: t,
			event: e,
			cursor: "grabbing",
			onMove: (e) => {
				if (u = e.clientY, !c) {
					if (Math.abs(e.clientY - s) < Sc || !this.flushEditorApply()) return;
					c = !0, this.document.body.append(d), this.list?.querySelectorAll(".th-modern-pm-row").forEach((e) => {
						e.classList.toggle("is-dragging", f(e));
					});
				}
				d.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 10}px)`, l = this.updateDropTarget(e.clientY, f, a, o), this.autoScrollFrame ||= this.window.requestAnimationFrame(p);
			},
			onStop: () => {
				this.stopDrag = void 0, this.autoScrollFrame &&= (this.window.cancelAnimationFrame(this.autoScrollFrame), 0), d.remove(), this.dropLine?.classList.remove("is-visible"), this.list?.querySelectorAll(".is-dragging").forEach((e) => e.classList.remove("is-dragging")), c && l && this.applyDrop(l, a, r);
			}
		});
	};
	applyDrop(e, t, n) {
		let r = this.promptManager;
		if (!r || W(this)) return;
		let i = this.getOrder(), a = oc(i, t, e.anchorId, e.placement), o = !1;
		if (n) {
			if ((this.getGroup(n)?.parentId ?? null) !== e.groupId) {
				if (!ac(qs(r.serviceSettings), n, e.groupId)) return;
				o = !0;
			}
		} else if ([...t].some((t) => (Zs(this.groups, t)?.id ?? null) !== e.groupId) && (e.groupId || this.groups.length)) {
			let n = (a ?? i).filter((e) => t.has(e.identifier)).map((e) => e.identifier);
			nc(qs(r.serviceSettings), n, e.groupId), o = !0;
		}
		(a || o) && (a && this.replaceOrder(a), this.cleanupGroupData(), this.commit());
	}
	updateDropTarget(e, t, n, r) {
		let i = this.list, a = this.dropLine;
		if (!i || !a) return null;
		let o = [...i.querySelectorAll(".th-modern-pm-row")].filter((e) => !t(e));
		if (!o.length) return null;
		let s = o[o.length - 1], c = "after";
		for (let t of o) {
			let n = t.getBoundingClientRect();
			if (e < n.top + n.height / 2) {
				s = t, c = "before";
				break;
			}
		}
		let l = this.getOrder(), u = (e, t = !1) => (t ? [...l].reverse() : l).find((t) => e.includes(t.identifier) && !n.has(t.identifier))?.identifier ?? null, d = null, f = s.dataset.groupId;
		if (f) {
			let e = this.getGroup(f);
			if (!e) return null;
			let t = Xs(this.groups, f), n = e.parentId ?? null;
			if (c === "before") {
				let e = u(t);
				d = e ? {
					anchorId: e,
					placement: "before",
					groupId: n
				} : null;
			} else if (this.isCollapsed(e)) {
				let e = u(t, !0);
				d = e ? {
					anchorId: e,
					placement: "after",
					groupId: n
				} : null;
			} else {
				let e = u(t);
				d = e ? {
					anchorId: e,
					placement: "before",
					groupId: f
				} : null;
			}
			d?.groupId && r.has(d.groupId) && (d = null);
		} else {
			let e = s.dataset.id ?? "";
			d = {
				anchorId: e,
				placement: c,
				groupId: Zs(this.groups, e)?.id ?? null
			};
		}
		return d ? (a.style.top = `${c === "before" ? s.offsetTop - 1 : s.offsetTop + s.offsetHeight - 1}px`, a.classList.add("is-visible"), d) : (a.classList.remove("is-visible"), null);
	}
	getEditArea() {
		let e = this.promptManager?.configuration.prefix ?? "completion_";
		return this.document.getElementById(`${e}prompt_manager_popup_edit`);
	}
	syncEditor() {
		if (!this.editorBody) return;
		if (this.activeGroupId) {
			if (!this.flushEditorApply()) return;
			this.editingId = null, this.editingPrompt = null, this.renderGroupEditor(this.activeGroupId);
			return;
		}
		let e = this.activeId;
		if (!e) {
			if (!this.flushEditorApply()) return;
			this.editingId = null, this.editingPrompt = null, this.detailOpen && (this.detailOpen = !1, this.updateNarrow()), this.editorBody.hidden = !0, this.setPlaceholder("选择提示词条目以查看内容"), this.renderPromptEditorHeader();
			return;
		}
		let t = this.getPrompt(e), n = this.getEditArea(), r = n ? n.parentElement !== this.editorBody : !1, i = n ? n.style.display === "none" || r : !1;
		try {
			if (e !== this.editingId || t !== this.editingPrompt || t && this.isEditable(t) && i) {
				if (!this.flushEditorApply()) return;
				this.editingId = e, this.editingPrompt = t, this.loadPromptEditor();
			} else t && (this.editorView === "preview" || !this.isEditable(t)) && this.renderPreview();
			this.renderPromptEditorHeader();
		} catch (e) {
			console.error("[现代化预设] 同步编辑器区域异常：", e);
		}
	}
	getInspectArea() {
		let e = this.promptManager?.configuration.prefix ?? "completion_";
		return this.document.getElementById(`${e}prompt_manager_popup_inspect`);
	}
	showEditArea(e, t = "") {
		let n = this.getEditArea(), r = this.getInspectArea();
		n && n.style.setProperty("display", e ? "flex" : "none", "important"), r && this.inspectMove && (r.style.display = "none"), this.previewSource = void 0, this.editorBody && (this.editorBody.hidden = !e), this.setPlaceholder(e ? "" : t);
	}
	setPlaceholder(e) {
		this.editorPlaceholder && (this.editorPlaceholder.hidden = !e, this.editorPlaceholder.textContent = e);
	}
	isEditable(e) {
		return !!e && !!this.promptManager?.isPromptEditAllowed(e);
	}
	renderPreview(e = !1) {
		let t = this.promptManager, n = this.editingId, r = this.getInspectArea();
		if (!t || !n || !this.editorBody) return;
		r && (this.inspectMove ? r.parentElement !== this.editorBody && this.editorBody.append(r) : this.inspectMove = Bc(r, this.editorBody));
		let i = this.getEditArea();
		i && (i.style.display = "none");
		let a = t.messages?.hasItemWithIdentifier(n) ? t.messages.getItemByIdentifier(n) : null;
		(e || a !== this.previewSource) && (this.previewSource = a, !r || !a || !t.loadMessagesIntoInspectForm ? (r && (r.style.display = "none"), this.editorBody.hidden = !0, this.setPlaceholder("还没有可查看的内容。打开一个聊天后，酒馆在计算 Token 时会生成每个条目实际发送的消息；也可以点上方的刷新按钮重新计算。")) : (t.clearInspectForm?.(), t.loadMessagesIntoInspectForm(a), r.style.display = "", this.editorBody.hidden = !1, this.setPlaceholder("")));
	}
	setEditorView(e) {
		this.editorView !== e && this.flushEditorApply() && (this.editorView = e, this.loadPromptEditor(), this.renderPromptEditorHeader());
	}
	loadPromptEditor() {
		let e = this.promptManager, t = this.getEditArea();
		if (!e || !this.editorBody) return;
		t && (this.editAreaMove ? t.parentElement !== this.editorBody && this.editorBody.append(t) : this.editAreaMove = Bc(t, this.editorBody));
		let n = this.editingPrompt;
		if (n && (this.editorView === "preview" || !this.isEditable(n))) this.renderPreview(!0);
		else if (t && n && e.isPromptEditAllowed(n)) {
			this.suppressEditorEvents = !0;
			try {
				e.loadPromptIntoEditForm(n);
			} catch (e) {
				console.warn("[现代化预设] 宿主加载条目表单失败，正在使用手动兜底填充：", e);
			} finally {
				this.suppressEditorEvents = !1;
			}
			this.ensureEditFormValues(n), t && (t.inert = this.dataDetached);
			let r = e.configuration.prefix ?? "completion_", i = this.document.getElementById(`${r}prompt_manager_forbid_overrides_block`), a = this.document.getElementById(`${r}prompt_manager_popup_entry_form_forbid_overrides`);
			i && (i.style.setProperty("display", "inline-flex", "important"), i.style.setProperty("width", "auto", "important"), i.style.setProperty("flex", "0 0 auto", "important")), a && (a.style.setProperty("width", "1rem", "important"), a.style.setProperty("height", "1rem", "important"), a.style.setProperty("min-width", "1rem", "important"), a.style.setProperty("max-width", "1rem", "important"), a.style.setProperty("flex", "0 0 1rem", "important"), a.style.setProperty("transform", "none", "important")), this.showEditArea(!0);
		} else this.showEditArea(!1, "这个条目在预设里找不到定义，可以删除后重新添加。");
	}
	ensureEditFormValues(e) {
		let t = this.promptManager?.configuration.prefix ?? "completion_", n = this.document.getElementById(`${t}prompt_manager_popup_entry_form_name`), r = this.document.getElementById(`${t}prompt_manager_popup_entry_form_role`), i = this.document.getElementById(`${t}prompt_manager_popup_entry_form_prompt`), a = this.document.getElementById(`${t}prompt_manager_popup_entry_form_injection_position`), o = this.document.getElementById(`${t}prompt_manager_popup_entry_form_injection_depth`), s = this.document.getElementById(`${t}prompt_manager_popup_entry_form_injection_order`), c = this.document.getElementById(`${t}prompt_manager_popup_entry_form_forbid_overrides`), l = this.document.getElementById(`${t}prompt_manager_popup_entry_form_save`);
		n && n.value !== (e.name ?? "") && (n.value = e.name ?? ""), r && r.value !== (e.role || "system") && (r.value = e.role || "system"), i && (i.value !== (e.content ?? "") && (i.value = e.content ?? ""), i.disabled = e.marker ?? !1), a && typeof e.injection_position == "number" && (a.value = String(e.injection_position)), o && typeof e.injection_depth == "number" && (o.value = String(e.injection_depth)), s && typeof e.injection_order == "number" && (s.value = String(e.injection_order)), c && (c.checked = !!e.forbid_overrides), this.syncInjectionTriggerField(Mc(e.injection_trigger)), l && (l.dataset.pmPrompt = e.identifier);
	}
	getInjectionTriggerField() {
		let e = this.promptManager?.configuration.prefix ?? "completion_";
		return this.document.getElementById(`${e}prompt_manager_popup_entry_form_injection_trigger`);
	}
	getInjectionTriggerOptions() {
		let e = this.getInjectionTriggerField();
		return (e?.options.length ? Array.from(e.options).map((e) => e.value) : Ac).filter((e) => e.length > 0).map((e) => ({
			value: e,
			label: jc[e] ?? e
		}));
	}
	syncInjectionTriggerField(e) {
		let t = this.getInjectionTriggerField();
		if (!t) return;
		let n = new Set(e);
		for (let e of Array.from(t.options)) e.selected = n.has(e.value);
		try {
			let n = this.window.jQuery ?? this.window.$;
			typeof n == "function" && n(t).val([...e]).trigger("change.select2");
		} catch {}
	}
	togglePromptTrigger(e, t) {
		if (!this.promptManager || W(this) || !this.isEditable(e) || !this.flushEditorApply()) return;
		let n = this.getInjectionTriggerOptions().map((e) => e.value), r = new Set(Mc(e.injection_trigger));
		r.has(t) ? r.delete(t) : r.add(t);
		let i = n.filter((e) => r.has(e));
		e.injection_trigger = i, this.syncInjectionTriggerField(i), this.resetTokenCount(e.identifier), this.commit(), this.renderPromptEditorHeader();
	}
	buildTriggerCapsules(e) {
		let t = this.getInjectionTriggerOptions();
		if (!t.length) return null;
		let n = new Set(Mc(e.injection_trigger)), r = K(this.document, "div", "th-modern-pm-triggers");
		r.append(K(this.document, "span", "th-modern-pm-triggers-label", "触发时机"));
		let i = K(this.document, "div", "th-modern-pm-trigger-chips");
		i.setAttribute("role", "group"), i.setAttribute("aria-label", "触发时机（可多选）");
		for (let r of t) {
			let t = K(this.document, "button", "th-modern-pm-trigger-chip", r.label);
			t.type = "button", t.dataset.value = r.value, t.title = `仅在「${r.label}」时注入；可多选，留空表示始终注入`, t.setAttribute("aria-pressed", String(n.has(r.value))), t.disabled = this.dataDetached, t.addEventListener("click", () => this.togglePromptTrigger(e, r.value)), i.append(t);
		}
		return r.append(i), r;
	}
	getPromptSourceText(e) {
		let t = this.promptManager;
		if (!t) return "";
		let n = t.configuration?.prefix ?? "completion_", r = Nc(t.promptSources, e.identifier);
		if (r) return r;
		try {
			this.suppressEditorEvents = !0, t.loadPromptIntoEditForm(e);
			let r = this.document.getElementById(`${n}prompt_manager_popup_entry_source`), i = this.document.getElementById(`${n}prompt_manager_popup_entry_source_block`);
			return (r?.textContent ?? i?.textContent ?? "").trim();
		} catch (e) {
			return console.warn("[现代化预设] 读取条目来源失败：", e), "";
		} finally {
			this.suppressEditorEvents = !1;
		}
	}
	renderPromptEditorHeader() {
		let e = this.editorHeader, t = this.editorExtra, n = this.promptManager;
		if (!e || !t || !n) return;
		let r = this.editingId;
		if (!r) {
			this.editorHeaderSignature && (this.editorHeaderSignature = "", e.replaceChildren(), t.replaceChildren());
			return;
		}
		let i = this.getPrompt(r), a = this.getOrder(), o = a.find((e) => e.identifier === r), s = this.isEditable(i), c = !!i && (this.editorView === "preview" || !s), l = !!i && !!o && n.isPromptToggleAllowed(i), u = !!i && !!o && n.isPromptDeletionAllowed(i), d = this.multiSelect && this.selected.has(r) ? [...this.selected] : [r], f = Zs(this.groups, r), p = Hc(i, r), m = Mc(i?.injection_trigger), h = i && c ? this.getCachedPromptSource(i, r) : "", g = JSON.stringify([
			"prompt",
			r,
			p,
			!!i,
			!!i?.marker,
			s,
			c,
			o?.enabled,
			l,
			u,
			d,
			a.map((e) => e.identifier),
			f?.id,
			f?.single_select,
			this.groups.map((e) => [e.id, e.name]),
			m,
			h
		]);
		if (g === this.editorHeaderSignature) return;
		this.editorHeaderSignature = g, e.replaceChildren(), t.replaceChildren();
		let v = K(this.document, "div", "th-modern-pm-editor-actions");
		if (i) {
			let e = K(this.document, "div", "th-modern-pm-view-switch");
			e.setAttribute("role", "group"), e.title = "切换编辑/查看视图";
			for (let [t, n] of [["edit", "编辑"], ["preview", "查看"]]) {
				let r = K(this.document, "button", "th-modern-pm-view-button", n);
				r.type = "button", r.setAttribute("aria-pressed", String(c === (t === "preview"))), r.disabled = t === "edit" && !s, r.title = t === "edit" ? s ? "编辑模式：修改此条目的内容与参数" : "占位条目的内容由酒馆在生成时填入，不能直接编辑" : "查看模式：查看最近一次实际发送的内容", r.setAttribute("aria-label", r.title), r.addEventListener("click", () => this.setEditorView(t)), e.append(r);
			}
			if (v.append(e), c) {
				let e = Rc(this.document, "", "重新计算实际内容", "bi-arrow-clockwise");
				e.addEventListener("click", () => {
					this.previewSource = void 0, this.promptManager?.render();
				}), v.append(e);
			}
		}
		if (o && i) {
			let e = zc(this.document, o.enabled, o.enabled ? "条目状态：已启用（点击关闭）" : "条目状态：已关闭（点击启用）");
			e.disabled = !l, e.addEventListener("click", (e) => {
				e.stopPropagation(), this.toggleEntry(r);
			}), v.append(e);
		}
		let y = K(this.document, "div", "th-modern-pm-editor-secondary");
		if (o) {
			this.addMoveButtons(y, d);
			let e = Rc(this.document, "", "将此条目放入新分组", "bi-folder-plus");
			e.addEventListener("click", () => void this.createGroupFromSelection([r])), y.append(e);
		}
		if (i && !i.marker) {
			let e = Rc(this.document, "", "复制此条目生成副本", "bi-files");
			e.addEventListener("click", () => this.copyEntries([r])), y.append(e);
		}
		if (i && o) {
			let e = Rc(this.document, "is-danger", u ? "删除此条目" : "移出列表（内置条目不能删除）", u ? "bi-trash3" : "bi-box-arrow-right");
			e.addEventListener("click", () => void this.deleteEntries([r])), y.append(e);
		}
		if (y.childElementCount) {
			let e = K(this.document, "details", "th-modern-pm-editor-more"), t = K(this.document, "summary", "th-modern-pm-icon-button th-modern-pm-editor-more-toggle");
			t.title = "更多条目操作", t.setAttribute("aria-label", "更多条目操作"), t.append(K(this.document, "i", G("bi-three-dots"))), e.append(t, y), e.open = !this.shell?.classList.contains(fc), v.append(e);
		}
		e.append(this.createBackButton(), K(this.document, "div", "th-modern-pm-editor-title", p), v);
		let b = K(this.document, "label", "th-modern-pm-field");
		b.append(K(this.document, "span", "", "所属分组"));
		let x = K(this.document, "select", "text_pole"), S = K(this.document, "option", "", "无分组");
		S.value = "", x.append(S);
		for (let e of this.groups) {
			let t = K(this.document, "option", "", e.name || "未命名分组");
			t.value = e.id, x.append(t);
		}
		if (x.value = f?.id ?? "", x.addEventListener("change", () => {
			let e = this.promptManager;
			if (!e || W(this) || !this.flushEditorApply()) return;
			nc(qs(e.serviceSettings), [r], x.value || null);
			let t = this.getOrder();
			t.find((e) => e.identifier === r)?.enabled && this.replaceOrder(ec(t, Ks(e.serviceSettings), r)), this.cleanupGroupData(), this.commit();
		}), b.append(x), t.append(b), f) {
			let e = K(this.document, "div", "th-modern-pm-editor-path");
			e.append(K(this.document, "i", G("bi-folder2-open"))), e.append(K(this.document, "span", "", f.name || "未命名分组")), f.single_select && e.append(K(this.document, "span", "th-modern-pm-badge is-mode", "单选")), t.append(e);
		}
		if (i && s && !c) {
			let e = this.buildTriggerCapsules(i);
			e && t.append(e);
		}
		if (h) {
			let e = K(this.document, "div", "th-modern-pm-editor-path is-source");
			e.title = "这个条目由哪个扩展或来源注入", e.append(K(this.document, "i", G("bi-box-arrow-in-down"))), e.append(K(this.document, "span", "", `来源：${h}`)), t.append(e);
		}
	}
	getCachedPromptSource(e, t) {
		let n = `${t}\u0000${e.name ?? ""}\u0000${e.content?.length ?? 0}`;
		if (n === this.sourceCacheKey) return this.sourceCacheText;
		let r = this.getPromptSourceText(e);
		return this.sourceCacheKey = n, this.sourceCacheText = r, r;
	}
	createBackButton() {
		let e = Rc(this.document, "th-modern-pm-back", "返回列表", "bi-arrow-left");
		return e.addEventListener("click", () => {
			this.detailOpen = !1, this.updateNarrow();
		}), e;
	}
	renderGroupEditor(e) {
		let t = this.editorHeader, n = this.editorExtra, r = this.getGroup(e);
		if (!t || !n || !r) return;
		let i = Xs(this.groups, e), a = i.filter((e) => this.orderMap.get(e)?.enabled).length, o = /* @__PURE__ */ new Set([e, ...Ys(this.groups, e)]), s = this.groups.filter((e) => !o.has(e.id)), c = JSON.stringify([
			"group",
			e,
			r.name,
			r.single_select,
			r.parentId,
			i,
			a,
			this.getOrder().map((e) => e.identifier),
			s.map((e) => [e.id, e.name])
		]);
		if (c === this.editorHeaderSignature) return;
		this.editorHeaderSignature = c, this.showEditArea(!1), t.replaceChildren(), n.replaceChildren();
		let l = K(this.document, "div", "th-modern-pm-editor-actions");
		this.addMoveButtons(l, i);
		let u = Rc(this.document, "is-danger", "解散分组", "bi-folder-x");
		u.addEventListener("click", () => void this.dissolveGroup(e)), l.append(u), t.append(this.createBackButton(), K(this.document, "div", "th-modern-pm-editor-title", r.name || "未命名分组"), l);
		let d = K(this.document, "div", "th-modern-pm-group-form"), f = K(this.document, "label", "th-modern-pm-field");
		f.append(K(this.document, "span", "", "分组名称"));
		let p = K(this.document, "input", "text_pole");
		p.value = r.name, p.addEventListener("change", () => {
			let t = p.value.trim();
			t && t !== r.name && this.updateGroup(e, (e) => e.name = t);
		}), f.append(p);
		let m = K(this.document, "label", "th-modern-pm-field");
		m.append(K(this.document, "span", "", "选择方式"));
		let h = K(this.document, "select", "text_pole");
		for (let [e, t] of [["multi", "可多选"], ["single", "单选：开启一项时关闭同组其它项"]]) {
			let n = K(this.document, "option", "", t);
			n.value = e, h.append(n);
		}
		h.value = r.single_select ? "single" : "multi", h.addEventListener("change", () => {
			this.updateGroup(e, (e) => {
				h.value === "single" ? e.single_select = !0 : delete e.single_select;
			});
		}), m.append(h);
		let g = K(this.document, "label", "th-modern-pm-field");
		g.append(K(this.document, "span", "", "上级分组"));
		let v = K(this.document, "select", "text_pole"), y = K(this.document, "option", "", "无上级分组");
		y.value = "", v.append(y);
		for (let e of s) {
			let t = K(this.document, "option", "", e.name || "未命名分组");
			t.value = e.id, v.append(t);
		}
		v.value = r.parentId ?? "", v.addEventListener("change", () => {
			let t = this.promptManager;
			t && !W(this) && this.flushEditorApply() && ac(qs(t.serviceSettings), e, v.value || null) && (this.cleanupGroupData(), this.commit());
		}), g.append(v);
		let b = K(this.document, "p", "th-modern-pm-group-summary", `共 ${i.length} 个条目，已开启 ${a} 个。拖动组标题可以整组移动；把条目拖进或拖出分组即可调整成员。`), x = K(this.document, "small", "th-modern-pm-meta-hint", "分组保存在预设的 Luker 分组数据里，Luker 原生界面也能识别；单选设置只在现代化界面中生效。");
		d.append(f, m, g, b, x), n.append(d);
	}
	handleEditorInput = () => {
		!this.suppressEditorEvents && this.editingId && (this.localDirty = !0, this.editorApplyPending = !0, this.editRevision++, this.dirty = !0, this.renderDirty(), this.window.clearTimeout(this.applyTimer), this.applyTimer = this.window.setTimeout(() => this.applyEditor(), vc));
	};
	handleEditorKeyDown = (e) => {
		let t = this.editingId, n = this.editRevision;
		Vs(e, (e) => this.window.requestAnimationFrame(e), () => {
			t && t === this.editingId && n === this.editRevision && this.handleEditorInput();
		});
	};
	handleEditorClick = (e) => {
		let t = this.promptManager?.configuration.prefix ?? "completion_";
		e.target?.closest(`#${t}prompt_manager_popup_entry_form_reset`) && this.window.setTimeout(() => {
			this.editingId = null, this.editingPrompt = null, this.syncEditor(), this.scheduleDirtyCheck();
		}, 50);
	};
	flushEditorApplyOnFocusOut = () => {
		this.flushEditorApply();
	};
	flushEditorApply() {
		return !this.editorApplyPending || this.applyEditor() ? !0 : (this.window.toastr?.error?.("条目内容未能写回，请保留当前内容并重试。"), !1);
	}
	applyEditor() {
		this.window.clearTimeout(this.applyTimer), this.applyTimer = 0;
		let e = this.promptManager, t = this.editingId, n = t ? this.getPrompt(t) : null;
		if (!e || !t || !n) return !1;
		if (this.dataDetached) return this.editorApplyPending = !1, !0;
		let r = JSON.stringify([
			n.name,
			n.role,
			n.marker,
			n.system_prompt,
			n.injection_position,
			n.injection_depth
		]);
		try {
			if (e.isPromptEditAllowed(n)) e.updatePromptWithPromptEditForm(n);
			else {
				let t = e.configuration?.prefix ?? "completion_", r = this.document.getElementById(`${t}prompt_manager_popup_entry_form_prompt`);
				r && !r.disabled && n.content !== r.value && (n.content = r.value);
			}
		} catch (e) {
			return console.error("[现代化预设] 保存表单到条目异常：", e), !1;
		}
		_c.includes(t) && e.updateQuickEdit?.(t, n), this.resetTokenCount(t);
		let i = r !== JSON.stringify([
			n.name,
			n.role,
			n.marker,
			n.system_prompt,
			n.injection_position,
			n.injection_depth
		]);
		return this.commit(i, i), this.editorApplyPending = !1, !0;
	}
	focusEditorName() {
		let e = this.promptManager?.configuration.prefix ?? "completion_", t = this.document.getElementById(`${e}prompt_manager_popup_entry_form_name`);
		t?.focus(), t?.select();
	}
};
function Jc(e, t = {}) {
	let n = new qc(e, t), r = qn(() => [e.is_active, e.settings.modernPresetEditor], () => n.scheduleSync(), { immediate: !0 });
	return {
		scheduleSync() {
			n.scheduleSync();
		},
		destroy() {
			r(), n.destroy();
		}
	};
}
// src/extension-settings-module.ts
var Yc = "th-modern-extension-settings", Xc = "th-modern-extension-panel", Zc = "th-modern-extension-layout", Qc = "th-modern-extension-nav", $c = "th-modern-extension-nav-list", el = "th-modern-extension-nav-count", tl = "th-modern-extension-nav-item", nl = "is-active", rl = "th-modern-extension-column", il = "is-active", al = "th-modern-extension-host-hidden", ol = "th-modern-extension-host-active", sl = "th-modern-extension-drawer", cl = "th-modern-extension-drawer-active", ll = /* @__PURE__ */ new Set([
	al,
	ol,
	sl,
	cl
]), ul = [
	"inline-drawer",
	"inline-drawer-toggle",
	"inline-drawer-content",
	"standoutHeader"
], dl = "th-modern-extension-mobile-accordion", fl = 440, pl = "TavernHelper.modernLayout.selectedExtensionSettings";
function ml(e) {
	return (e ?? "").replace(/\s+/g, " ").trim();
}
function hl(e) {
	return e.matches(".inline-drawer") ? [e] : Array.from(e.querySelectorAll(".inline-drawer")).filter((t) => {
		let n = t.parentElement?.closest(".inline-drawer");
		return !n || !e.contains(n);
	});
}
function gl(e, t) {
	let n = t;
	for (; n.parentElement && n.parentElement !== e;) n = n.parentElement;
	return n;
}
function _l(e, t) {
	let n = t?.querySelector(":scope > .inline-drawer-toggle.inline-drawer-header, :scope > .inline-drawer-toggle"), r = n?.querySelector("b, strong, h3, h4") ?? n ?? e.querySelector("h3, h4, .standoutHeader");
	if (!r) return {
		title: ml(e.id.replace(/_container$/i, "").replaceAll("_", " ")) || "未命名扩展",
		badge: null
	};
	let i = r.cloneNode(!0);
	i.querySelectorAll("a, button, .notes-link, i, svg, .inline-drawer-icon").forEach((e) => e.remove());
	let a = null, o = Array.from(i.querySelectorAll("span, small, em")).find((e) => {
		let t = ml(e.textContent), n = e.classList.contains("text-red-500") || e.classList.contains("badge") || e.classList.contains("th-text-xs"), r = /^new!?$/i.test(t);
		return (n || r) && t.length > 0;
	});
	o && (a = ml(o.textContent) || null, o.remove());
	let s = ml(i.textContent);
	return !s && a && (s = a, a = null), s ||= ml(e.id.replace(/_container$/i, "").replaceAll("_", " ")) || "未命名扩展", {
		title: s,
		badge: a
	};
}
function vl(e) {
	let t = H(), n = U(), r = null, i = null, a = null, o = null, s = null, c = [], l = [], u = /* @__PURE__ */ new Set(), d = w(), f = "", p = !1, m = 0, h = 0, g = null, v = null, y = null, b = null, x = () => n.matchMedia("(max-width: 899.98px)").matches, S = x() || n.matchMedia(`(max-width: ${fl}px)`).matches, C = () => {
		r && se(r.getBoundingClientRect().width);
	};
	function w() {
		try {
			return n.sessionStorage.getItem(pl);
		} catch {
			return null;
		}
	}
	function T(e) {
		try {
			e ? n.sessionStorage.setItem(pl, e) : n.sessionStorage.removeItem(pl);
		} catch {}
	}
	function ee(e) {
		return Array.from(e.children).map((e) => ({
			node: e,
			order: Number(n.getComputedStyle(e).order)
		})).sort((e, t) => e.order - t.order).map((e) => e.node);
	}
	function te() {
		let e = /* @__PURE__ */ new Map(), t = [], r = (n, r, i, a, o) => {
			let { title: s, badge: c } = _l(i, a), l = i.getAttribute("script_id") ?? a?.getAttribute("script_id") ?? r.getAttribute("script_id"), u = o ?? (i.id ? `id:${i.id}` : a?.id ? `id:${a.id}` : l ? `script:${l}` : `column:${n.id}:title:${s}`), d = e.get(u) ?? 0;
			e.set(u, d + 1);
			let f = d === 0 ? u : `${u}:${d}`, p = a?.querySelector(":scope > .inline-drawer-toggle.inline-drawer-header, :scope > .inline-drawer-toggle") ?? null, m = a?.querySelector(":scope > .inline-drawer-content") ?? null;
			t.push({
				column: n,
				sourceHost: r,
				content: m,
				drawer: a,
				header: p,
				host: i,
				key: f,
				title: s,
				badge: c
			});
		};
		return c.forEach((e) => {
			ee(e).forEach((t) => {
				if (!(t instanceof n.HTMLElement) || t === a || t.matches(".mc3-native-subgroup-header") || t.classList.contains("mc3-hidden") || t.classList.contains("displayNone") || t.hidden || t.style.display === "none" && !t.classList.contains(al)) return;
				let i = hl(t), o = i.filter((e) => !e.classList.contains("mc3-hidden") && !e.classList.contains("displayNone") && !e.hidden && e.style.display !== "none"), s = t.childElementCount > 0 && ml(t.textContent).length > 0;
				if (i.length > 0 && o.length === 0 || o.length === 0 && !s) return;
				if (o.length <= 1) {
					r(e, t, t, o[0] ?? null);
					return;
				}
				let c = o.map((e) => gl(t, e)), l = /* @__PURE__ */ new Map();
				c.forEach((e) => l.set(e, (l.get(e) ?? 0) + 1));
				let u = t.id ? `id:${t.id}` : t.getAttribute("script_id") ? `script:${t.getAttribute("script_id")}` : void 0;
				o.forEach((n, i) => {
					let a = c[i], o = l.get(a) === 1 ? a : n;
					r(e, t, o, n, i === 0 ? u : void 0);
				});
			});
		}), t;
	}
	function ne(e) {
		return !e.content || e.drawer?.classList.contains("open") || e.content.classList.contains("open") || e.header?.querySelector(".inline-drawer-icon")?.classList.contains("up") ? !0 : e.content.style.display ? e.content.style.display !== "none" : !1;
	}
	function E() {
		o?.querySelectorAll(`.${tl}`).forEach((e) => {
			let t = e.dataset.extensionKey === d;
			e.classList.toggle(nl, t), e.setAttribute("aria-current", t ? "page" : "false");
		});
	}
	function re() {
		if (!o || !s) return;
		let e = o.contains(t.activeElement) ? t.activeElement?.dataset.cleanerSubgroupId : void 0, n = t.createDocumentFragment(), r = (e) => {
			let r = t.createElement("button");
			r.type = "button", r.className = tl, r.dataset.extensionKey = e.key, r.title = e.badge ? `${e.title} (${e.badge})` : e.title;
			let i = t.createElement("span");
			if (i.className = "th-modern-extension-nav-label", i.textContent = e.title, r.append(i), e.badge) {
				let n = t.createElement("span");
				n.className = "th-modern-extension-nav-badge", n.textContent = e.badge, r.append(n);
			}
			n.append(r);
		};
		c.forEach((e) => {
			ee(e).forEach((e) => {
				if (e.matches(".mc3-native-subgroup-header")) {
					if (e.matches(".mc3-hidden, .displayNone, [hidden]") || e.style.display === "none") return;
					let r = t.createElement("button");
					r.type = "button", r.className = tl, r.dataset.cleanerSubgroupId = e.id, r.textContent = e.textContent, r.setAttribute("aria-expanded", e.getAttribute("aria-expanded") ?? "false"), r.addEventListener("click", () => e.click()), n.append(r);
				} else l.filter((t) => t.sourceHost === e).forEach(r);
			});
		}), o.replaceChildren(n), e && Array.from(o.querySelectorAll("button")).find((t) => t.dataset.cleanerSubgroupId === e)?.focus({ preventScroll: !0 }), s.textContent = String(l.length), E();
	}
	function D() {
		if (S) {
			l.forEach((e) => {
				e.host.classList.remove(al, ol), e.drawer?.classList.remove(cl);
			}), c.forEach((e) => {
				e.classList.remove(il), Array.from(e.children).forEach((e) => {
					e instanceof n.HTMLElement && e !== a && e.classList.remove(al, ol);
				});
			}), E();
			return;
		}
		let e = l.find((e) => e.key === d) ?? null;
		l.forEach((t) => {
			let n = t === e;
			t.host.classList.toggle(al, !n), t.host.classList.toggle(ol, n), t.drawer?.classList.toggle(cl, n), t.content && (t.content.classList.toggle("open", n), n && t.content.style.display === "none" && t.content.style.removeProperty("display"));
		}), c.forEach((t) => {
			let r = e?.column === t;
			t.classList.toggle(il, r), Array.from(t.children).forEach((t) => {
				if (t instanceof n.HTMLElement && t !== a) {
					let n = r && e ? t === e.sourceHost || t === e.host || t.contains(e.host) : !1;
					t.classList.toggle(al, !n);
				}
			});
		}), E();
	}
	function ie() {
		if (h = 0, S || !r?.classList.contains("openDrawer")) return;
		let e = l.find((e) => e.key === d);
		e?.header && e.content && !ne(e) && e.header.click();
	}
	function ae() {
		h === 0 && (h = n.requestAnimationFrame(ie));
	}
	function oe(e) {
		l.some((t) => t.key === e) && (d = e, T(d), D(), ae());
	}
	function se(e) {
		let t = x() || e > 0 && e < fl;
		r?.classList.toggle(dl, t), S !== t && (S = t, D(), S || ae());
	}
	function O() {
		if (m = 0, !i?.isConnected) return;
		p = !1;
		let e = te(), t = new Set(e.map((e) => e.host)), r = new Set(e.map((e) => e.drawer));
		l.forEach((e) => {
			t.has(e.host) || e.host.classList.remove(al, ol), r.has(e.drawer) || e.drawer?.classList.remove(sl, cl);
		}), l = e, u = t, l.forEach((e) => e.drawer?.classList.add(sl)), l.some((e) => e.key === d) || (d = l.find(ne)?.key ?? l[0]?.key ?? null, T(d));
		let a = JSON.stringify([l.map((e) => [
			e.key,
			e.title,
			e.badge,
			e.column.id
		]), c.map((e) => Array.from(e.children).map((e) => [n.getComputedStyle(e).order, e.matches(".mc3-native-subgroup-header") ? [
			e.id,
			e.textContent,
			e.getAttribute("aria-expanded"),
			e.matches(".mc3-hidden, .displayNone, [hidden]"),
			e.style.display
		] : null]))]);
		a !== f && (f = a, re()), D(), de(), ae();
	}
	function ce() {
		p = !0, r?.classList.contains("openDrawer") && m === 0 && (m = n.requestAnimationFrame(() => {
			m = 0, r?.classList.contains("openDrawer") && O();
		}));
	}
	function le(e) {
		(p || e.some(ue)) && ce();
	}
	function ue(e) {
		let t = e.target instanceof n.HTMLElement ? e.target : e.target.parentElement;
		if (!t) return !1;
		let r = c.find((e) => e.contains(t));
		if (!r) return !1;
		if (t === r) return e.type === "childList";
		let i = t.closest(".inline-drawer"), a = r.contains(i) ? i : null;
		if (r.contains(a?.parentElement?.closest(".inline-drawer") ?? null)) return !1;
		let o = t.parentElement === r, s = t.closest(".mc3-native-subgroup-header"), l = t.closest(".inline-drawer-toggle, h3, h4, .standoutHeader"), d = t.closest(".inline-drawer-content"), f = !!a && d !== a && a.contains(d);
		if (f && t.parentElement !== a) return !1;
		if (e.type === "attributes") {
			if (e.attributeName === "aria-expanded") return t === s;
			if (e.attributeName === "class") {
				let n = (e.oldValue ?? "").split(/\s+/).filter((e) => e && !ll.has(e)), r = Array.from(t.classList).filter((e) => !ll.has(e));
				if (n.join(" ") === r.join(" ")) return !1;
				if (ul.some((e) => n.includes(e) !== r.includes(e))) return !0;
			}
			return o || t === a || (e.attributeName === "id" || e.attributeName === "script_id") && u.has(t) || e.attributeName === "class" && !f && !!l && !t.closest("a, button, i, svg, .notes-link, .inline-drawer-icon");
		}
		return f ? !1 : s || l && !t.closest("a, button, i, svg, .notes-link, .inline-drawer-icon") ? !0 : e.type === "childList" && (!a || t === a);
	}
	function de() {
		g?.disconnect(), g && (c.forEach((e) => {
			g?.observe(e, {
				childList: !0,
				subtree: !0,
				attributes: !0,
				attributeOldValue: !0,
				attributeFilter: [
					"class",
					"style",
					"hidden",
					"id",
					"script_id",
					"aria-expanded"
				]
			}), e.querySelectorAll(":scope > .mc3-native-subgroup-header").forEach((e) => {
				g?.observe(e, {
					characterData: !0,
					subtree: !0
				});
			});
		}), l.forEach((e) => {
			let t = e.header ?? e.host.querySelector("h3, h4, .standoutHeader");
			t && g?.observe(t, {
				characterData: !0,
				subtree: !0
			});
		}));
	}
	function fe(e) {
		let t = (e.target instanceof n.Element ? e.target : null)?.closest(`.${tl}`);
		if (!t || !a?.contains(t)) return;
		let r = t.dataset.extensionKey;
		r && oe(r);
	}
	function pe() {
		let e = t.createElement("nav");
		e.className = Qc, e.setAttribute("aria-label", "扩展程序设置");
		let n = t.createElement("div");
		n.className = "th-modern-extension-nav-header";
		let r = t.createElement("span");
		r.textContent = "扩展设置";
		let i = t.createElement("span");
		i.className = el, n.append(r, i);
		let a = t.createElement("div");
		return a.className = $c, e.append(n, a), e.addEventListener("click", fe), o = a, s = i, e;
	}
	function me() {
		if (i?.isConnected) {
			ce();
			return;
		}
		if (r = t.querySelector("#rm_extensions_block"), i = r?.querySelector(":scope > .extensions_block") ?? null, c = ["extensions_settings", "extensions_settings2"].map((e) => t.getElementById(e)).filter((e) => e instanceof n.HTMLElement), !r || !i || c.length === 0) {
			r = null, i = null, c = [];
			return;
		}
		t.body.classList.add(Yc), r.classList.add(Xc), i.classList.add(Zc), c.forEach((e) => e.classList.add(rl));
		let e = r.getBoundingClientRect().width;
		S = x() || e > 0 && e < fl, r.classList.toggle(dl, S), a = pe(), c[0].before(a), b = n.matchMedia("(max-width: 899.98px)"), b.addEventListener?.("change", C), g = new n.MutationObserver(le), de(), v = new n.MutationObserver(() => {
			p ? ce() : ae();
		}), v.observe(r, {
			attributes: !0,
			attributeFilter: ["class"]
		}), y = new n.ResizeObserver((e) => {
			let t = e.find((e) => e.target === r);
			t && se(t.contentRect.width);
		}), y.observe(r), r.classList.contains("openDrawer") ? O() : p = !0;
	}
	function he() {
		b?.removeEventListener?.("change", C), b = null, g?.disconnect(), g = null, v?.disconnect(), v = null, y?.disconnect(), y = null, m !== 0 && (n.cancelAnimationFrame(m), m = 0), h !== 0 && (n.cancelAnimationFrame(h), h = 0), a?.removeEventListener("click", fe), a?.remove(), l.forEach((e) => {
			e.host.classList.remove(al, ol), e.drawer?.classList.remove(sl, cl);
		}), c.forEach((e) => {
			e.classList.remove(rl, il), e.querySelectorAll(`.${cl}`).forEach((e) => e.classList.remove(cl)), Array.from(e.children).forEach((e) => e.classList.remove(al, ol));
		}), i?.classList.remove(Zc), r?.classList.remove(Xc, dl), t.body.classList.remove(Yc), r = null, i = null, a = null, o = null, s = null, c = [], l = [], u.clear(), f = "", p = !1;
	}
	let k = qn(() => [e.is_active, e.settings.modernExtensionSettings], ([e, t]) => {
		e && t ? me() : he();
	}, { immediate: !0 });
	return { destroy() {
		k(), he();
	} };
}
// src/observer-registry.ts
var yl = class {
	observers = /* @__PURE__ */ new Set();
	cleanups = [];
	disposed = !1;
	get size() {
		return this.observers.size;
	}
	get isDisposed() {
		return this.disposed;
	}
	track(e) {
		if (this.disposed) {
			try {
				e.disconnect();
			} catch {}
			return e;
		}
		return this.observers.add(e), e;
	}
	untrack(e, t = !0) {
		if (this.observers.delete(e), t) try {
			e.disconnect();
		} catch {}
	}
	addCleanup(e) {
		if (this.disposed) try {
			e();
		} catch {}
		else this.cleanups.push(e);
	}
	dispose() {
		if (!this.disposed) {
			this.disposed = !0;
			for (let e of this.observers) try {
				e.disconnect();
			} catch {}
			for (this.observers.clear(); this.cleanups.length > 0;) {
				let e = this.cleanups.pop();
				try {
					e?.();
				} catch {}
			}
		}
	}
};
// node_modules/klona/dist/index.mjs
function bl(e) {
	if (typeof e != "object") return e;
	var t, n, r = Object.prototype.toString.call(e);
	if (r === "[object Object]") {
		if (e.constructor !== Object && typeof e.constructor == "function") for (t in n = new e.constructor(), e) e.hasOwnProperty(t) && n[t] !== e[t] && (n[t] = bl(e[t]));
		else for (t in n = {}, e) t === "__proto__" ? Object.defineProperty(n, t, {
			value: bl(e[t]),
			configurable: !0,
			enumerable: !0,
			writable: !0
		}) : n[t] = bl(e[t]);
		return n;
	}
	if (r === "[object Array]") {
		for (t = e.length, n = Array(t); t--;) n[t] = bl(e[t]);
		return n;
	}
	return r === "[object Set]" ? (n = /* @__PURE__ */ new Set(), e.forEach(function(e) {
		n.add(bl(e));
	}), n) : r === "[object Map]" ? (n = /* @__PURE__ */ new Map(), e.forEach(function(e, t) {
		n.set(bl(t), bl(e));
	}), n) : r === "[object Date]" ? /* @__PURE__ */ new Date(+e) : r === "[object RegExp]" ? (n = new RegExp(e.source, e.flags), n.lastIndex = e.lastIndex, n) : r === "[object DataView]" ? new e.constructor(bl(e.buffer)) : r === "[object ArrayBuffer]" ? e.slice(0) : r.slice(-6) === "Array]" ? new e.constructor(e) : e;
}
// src/store.ts
var xl = "现代化界面", Sl = "modern_ui", Cl = 340;
function q(e, t) {
	return typeof e == "boolean" ? e : t;
}
function wl(e, t, n, r) {
	return typeof e != "number" || !Number.isFinite(e) || e < t || e > n ? r : e;
}
var Tl = { parse(e) {
	let t = e && typeof e == "object" ? e : {};
	return {
		enabled: q(t.enabled, !0),
		desktopTwoColumn: q(t.desktopTwoColumn, !0),
		desktopDockedDrawer: q(t.desktopDockedDrawer, !1),
		leftSidebarWidth: wl(t.leftSidebarWidth, 320, 460, 360),
		overlayPanelWidth: wl(t.overlayPanelWidth, 720, 2 ** 53 - 1, 960),
		mainChatMaxWidth: wl(t.mainChatMaxWidth, 0, 2 ** 53 - 1, 960),
		floatingChatInput: q(t.floatingChatInput, !0),
		singleLineChatInput: q(t.singleLineChatInput, !1),
		inputBottomGap: wl(t.inputBottomGap, 0, 120, 15),
		inputSideGap: wl(t.inputSideGap, 0, 80, 16),
		quickReplyCollapsed: q(t.quickReplyCollapsed, !1),
		reduceMotion: q(t.reduceMotion, !1),
		reduceAdvancedEffects: q(t.reduceAdvancedEffects, !1),
		modernWorldInfoEditor: q(t.modernWorldInfoEditor, !0),
		modernWorldSelect: q(t.modernWorldSelect, !0),
		modernCharacterManagement: q(t.modernCharacterManagement, !0),
		modernPersonaManagement: q(t.modernPersonaManagement, !0),
		modernPresetEditor: q(t.modernPresetEditor, !1),
		modernExtensionSettings: q(t.modernExtensionSettings, !0)
	};
} };
function El() {
	let e = U();
	return e.extension_settings ||= bs().extensionSettings ?? {}, e.extension_settings;
}
function Dl(e, t, n) {
	if (typeof e == "number" && Number.isFinite(e)) return Math.min(Math.max(e, t), n);
}
function Ol() {
	let e = El()[Sl], t = e && typeof e == "object" ? bl(e) : {};
	t.desktopTwoColumn === void 0 && typeof t.desktopThreeColumn == "boolean" && (t.desktopTwoColumn = t.desktopThreeColumn), t.leftSidebarWidth === Cl && (t.leftSidebarWidth = 360);
	for (let [e, n, r] of [
		[
			"leftSidebarWidth",
			320,
			460
		],
		[
			"overlayPanelWidth",
			720,
			2 ** 53 - 1
		],
		[
			"mainChatMaxWidth",
			0,
			2 ** 53 - 1
		],
		[
			"inputBottomGap",
			0,
			120
		],
		[
			"inputSideGap",
			0,
			80
		]
	]) {
		let i = Dl(t[e], n, r);
		i !== void 0 && (t[e] = i);
	}
	return Tl.parse(t);
}
function kl(e) {
	let t = El(), n = t[Sl];
	t[Sl] = {
		...typeof n == "object" && n ? n : {},
		...bl(e)
	}, xs();
}
var Al = ys(xl, () => {
	let e = U(), t = /* @__PURE__ */ Qt(Ol()), n = JSON.stringify(t.value), r = e.eventSource ?? bs().eventSource, i = () => {
		t.value = Ol();
	};
	r?.on?.("settings_loaded", i);
	let a = Ma(() => t.value.enabled), o = Ma(() => a.value && t.value.desktopTwoColumn);
	Kn(() => {
		let e = Tl.parse(bl(t.value)), r = JSON.stringify(e);
		r !== n && (n = r, kl(e));
	});
	function s() {
		t.value = Tl.parse({});
	}
	function c() {
		t.value = {
			...t.value,
			enabled: !1
		};
	}
	function l() {
		typeof r?.removeListener == "function" ? r.removeListener("settings_loaded", i) : typeof r?.off == "function" && r.off("settings_loaded", i);
	}
	return {
		settings: t,
		is_active: a,
		should_use_two_column: o,
		resetSettings: s,
		disableModernLayout: c,
		destroy: l
	};
}), jl = "th-reset", Ml = "th-modern-failsafe-shortcut";
async function Nl(e, t) {
	let n = U(), r = n.SillyTavern, i = r?.POPUP_TYPE, a = r?.POPUP_RESULT;
	if (typeof r?.callGenericPopup != "function") {
		n.confirm("将立即还原原始布局，确认继续？") && (e.disableModernLayout(), n.toastr?.warning?.("已关闭现代化界面。", xl));
		return;
	}
	let o = await r.callGenericPopup(`将立即还原 ${t(H())} 原始布局，并保持关闭状态。之后可在酒馆助手设置里重新启用。`, i?.CONFIRM ?? "confirm", void 0, {
		okButton: "关闭并还原",
		cancelButton: "取消"
	});
	(o === !0 || o === (a?.AFFIRMATIVE ?? 1)) && (e.disableModernLayout(), n.toastr?.warning?.("已关闭现代化界面。", xl));
}
function Pl(e, t) {
	let n = H(), r = U(), i = new yl(), a = "", o = !1, s = async () => {
		if (!o && e.is_active) {
			o = !0;
			try {
				await Nl(e, t);
			} finally {
				o = !1;
			}
		}
	}, c = (e) => {
		e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1 || (a = `${a}${e.key.toLowerCase()}`.slice(-8), a === jl && (a = "", s()));
	}, l = (e) => {
		let t = e.querySelector(".welcomeShortcuts");
		if (!t || t.querySelector(`.${Ml}`)) return;
		let r = n.createElement("button");
		r.type = "button", r.className = `menu_button menu_button_icon ${Ml}`, r.title = "关闭现代化界面并还原原始布局", r.setAttribute("aria-label", "重置界面");
		let i = n.createElement("i");
		i.className = "fa-solid fa-arrow-rotate-left", i.setAttribute("aria-hidden", "true");
		let a = n.createElement("span");
		a.textContent = "重置界面", r.append(i, a), t.append(r);
	}, u = (e) => {
		e instanceof r.Element && e.matches(".welcomePanel") && l(e), e.querySelectorAll(".welcomePanel").forEach(l);
	}, d = (e) => {
		(e.target instanceof r.Element ? e.target : null)?.closest(`.${Ml}`) && (e.preventDefault(), e.stopPropagation(), s());
	};
	u(n);
	let f = i.track(new r.MutationObserver((e) => {
		e.forEach((e) => {
			e.addedNodes.forEach((e) => {
				e instanceof r.Element && u(e);
			});
		});
	})), p = n.querySelector("#chat");
	return p && f.observe(p, { childList: !0 }), n.addEventListener("keydown", c, !0), n.addEventListener("click", d, !0), i.addCleanup(() => {
		n.removeEventListener("keydown", c, !0), n.removeEventListener("click", d, !0), n.querySelectorAll(`.${Ml}`).forEach((e) => e.remove());
	}), { destroy: () => i.dispose() };
}
// src/floating-positioner.ts
function Fl(e, t) {
	let n = Number.parseFloat(e);
	return Number.isFinite(n) ? n : t;
}
function Il(e, t, n, r) {
	let i = r.get(e);
	i ? i.applied[t] !== void 0 && e.style[t] !== i.applied[t] && (i.original[t] = e.style[t]) : (i = {
		original: {
			maxWidth: e.style.maxWidth,
			maxHeight: e.style.maxHeight,
			left: e.style.left,
			top: e.style.top
		},
		applied: {}
	}, r.set(e, i)), e.style[t] !== n && (e.style[t] = n), i.applied[t] = n;
}
function Ll(e, t) {
	let n = e.ownerDocument.defaultView ?? U(), r = n.getComputedStyle(e);
	if (r.display === "none" || r.visibility === "hidden" || r.position !== "absolute" && r.position !== "fixed") return;
	let i = e.getBoundingClientRect();
	if (i.width < 8 || i.height < 8) return;
	let a = Math.max(160, n.innerWidth - 16), o = Math.max(120, n.innerHeight - 16), s = `${a}px`, c = `${o}px`, l = Math.min(Math.max(i.left, 8), n.innerWidth - Math.min(i.width, a) - 8), u = Math.min(Math.max(i.top, 8), n.innerHeight - Math.min(i.height, o) - 8), d = Math.abs(l - i.left) > 1, f = Math.abs(u - i.top) > 1, p = (d || f) && r.position === "absolute" ? e.offsetParent : null, m = p?.getBoundingClientRect(), h, g;
	if (d) {
		let e = Fl(r.marginLeft, 0);
		h = `${r.position === "fixed" ? l : p && m ? l - m.left - p.clientLeft + p.scrollLeft - e : l + n.scrollX - e}px`;
	}
	if (f) {
		let e = Fl(r.marginTop, 0);
		g = `${r.position === "fixed" ? u : p && m ? u - m.top - p.clientTop + p.scrollTop - e : u + n.scrollY - e}px`;
	}
	Il(e, "maxWidth", s, t), Il(e, "maxHeight", c, t), h !== void 0 && Il(e, "left", h, t), g !== void 0 && Il(e, "top", g, t);
}
function Rl(e) {
	let t = H(), n = t.defaultView ?? U(), r = new yl(), i = ".select2-container--open, .select2-dropdown, .ui-autocomplete, .list-group, #export_format_popup, #rawPromptPopup", a = /* @__PURE__ */ new Map(), o = 0, s = () => {
		o = 0, a.forEach((e, t) => {
			t.isConnected || a.delete(t);
		}), t.querySelectorAll(i).forEach((e) => {
			Ll(e, a);
		});
	}, c = () => {
		for (let e of a.keys()) if (e.isConnected) return !0;
		return !1;
	}, l = (r = !1) => {
		t.body.classList.contains(e) || o === 0 && (r || c()) && (o = n.requestAnimationFrame(s));
	}, u = (e) => e instanceof n.Element && (e.matches(i) || !!e.querySelector(i));
	r.track(new n.MutationObserver((e) => {
		for (let t of e) for (let e of t.addedNodes) if (u(e)) {
			l(!0);
			return;
		}
	})).observe(t.body, { childList: !0 });
	let d = (e) => {
		e.target instanceof n.Element && e.target.matches(".ui-autocomplete-input, .select2-search__field") && l(!0);
	}, f = () => l(), p = () => l();
	return t.addEventListener("click", f, !0), t.addEventListener("focusin", f, !0), t.addEventListener("input", d, !0), n.addEventListener("resize", p), r.addCleanup(() => {
		o !== 0 && n.cancelAnimationFrame(o), t.removeEventListener("click", f, !0), t.removeEventListener("focusin", f, !0), t.removeEventListener("input", d, !0), n.removeEventListener("resize", p), a.forEach((e, t) => {
			Object.keys(e.applied).forEach((n) => {
				t.style[n] === e.applied[n] && (t.style[n] = e.original[n]);
			});
		}), a.clear();
	}), { destroy: () => r.dispose() };
}
function J() {
	let e = U(), t = e.SillyTavern ?? (typeof SillyTavern < "u" ? SillyTavern : void 0), n;
	if (typeof t?.getContext == "function") try {
		n = t.getContext();
	} catch {
		n = void 0;
	}
	return n && typeof n == "object" || (n = t ?? e), Array.isArray(n.characters) || (n.characters = Hl()), Array.isArray(n.groups) || (n.groups = Ul()), n.characterId === void 0 && (n.characterId = e.this_chid ?? e.characterId), n.groupId === void 0 && (n.groupId = e.selected_group ?? e.groupId), typeof n.getCurrentChatId != "function" && (n.getCurrentChatId = () => {
		let t = e.getCurrentChatId;
		return t?.() ?? e.selected_and_active_chat;
	}), n;
}
function zl() {
	let e, t = !1, n = async () => {
		let e = U(), n = H().baseURI || e.location.href, r = new URL("script.js", n).href, i = new URL("scripts/group-chats.js", n).href, a = e.Function, [o, s] = await a("mainModuleUrl", "groupModuleUrl", "return Promise.all([import(mainModuleUrl), import(groupModuleUrl)]);")(r, i), c = o, l = s;
		if (typeof c.selectCharacterById != "function" || typeof c.isGenerating != "function" || typeof c.isChatSaving != "boolean" || typeof c.setActiveCharacter != "function" || typeof c.setActiveGroup != "function" || typeof l.openGroupChat != "function" || typeof l.openGroupById != "function") throw Error("当前 SillyTavern 缺少最近聊天所需的导航能力。");
		if (t) throw new DOMException("导航桥已销毁。", "AbortError");
		let u = c.isGenerating, d = c.setActiveCharacter, f = c.setActiveGroup, p = l.openGroupById, m = () => {
			if (c.isChatSaving) throw Error("聊天仍在保存，请稍后再切换。");
			if (u()) throw Error("正在生成回复，当前不能切换聊天。");
		};
		return {
			openGroupById: async (e) => (m(), p(e)),
			setActiveCharacter: (e) => {
				m(), d(e);
			},
			setActiveGroup: (e) => {
				m(), f(e);
			}
		};
	};
	return {
		get: () => t ? Promise.reject(new DOMException("导航桥已销毁。", "AbortError")) : (e ??= n().catch((t) => {
			throw e = void 0, t;
		}), e),
		destroy: () => {
			t = !0, e = void 0;
		}
	};
}
function Bl(e) {
	return e instanceof DOMException && e.name === "AbortError";
}
function Vl() {
	let e = U(), t = e.SillyTavern?.getContext?.(), n = (e.SillyTavern?.accountStorage ?? t?.accountStorage ?? e.accountStorage ?? Ss())?.getItem?.("pinnedChats");
	if (typeof n != "string") return [];
	try {
		let e = JSON.parse(n);
		return !e || typeof e != "object" ? [] : Object.values(e).filter((e) => !e || typeof e != "object" ? !1 : typeof e.file_name == "string");
	} catch (e) {
		return console.warn(`[${xl}] 读取最近聊天置顶状态失败。`, e), [];
	}
}
function Hl() {
	let e = U(), t = e.SillyTavern, n = t?.getContext?.();
	return Array.isArray(n?.characters) ? n.characters : Array.isArray(e.characters) ? e.characters : Array.isArray(t?.characters) ? t.characters : [];
}
function Ul() {
	let e = U(), t = e.SillyTavern, n = t?.getContext?.();
	return Array.isArray(n?.groups) ? n.groups : Array.isArray(e.groups) ? e.groups : Array.isArray(t?.groups) ? t.groups : [];
}
function Wl(e) {
	if (e) return Hl().find((t) => t?.avatar === e);
}
function Gl(e) {
	if (e) return Ul().find((t) => t?.id === e);
}
function Kl(e) {
	if (!e) return;
	let t = U(), n = t.SillyTavern?.getContext?.(), r = t.SillyTavern?.timestampToMoment ?? n?.timestampToMoment;
	if (typeof r == "function") try {
		return r(e);
	} catch (e) {
		console.warn("[现代化界面] timestampToMoment 调用失败，尝试回退到 moment。", e);
	}
	let i = t.moment;
	if (typeof i == "function") try {
		return i(e);
	} catch (e) {
		console.warn("[现代化界面] moment 解析时间戳失败。", e);
	}
}
function ql(e, t) {
	if (!t) return "img/groupchat.png";
	let n = U(), r = n.SillyTavern?.getContext?.(), i = n.SillyTavern?.getThumbnailUrl ?? r?.getThumbnailUrl ?? n.getThumbnailUrl;
	if (typeof i == "function") try {
		return i(e, t);
	} catch (e) {
		console.warn("[现代化界面] getThumbnailUrl 调用失败，使用回退路径。", e);
	}
	return t.startsWith("http://") || t.startsWith("https://") || t.startsWith("/") ? t : `/characters/${encodeURIComponent(t)}`;
}
function Jl(e) {
	let t = Wl(e.avatar), n = Gl(e.group);
	if (!t && !n) return;
	let r = e.chat_name ?? e.file_name.replace(/\.jsonl$/i, ""), i = Kl(e.last_mes), a = "", o = "";
	if (i?.format) try {
		a = i.format("l"), o = i.format("LL LT");
	} catch (e) {
		console.warn("[现代化界面] moment 格式化日期失败。", e);
	}
	else if (e.last_mes) try {
		let t = new Date(e.last_mes);
		isNaN(t.getTime()) || (a = t.toLocaleDateString(), o = t.toLocaleString());
	} catch (e) {
		console.warn("[现代化界面] 原生 Date 格式化日期失败。", e);
	}
	return {
		...e,
		chat_name: r,
		char_name: String(t?.name ?? n?.name ?? ""),
		char_thumbnail: t ? ql("avatar", typeof t.avatar == "string" ? t.avatar : void 0) : "img/groupchat.png",
		date_short: a,
		date_long: o,
		is_group: !!n,
		avatar: e.avatar ?? "",
		group: e.group ?? "",
		pinned: !!e.pinned,
		mes: e.mes ?? "",
		chat_items: e.chat_items ?? 0,
		file_size: e.file_size ?? "",
		last_mes: e.last_mes ?? ""
	};
}
function Yl() {
	let e = U(), t = e.SillyTavern?.getContext?.(), n = e.SillyTavern?.getRequestHeaders;
	return typeof n == "function" ? n() : typeof t?.getRequestHeaders == "function" ? t.getRequestHeaders() : typeof e.getRequestHeaders == "function" ? e.getRequestHeaders() : {
		"Content-Type": "application/json",
		"X-CSRF-Token": typeof e.token == "string" ? e.token : ""
	};
}
async function Xl(e) {
	let t = await fetch("/api/chats/recent", {
		method: "POST",
		headers: Yl(),
		body: JSON.stringify({
			max: 15,
			pinned: Vl()
		}),
		cache: "no-cache",
		signal: e
	});
	if (!t.ok) throw Error(`HTTP ${t.status}`);
	let n = await t.json();
	return Array.isArray(n) ? n.map((e) => Jl(e)).filter((e) => e !== void 0).slice(0, 15) : [];
}
function Zl(e) {
	return (e ?? "").replace(/\.jsonl$/i, "");
}
async function Ql(e, t) {
	let n = await fetch("/api/characters/chats", {
		method: "POST",
		headers: Yl(),
		body: JSON.stringify({
			avatar_url: e,
			simple: !0
		}),
		cache: "no-cache"
	});
	if (!n.ok) throw Error(`读取角色聊天列表失败（HTTP ${n.status}）`);
	let r = await n.json();
	return !r || typeof r != "object" ? !1 : (Array.isArray(r) ? r : Object.values(r)).some((e) => {
		if (!e || typeof e != "object") return !1;
		let n = e, r = typeof n.file_id == "string" ? n.file_id : void 0, i = typeof n.file_name == "string" ? n.file_name : void 0;
		return Zl(r ?? i) === t;
	});
}
function $l(e) {
	let t = J(), n = Zl(e.chat_name ?? e.file_name);
	if (!n || Zl(t.getCurrentChatId?.()) !== n) return !1;
	if (e.is_group && e.group) return String(t.groupId ?? "") === e.group;
	if (!e.avatar || t.groupId) return !1;
	let r = (Array.isArray(t.characters) ? t.characters : Hl()).findIndex((t) => t?.avatar === e.avatar);
	return r !== -1 && String(t.characterId) === String(r);
}
// src/menu-cleaner-compat.ts
function eu() {
	let e = H(), t = U(), n = !1, r = (r) => {
		let i = r.target instanceof t.Element ? r.target.closest(".mc3-native-subgroup-header") : null, a = i?.closest("#extensionsMenu, #options");
		if (!a || t.getComputedStyle(a).display === "none") return;
		let o = a.style.display, s = e.getElementById(a.id === "extensionsMenu" ? "extensionsMenuButton" : "options_button");
		t.requestAnimationFrame(() => {
			!n && a.isConnected && i.isConnected && a.style.display === "none" && (a.style.display = o, s?.setAttribute("aria-expanded", "true"), i.focus({ preventScroll: !0 }));
		});
	};
	return e.addEventListener("click", r, !0), { destroy() {
		n = !0, e.removeEventListener("click", r, !0);
	} };
}
// src/storage.ts
function tu(e, t = Ss()) {
	if (!t) return null;
	try {
		return t.getItem(e);
	} catch {
		return null;
	}
}
function nu(e, t, n = Ss()) {
	if (!n) return {
		ok: !1,
		error: /* @__PURE__ */ Error("Storage unavailable")
	};
	try {
		return n.setItem(e, t), { ok: !0 };
	} catch (r) {
		try {
			return n.removeItem(e), n.setItem(e, t), { ok: !0 };
		} catch (e) {
			return {
				ok: !1,
				error: e ?? r
			};
		}
	}
}
function ru(e, t = !1, n = Ss()) {
	let r = tu(e, n);
	return r === "1" || r === "true" ? !0 : r === "0" || r === "false" ? !1 : t;
}
function iu(e, t, n = Ss()) {
	return nu(e, t ? "1" : "0", n);
}
// src/panel/confirm-reset.ts
async function au(e) {
	let t = "确定将现代化界面设置重置为默认值吗？", n = e.SillyTavern;
	if (typeof n?.callGenericPopup != "function") return e.confirm(t);
	let r = await n.callGenericPopup(t, n.POPUP_TYPE?.CONFIRM ?? "confirm");
	return r === !0 || n.POPUP_RESULT?.AFFIRMATIVE !== void 0 && r === n.POPUP_RESULT.AFFIRMATIVE;
}
// src/panel/Panel.vue?vue&type=script&setup=true&lang.ts
var ou = { class: "inline-drawer" }, su = { class: "inline-drawer-toggle inline-drawer-header" }, cu = { class: "inline-drawer-content" }, lu = {
	class: "checkbox_label",
	for: "th_modern_enabled"
}, uu = {
	class: "checkbox_label",
	for: "th_modern_two_column"
}, du = ["disabled"], fu = { class: "flex-container justifySpaceBetween alignitemscenter m-t-0_5" }, pu = { class: "flex-container alignitemscenter" }, mu = ["value"], hu = { class: "flex-container justifySpaceBetween alignitemscenter m-t-0_5" }, gu = { class: "flex-container alignitemscenter" }, _u = ["value"], vu = { class: "flex-container justifySpaceBetween alignitemscenter m-t-0_5" }, yu = { class: "flex-container alignitemscenter" }, bu = ["value"], xu = {
	class: "checkbox_label",
	for: "th_modern_floating_input"
}, Su = {
	class: "checkbox_label m-t-0_5",
	for: "th_modern_single_line_input"
}, Cu = { class: "flex-container justifySpaceBetween alignitemscenter m-t-0_5" }, wu = { class: "flex-container alignitemscenter" }, Tu = { class: "notes m-r-0_5" }, Eu = { class: "flex-container alignitemscenter m-t-0_5" }, Du = { class: "range-block-range flex1" }, Ou = [
	"min",
	"max",
	"disabled"
], ku = { class: "range-block-counter m-l-0_5" }, Au = [
	"value",
	"min",
	"max",
	"disabled"
], ju = { class: "notes" }, Mu = { class: "flex-container justifySpaceBetween alignitemscenter m-t-0_5" }, Nu = { class: "flex-container alignitemscenter" }, Pu = { class: "notes m-r-0_5" }, Fu = { class: "flex-container alignitemscenter m-t-0_5" }, Iu = { class: "range-block-range flex1" }, Lu = [
	"min",
	"max",
	"disabled"
], Ru = { class: "range-block-counter m-l-0_5" }, zu = [
	"value",
	"min",
	"max",
	"disabled"
], Bu = { class: "notes" }, Vu = {
	class: "checkbox_label",
	for: "th_modern_wi_editor"
}, Hu = ["disabled"], Uu = {
	class: "checkbox_label",
	for: "th_modern_cm"
}, Wu = {
	class: "checkbox_label",
	for: "th_modern_persona"
}, Gu = {
	class: "checkbox_label",
	for: "th_modern_preset_editor"
}, Ku = {
	class: "checkbox_label",
	for: "th_modern_ext_settings"
}, qu = {
	class: "checkbox_label",
	for: "th_modern_reduce_motion"
}, Ju = {
	class: "checkbox_label",
	for: "th_modern_reduce_effects"
}, Yu = /*#__PURE__*/ ((e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
})(/* @__PURE__ */ ir({
	__name: "Panel",
	setup(e) {
		let t = Al();
		function n(e, n, r, i = Infinity) {
			let a = e.currentTarget, o = t.settings[n], s = a.valueAsNumber;
			if (!Number.isFinite(s)) {
				a.value = String(o);
				return;
			}
			let c = Math.min(i, Math.max(r, s));
			t.settings[n] = c, a.value = String(c);
		}
		async function r() {
			await au(window) && (t.resetSettings(), window.toastr !== void 0 && window.toastr.info("已恢复现代化界面默认设置。", xl));
		}
		return (e, i) => (qi(), Qi("div", ou, [B("div", su, [B("b", null, [B("span", null, Te(F(xl)), 1), B("button", {
			type: "button",
			class: "notes-link header-reset",
			"aria-label": "恢复默认设置",
			title: "恢复默认设置",
			onClick: No(r, ["stop"])
		}, [...i[25] ||= [B("i", { class: "fa-solid fa-rotate-left" }, null, -1)]])]), i[26] ||= B("div", { class: "inline-drawer-icon fa-solid fa-circle-chevron-down down" }, null, -1)]), B("div", cu, [
			B("label", lu, [L(B("input", {
				id: "th_modern_enabled",
				"onUpdate:modelValue": i[0] ||= (e) => F(t).settings.enabled = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.enabled]]), i[27] ||= B("span", null, "启用现代化界面", -1)]),
			i[49] ||= B("small", { class: "notes" }, "全面应用毛玻璃、常驻侧边栏与现代布局排版", -1),
			i[50] ||= B("hr", null, null, -1),
			i[51] ||= B("h4", null, "分栏与排版", -1),
			B("label", uu, [L(B("input", {
				id: "th_modern_two_column",
				"onUpdate:modelValue": i[1] ||= (e) => F(t).settings.desktopTwoColumn = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.desktopTwoColumn]]), i[28] ||= B("span", null, "宽屏两栏与滑出面板", -1)]),
			i[52] ||= B("small", { class: "notes" }, "屏幕 ≥900px 时将左侧抽屉转为常驻侧边栏", -1),
			B("label", {
				class: k(["checkbox_label", { "is-disabled": !F(t).settings.desktopTwoColumn }]),
				for: "th_modern_docked_drawer"
			}, [L(B("input", {
				id: "th_modern_docked_drawer",
				"onUpdate:modelValue": i[2] ||= (e) => F(t).settings.desktopDockedDrawer = e,
				type: "checkbox",
				disabled: !F(t).settings.desktopTwoColumn
			}, null, 8, du), [[Do, F(t).settings.desktopDockedDrawer]]), i[29] ||= B("span", null, "固定三栏排版", -1)], 2),
			i[53] ||= B("small", { class: "notes" }, "空间足够时固定右侧设置抽屉；窄屏自动降级为滑出面板", -1),
			B("div", fu, [i[31] ||= B("span", null, "左侧栏宽度", -1), B("div", pu, [B("input", {
				"aria-label": "左侧栏宽度",
				value: F(t).settings.leftSidebarWidth,
				class: "text_pole width100px text-right",
				type: "number",
				min: "320",
				max: "460",
				step: "4",
				onChange: i[3] ||= (e) => n(e, "leftSidebarWidth", 320, 460),
				onBlur: i[4] ||= (e) => n(e, "leftSidebarWidth", 320, 460)
			}, null, 40, mu), i[30] ||= B("span", { class: "m-l-0_5" }, "px", -1)])]),
			B("div", hu, [i[33] ||= B("span", null, "滑出面板偏好宽度", -1), B("div", gu, [B("input", {
				"aria-label": "滑出面板偏好宽度",
				value: F(t).settings.overlayPanelWidth,
				class: "text_pole width100px text-right",
				type: "number",
				min: "720",
				max: "2000",
				step: "20",
				onChange: i[5] ||= (e) => n(e, "overlayPanelWidth", 720, 2e3),
				onBlur: i[6] ||= (e) => n(e, "overlayPanelWidth", 720, 2e3)
			}, null, 40, _u), i[32] ||= B("span", { class: "m-l-0_5" }, "px", -1)])]),
			B("div", vu, [i[35] ||= B("span", null, "主聊天最小宽度", -1), B("div", yu, [B("input", {
				"aria-label": "主聊天最小宽度",
				value: F(t).settings.mainChatMaxWidth,
				class: "text_pole width100px text-right",
				type: "number",
				min: "0",
				max: "4000",
				step: "20",
				onChange: i[7] ||= (e) => n(e, "mainChatMaxWidth", 0, 4e3),
				onBlur: i[8] ||= (e) => n(e, "mainChatMaxWidth", 0, 4e3)
			}, null, 40, bu), i[34] ||= B("span", { class: "m-l-0_5" }, "px", -1)])]),
			i[54] ||= B("small", { class: "notes" }, "0 表示跟随酒馆宽度比例始终铺满可用空间。", -1),
			i[55] ||= B("hr", null, null, -1),
			i[56] ||= B("h4", null, "输入框设置", -1),
			B("label", xu, [L(B("input", {
				id: "th_modern_floating_input",
				"onUpdate:modelValue": i[9] ||= (e) => F(t).settings.floatingChatInput = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.floatingChatInput]]), i[36] ||= B("span", null, "悬浮输入框", -1)]),
			i[57] ||= B("small", { class: "notes" }, "开启时输入框以毛玻璃胶囊形态悬浮于聊天区上方；关闭时与原版 SillyTavern 一样固定置底铺满。", -1),
			B("label", Su, [L(B("input", {
				id: "th_modern_single_line_input",
				"onUpdate:modelValue": i[10] ||= (e) => F(t).settings.singleLineChatInput = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.singleLineChatInput]]), i[37] ||= B("span", null, "单行输入框", -1)]),
			i[58] ||= B("small", { class: "notes" }, "开启后输入框采用紧凑单行排版（发送与操作按钮置于输入框两侧）；关闭时保持双行排版（上方输入文本、下方操作按钮）。", -1),
			B("div", { class: k({ "is-disabled": !F(t).settings.floatingChatInput }) }, [
				B("div", Cu, [i[38] ||= B("span", null, "底部留白边距", -1), B("div", wu, [B("span", Tu, Te(F(t).settings.inputBottomGap) + " px", 1)])]),
				B("div", Eu, [B("div", Du, [L(B("input", {
					"aria-label": "底部留白边距滑块",
					"onUpdate:modelValue": i[11] ||= (e) => F(t).settings.inputBottomGap = e,
					type: "range",
					class: "range_slider",
					min: F(0),
					max: F(120),
					step: "1",
					disabled: !F(t).settings.floatingChatInput
				}, null, 8, Ou), [[
					Eo,
					F(t).settings.inputBottomGap,
					void 0,
					{ number: !0 }
				]])]), B("div", ku, [B("input", {
					"aria-label": "底部留白边距数值",
					value: F(t).settings.inputBottomGap,
					class: "text_pole width60px text-center",
					type: "number",
					min: F(0),
					max: F(120),
					step: "1",
					disabled: !F(t).settings.floatingChatInput,
					onChange: i[12] ||= (e) => n(e, "inputBottomGap", F(0), F(120)),
					onBlur: i[13] ||= (e) => n(e, "inputBottomGap", F(0), F(120))
				}, null, 40, Au)])]),
				B("small", ju, "调整悬浮输入框与窗口底边的间距（" + Te(F(t).settings.inputBottomGap) + " px）。", 1),
				B("div", Mu, [i[39] ||= B("span", null, "两侧留白边距", -1), B("div", Nu, [B("span", Pu, Te(F(t).settings.inputSideGap) + " px", 1)])]),
				B("div", Fu, [B("div", Iu, [L(B("input", {
					"aria-label": "两侧留白边距滑块",
					"onUpdate:modelValue": i[14] ||= (e) => F(t).settings.inputSideGap = e,
					type: "range",
					class: "range_slider",
					min: F(0),
					max: F(80),
					step: "1",
					disabled: !F(t).settings.floatingChatInput
				}, null, 8, Lu), [[
					Eo,
					F(t).settings.inputSideGap,
					void 0,
					{ number: !0 }
				]])]), B("div", Ru, [B("input", {
					"aria-label": "两侧留白边距数值",
					value: F(t).settings.inputSideGap,
					class: "text_pole width60px text-center",
					type: "number",
					min: F(0),
					max: F(80),
					step: "1",
					disabled: !F(t).settings.floatingChatInput,
					onChange: i[15] ||= (e) => n(e, "inputSideGap", F(0), F(80)),
					onBlur: i[16] ||= (e) => n(e, "inputSideGap", F(0), F(80))
				}, null, 40, zu)])]),
				B("small", Bu, "调整悬浮输入框左右两侧的留白边距（" + Te(F(t).settings.inputSideGap) + " px）。", 1)
			], 2),
			i[59] ||= B("hr", null, null, -1),
			i[60] ||= B("h4", null, "增强子模块", -1),
			B("label", Vu, [L(B("input", {
				id: "th_modern_wi_editor",
				"onUpdate:modelValue": i[17] ||= (e) => F(t).settings.modernWorldInfoEditor = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.modernWorldInfoEditor]]), i[40] ||= B("span", null, "现代世界书管理", -1)]),
			i[61] ||= B("small", { class: "notes" }, "优化世界书条目卡片瀑布流与条目编辑网格", -1),
			B("label", {
				class: k(["checkbox_label", { "is-disabled": !F(t).settings.modernWorldInfoEditor }]),
				for: "th_modern_wi_select"
			}, [L(B("input", {
				id: "th_modern_wi_select",
				"onUpdate:modelValue": i[18] ||= (e) => F(t).settings.modernWorldSelect = e,
				type: "checkbox",
				disabled: !F(t).settings.modernWorldInfoEditor
			}, null, 8, Hu), [[Do, F(t).settings.modernWorldSelect]]), i[41] ||= B("span", null, "现代世界书选择器", -1)], 2),
			i[62] ||= B("small", { class: "notes" }, "多端卡片式世界书下拉选择面板与收藏置顶", -1),
			B("label", Uu, [L(B("input", {
				id: "th_modern_cm",
				"onUpdate:modelValue": i[19] ||= (e) => F(t).settings.modernCharacterManagement = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.modernCharacterManagement]]), i[42] ||= B("span", null, "现代角色管理界面", -1)]),
			i[63] ||= B("small", { class: "notes" }, "美化角色卡片列表、头部操作栏与角色编辑抽屉", -1),
			B("label", Wu, [L(B("input", {
				id: "th_modern_persona",
				"onUpdate:modelValue": i[20] ||= (e) => F(t).settings.modernPersonaManagement = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.modernPersonaManagement]]), i[43] ||= B("span", null, "现代用户设定界面", -1)]),
			i[64] ||= B("small", { class: "notes" }, "优化人设卡片、选中状态、操作按钮与描述表单", -1),
			B("label", Gu, [L(B("input", {
				id: "th_modern_preset_editor",
				"onUpdate:modelValue": i[21] ||= (e) => F(t).settings.modernPresetEditor = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.modernPresetEditor]]), i[44] ||= B("span", null, "现代化预设编辑器", -1)]),
			i[65] ||= B("small", { class: "notes" }, "优化预设提示词顺序列表、支持多选拖拽、分组折叠与单选互斥（默认关闭）", -1),
			B("label", Ku, [L(B("input", {
				id: "th_modern_ext_settings",
				"onUpdate:modelValue": i[22] ||= (e) => F(t).settings.modernExtensionSettings = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.modernExtensionSettings]]), i[45] ||= B("span", null, "现代扩展设置抽屉", -1)]),
			i[66] ||= B("small", { class: "notes" }, "将酒馆扩展设置抽屉重排为侧边栏导航与卡片分栏体验，深度兼容菜单精简器等扩展", -1),
			i[67] ||= B("hr", null, null, -1),
			i[68] ||= B("h4", null, "视觉与性能", -1),
			B("label", qu, [L(B("input", {
				id: "th_modern_reduce_motion",
				"onUpdate:modelValue": i[23] ||= (e) => F(t).settings.reduceMotion = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.reduceMotion]]), i[46] ||= B("span", null, "减弱动态效果", -1)]),
			i[69] ||= B("small", { class: "notes" }, "最小化过渡与缩放动画，降低能耗并提升响应", -1),
			B("label", Ju, [L(B("input", {
				id: "th_modern_reduce_effects",
				"onUpdate:modelValue": i[24] ||= (e) => F(t).settings.reduceAdvancedEffects = e,
				type: "checkbox"
			}, null, 512), [[Do, F(t).settings.reduceAdvancedEffects]]), i[47] ||= B("span", null, "精简高级特效", -1)]),
			i[70] ||= B("small", { class: "notes" }, "关闭深度阴影与高强度发光滤镜", -1),
			i[71] ||= B("hr", null, null, -1),
			B("div", { class: "flex-container justifyEnd m-t-1" }, [B("button", {
				type: "button",
				class: "menu_button menu_button_icon reset-button",
				title: "重置现代化界面设置",
				onClick: r
			}, [...i[48] ||= [B("i", { class: "fa-solid fa-rotate-left" }, null, -1), B("span", null, "恢复默认设置", -1)]])])
		])]));
	}
}), [["__scopeId", "data-v-54a6b08c"]]), Xu = "th-modern-panel-root";
function Zu(e) {
	$(`.${Xu}`).remove();
	let t = !1, n, r = document.getElementById("modern-ui-reborn_container"), i = !1, a = () => {
		if (t || n) return;
		let a = document.getElementById("extensions_settings");
		a && (n = Lo(Yu).use(e), r ? (r.classList.add(Xu), $(r).empty()) : (r = $("<div>").attr("id", "modern-ui-reborn_container").addClass(Xu).appendTo(a)[0], i = !0), n.mount(r));
	};
	a();
	let o;
	return n || (o = new MutationObserver(() => {
		document.getElementById("extensions_settings") && (o?.disconnect(), o = void 0, a());
	}), o.observe(document.body, {
		childList: !0,
		subtree: !0
	})), { destroy: () => {
		t = !0, o?.disconnect(), n?.unmount(), i && r ? $(r).remove() : r && $(r).empty().removeClass(Xu);
	} };
}
// src/mobile-world-select-module.ts
var Qu = "(min-width: 1200px)", $u = "(max-width: 560px)", ed = "th-modern-mobile-world-source", td = "th-modern-mobile-world-source-native", nd = "th-modern-mobile-world-select2-source", rd = "th-modern-mobile-world-control", id = "th-modern-mobile-world-parked-anchor", ad = "th-modern-mobile-world-picker", od = "th-modern-world-select-custom", sd = "th_modern_world_book_favorites", cd = 3e4, ld = 90, ud = [120, 260], dd = 52, fd = 128, pd = 4, md = [
	{
		key: "global",
		selector: "#world_info",
		title: "启用全局世界书",
		placeholder: "尚未启用世界书",
		multiple: !0
	},
	{
		key: "editor",
		selector: "#world_editor_select",
		title: "选择要编辑的世界书",
		placeholder: "选择一个世界书",
		multiple: !1
	},
	{
		key: "character-primary",
		selector: ".character_world_info_selector",
		title: "绑定主要世界书",
		placeholder: "未绑定主要世界书",
		multiple: !1
	},
	{
		key: "character-additional",
		selector: ".character_extra_world_info_selector",
		title: "绑定附加世界书",
		placeholder: "尚未绑定附加世界书",
		multiple: !0
	},
	{
		key: "persona",
		selector: ".persona_world_info_selector",
		title: "绑定人设世界书",
		placeholder: "未绑定人设世界书",
		multiple: !1
	}
], hd = {
	all: "全部",
	enabled: "已启用",
	favorites: "收藏"
};
function Y(e, t, n) {
	let r = e.createElement(t);
	return n && (r.className = n), r;
}
function gd(e, t) {
	let n = Y(e, "i", t);
	return n.setAttribute("aria-hidden", "true"), n;
}
function _d(e) {
	return e.normalize("NFKC").toLocaleLowerCase().trim();
}
function vd(e) {
	return Array.isArray(e) ? Array.from(new Set(e.filter((e) => typeof e == "string").map((e) => e.trim()).filter(Boolean))) : [];
}
function yd(e) {
	let t = e;
	return t ? typeof t.closest == "function" ? t : t.nodeType === 3 ? t.parentElement ?? null : null : null;
}
function bd(e) {
	return !!(e && typeof e == "object" && e.nodeType === 1);
}
function xd(e) {
	let t = e.closest("#WorldInfo");
	return !(!t || t.classList.contains("openDrawer"));
}
var Sd = class {
	document;
	window;
	options;
	panelObserver;
	documentObserver;
	controllers = [];
	parkedAnchors = /* @__PURE__ */ new Map();
	openVerifyTimers = [];
	observedWorldInfo = null;
	lastTabs = /* @__PURE__ */ new Map();
	favorites = /* @__PURE__ */ new Set();
	enabled;
	picker;
	pendingRename;
	controllerRefreshFrame = 0;
	missingControlNotified = !1;
	variableWriteErrorNotified = !1;
	constructor(e) {
		this.options = e, this.enabled = e.enabled, this.document = H(), this.window = U(), this.panelObserver = new this.window.MutationObserver(() => {
			this.document.querySelector("#WorldInfo.openDrawer") ? (this.scheduleControllerRefresh(), this.scheduleOpenPanelVerification()) : (this.clearOpenVerifyTimers(), this.closePicker(), this.unmountClosedWorldInfoControllers());
		});
		let t = `#WorldInfo, .${rd}, .select2-container, ${md.map((e) => e.selector).join(", ")}`, n = (e) => !bd(e) || e.classList.contains(id) ? !1 : e.matches(t) ? !0 : e.firstElementChild !== null && e.querySelector(t) !== null;
		this.documentObserver = new this.window.MutationObserver((e) => {
			for (let t of e) if (!(t.target instanceof this.window.Element && t.target.closest("#chat, #toast-container"))) {
				for (let e of t.addedNodes) if (n(e)) {
					this.scheduleControllerRefresh();
					return;
				}
				for (let e of t.removedNodes) if (n(e)) {
					this.scheduleControllerRefresh();
					return;
				}
			}
		});
	}
	mount() {
		this.documentObserver.observe(this.document.body, {
			childList: !0,
			subtree: !0
		}), this.document.addEventListener("click", this.captureRenameIntent, !0), this.favorites = this.readFavorites(), this.applyEnabledState();
	}
	destroy() {
		this.panelObserver.disconnect(), this.documentObserver.disconnect(), this.clearOpenVerifyTimers(), this.controllerRefreshFrame &&= (this.window.cancelAnimationFrame(this.controllerRefreshFrame), 0), this.document.removeEventListener("click", this.captureRenameIntent, !0), this.clearRenameIntent(), this.closePicker(), this.unmountControllers(), this.clearAllParkedAnchors(), this.document.querySelector("#WorldInfo")?.classList.remove(od);
	}
	setEnabled(e) {
		this.enabled === e || (this.enabled = e, this.closePicker()), this.applyEnabledState();
	}
	requestEnabledChange(e) {
		this.setEnabled(e), this.options.onEnabledChange(e);
	}
	openPicker(e) {
		this.enabled && (this.closePicker(), this.refreshFavoritesAndCleanInvalid(), this.picker = new wd(this, e, () => {
			this.picker = void 0;
		}), this.picker.mount());
	}
	closePicker() {
		this.picker?.destroy(), this.picker = void 0;
	}
	isPickerFor(e) {
		return this.picker?.belongsTo(e) ?? !1;
	}
	notifySourceChanged(e) {
		this.tryMigrateRenamedFavorite(), e.syncTrigger(), this.picker?.belongsTo(e) && this.picker.refreshFromSource();
	}
	getInitialTab(e) {
		let t = this.lastTabs.get(e.config.key);
		return t && (e.config.multiple || t !== "enabled") ? t : "all";
	}
	rememberTab(e, t) {
		this.lastTabs.set(e.config.key, t);
	}
	getFavorites() {
		return new Set(this.favorites);
	}
	isFavorite(e) {
		return this.favorites.has(e);
	}
	toggleFavorite(e) {
		if (!e) return !1;
		let t = !this.favorites.has(e);
		return t ? this.favorites.add(e) : this.favorites.delete(e), this.writeFavorites(), t;
	}
	applyEnabledState() {
		let e = this.document.querySelector("#WorldInfo"), t = this.enabled && !!e?.classList.contains("openDrawer");
		if (e && e.classList.contains(od) !== t && e.classList.toggle(od, t), !this.enabled) this.clearOpenVerifyTimers(), this.unmountControllers(), this.clearAllParkedAnchors();
		else {
			this.mountControllers();
			for (let e of this.controllers) e.setNativeMode(!1);
		}
	}
	mountControllers() {
		if (!this.enabled) return;
		let e = this.document.querySelector("#WorldInfo");
		e !== this.observedWorldInfo && (this.clearOpenVerifyTimers(), this.closePicker(), this.panelObserver.disconnect(), this.observedWorldInfo = e, e && this.panelObserver.observe(e, {
			attributes: !0,
			attributeFilter: ["class"]
		}));
		let t = !!e?.classList.contains("openDrawer");
		for (let e = this.controllers.length - 1; e >= 0; --e) {
			let t = this.controllers[e];
			if (t.source.isConnected && !xd(t.source)) {
				t.syncSelect2Container(), this.clearParkedAnchors(t.config.key);
				continue;
			}
			this.isPickerFor(t) && this.closePicker();
			let n = t.destroy({ preserveConnectedAnchor: !t.source.isConnected });
			n && this.trackParkedAnchor(t.config.key, n), this.controllers.splice(e, 1);
		}
		for (let e of md) for (let t of this.document.querySelectorAll(e.selector)) {
			if (t.closest(".template_element") || xd(t) || this.controllers.some((e) => e.source === t)) continue;
			let n = new Cd(this, t, e);
			n.mount(), n.setNativeMode(!this.enabled), this.controllers.push(n), this.clearParkedAnchors(e.key);
		}
		for (let e of this.document.querySelectorAll(`.${ed}`)) {
			if (e.closest(".template_element") || this.controllers.some((t) => t.source === e)) continue;
			e.classList.remove(ed);
			let t = e.nextElementSibling;
			for (; t && (t.classList.contains(rd) || t.classList.contains(id));) t = t.nextElementSibling;
			t?.classList.contains(nd) && t.classList.remove(nd), this.missingControlNotified || (this.missingControlNotified = !0, console.warn("[现代化界面] 世界书选择器控件缺失，已回退为原生下拉。", e.id || e.className));
		}
		for (let e of this.controllers) e.ensureSurfaceCustomClass();
		e && e.classList.contains(od) !== t && e.classList.toggle(od, t);
	}
	unmountClosedWorldInfoControllers() {
		let e = this.document.querySelector("#WorldInfo");
		e && !e.classList.contains("openDrawer") && e.classList.contains(od) && e.classList.remove(od);
		for (let e = this.controllers.length - 1; e >= 0; --e) {
			let t = this.controllers[e];
			if (!(t.source.isConnected ? xd(t.source) : t.belongsToWorldInfo())) continue;
			this.isPickerFor(t) && this.closePicker();
			let n = t.destroy({ preserveConnectedAnchor: !t.source.isConnected });
			n && this.trackParkedAnchor(t.config.key, n), this.controllers.splice(e, 1);
		}
	}
	scheduleOpenPanelVerification() {
		this.clearOpenVerifyTimers();
		for (let e of ud) {
			let t = this.window.setTimeout(() => {
				this.openVerifyTimers = this.openVerifyTimers.filter((e) => e !== t), this.enabled && this.document.querySelector("#WorldInfo.openDrawer") && this.needsWorldInfoControllerHeal() && this.mountControllers();
			}, e);
			this.openVerifyTimers.push(t);
		}
	}
	clearOpenVerifyTimers() {
		for (let e of this.openVerifyTimers) this.window.clearTimeout(e);
		this.openVerifyTimers = [];
	}
	needsWorldInfoControllerHeal() {
		let e = this.document.querySelector("#WorldInfo.openDrawer");
		if (!e) return !1;
		if (!e.classList.contains(od)) return !0;
		for (let t of md) for (let n of e.querySelectorAll(t.selector)) {
			if (n.closest(".template_element")) continue;
			let e = this.controllers.find((e) => e.source === n);
			if (!e || !e.isHealthy()) return !0;
		}
		return !1;
	}
	trackParkedAnchor(e, t) {
		let n = this.parkedAnchors.get(e);
		n || (n = /* @__PURE__ */ new Set(), this.parkedAnchors.set(e, n)), n.add(t);
	}
	clearParkedAnchors(e) {
		let t = this.parkedAnchors.get(e);
		if (t) {
			for (let e of t) e.remove();
			t.clear(), this.parkedAnchors.delete(e);
		}
	}
	clearAllParkedAnchors() {
		for (let e of this.parkedAnchors.values()) for (let t of e) t.remove();
		this.parkedAnchors.clear();
	}
	unmountControllers() {
		for (; this.controllers.length > 0;) this.controllers.pop()?.destroy();
	}
	getAvailableWorldNames() {
		return new Set(this.controllers.flatMap((e) => e.getOptions().map((e) => e.favoriteKey).filter(Boolean)));
	}
	readFavorites() {
		try {
			let e = U().extension_settings?.modern_ui;
			if (e && Array.isArray(e[sd])) return new Set(vd(e[sd]));
		} catch (e) {
			console.warn("[现代化界面] 从 extension_settings 读取世界书收藏失败，尝试回退到本地存储。", e);
		}
		try {
			let e = U().localStorage?.getItem(sd);
			return new Set(vd(e ? JSON.parse(e) : []));
		} catch (e) {
			return console.warn("[现代化界面] 从 localStorage 读取世界书收藏失败。", e), /* @__PURE__ */ new Set();
		}
	}
	writeFavorites() {
		let e = [...this.favorites], t = U(), n = !1, r = !1;
		try {
			let r = t.extension_settings?.modern_ui;
			r && (r[sd] = e, typeof t.saveSettingsDebounced == "function" && t.saveSettingsDebounced(), n = !0);
		} catch (e) {
			console.warn("[现代化界面] 写入 extension_settings 世界书收藏失败。", e);
		}
		try {
			t.localStorage?.setItem(sd, JSON.stringify(e)), r = !0;
		} catch (e) {
			console.warn("[现代化界面] 写入 localStorage 世界书收藏失败。", e);
		}
		n || r ? this.variableWriteErrorNotified = !1 : (console.error("[现代化界面] 写入世界书收藏失败：所有存储通道均不可用。"), this.variableWriteErrorNotified ||= (t.toastr?.error?.("世界书收藏保存失败，请稍后重试", "现代化界面"), !0));
	}
	refreshFavoritesAndCleanInvalid() {
		this.favorites = this.readFavorites();
	}
	migrateFavorite(e, t) {
		this.favorites.has(e) && t && e !== t && (this.favorites.delete(e), this.favorites.add(t), this.writeFavorites());
	}
	tryMigrateRenamedFavorite() {
		if (!this.pendingRename) return;
		let e = this.getAvailableWorldNames(), t = this.document.querySelector("#world_editor_select")?.selectedOptions[0]?.label.trim() ?? "";
		!e.has(this.pendingRename.oldName) && t && e.has(t) && (this.migrateFavorite(this.pendingRename.oldName, t), this.clearRenameIntent());
	}
	clearRenameIntent() {
		this.pendingRename &&= (this.window.clearTimeout(this.pendingRename.timeout), void 0);
	}
	captureRenameIntent = (e) => {
		if (!yd(e.target)?.closest("#world_popup_name_button")) return;
		let t = this.document.querySelector("#world_editor_select")?.selectedOptions[0]?.label.trim() ?? "";
		if (!t) return;
		this.clearRenameIntent();
		let n = this.window.setTimeout(() => this.clearRenameIntent(), cd);
		this.pendingRename = {
			oldName: t,
			timeout: n
		};
	};
	scheduleControllerRefresh = () => {
		this.controllerRefreshFrame ||= this.window.requestAnimationFrame(() => {
			this.controllerRefreshFrame = 0, this.mountControllers();
		});
	};
}, Cd = class {
	config;
	document;
	source;
	window;
	manager;
	namespace;
	observer;
	surface;
	wrapper;
	trigger;
	primaryText;
	secondaryText;
	countBadge;
	nativeReturn;
	select2Container;
	$source;
	nativeChangeHandler;
	syncFrame = 0;
	nativeMode = !1;
	belongsToWorldInfoPanel = !1;
	nativeSourceAttributes;
	constructor(e, t, n) {
		this.manager = e, this.source = t, this.config = n, this.document = t.ownerDocument, this.window = this.document.defaultView ?? U(), this.namespace = `.thModernWorldSelect_${t.id || n.key}`;
	}
	mount() {
		if (this.wrapper) return;
		this.belongsToWorldInfoPanel = !!this.source.closest("#WorldInfo") || this.config.key === "global" || this.config.key === "editor", this.source.classList.add(ed), this.surface = this.source.closest("#WorldInfo, .character_world, .persona_world") ?? this.source.parentElement ?? void 0, this.select2Container = this.findSelect2Container(), this.select2Container?.classList.add(nd);
		let e = Y(this.document, "div", rd);
		e.dataset.source = this.source.id || this.config.key;
		let t = Y(this.document, "button", "menu_button th-modern-mobile-world-trigger");
		t.type = "button", t.setAttribute("aria-haspopup", "dialog"), t.setAttribute("aria-expanded", "false"), t.append(gd(this.document, this.config.multiple ? "fa-solid fa-layer-group" : "fa-solid fa-book-open"));
		let n = Y(this.document, "span", "th-modern-mobile-world-trigger-text"), r = Y(this.document, "span", "th-modern-mobile-world-trigger-primary"), i = Y(this.document, "span", "th-modern-mobile-world-trigger-secondary");
		n.append(r, i);
		let a = Y(this.document, "span", "th-modern-mobile-world-trigger-count");
		t.append(n, a, gd(this.document, "fa-solid fa-chevron-down th-modern-mobile-world-trigger-chevron"));
		let o = Y(this.document, "button", "menu_button menu_button_icon th-modern-mobile-world-native-return");
		o.type = "button", o.title = "使用现代世界书选择器", o.append(gd(this.document, "fa-solid fa-list-check"), Y(this.document, "span")), o.lastElementChild.textContent = "现代选择", t.addEventListener("click", this.openPicker), o.addEventListener("click", this.returnToCustomMode), e.append(t, o), (this.select2Container ?? this.source).insertAdjacentElement("afterend", e), this.wrapper = e, this.trigger = t, this.primaryText = r, this.secondaryText = i, this.countBadge = a, this.nativeReturn = o, typeof this.window.$ == "function" ? (this.$source = this.window.$(this.source), this.$source.on(`change${this.namespace}`, this.onSourceChange)) : (this.nativeChangeHandler = this.onSourceChange, this.source.addEventListener("change", this.nativeChangeHandler)), this.observer = new this.window.MutationObserver(this.scheduleSync), this.observer.observe(this.source, {
			attributes: !0,
			attributeFilter: [
				"disabled",
				"label",
				"selected",
				"value"
			],
			characterData: !0,
			childList: !0,
			subtree: !0
		}), this.syncTrigger();
	}
	destroy(e) {
		this.syncFrame &&= (this.window.cancelAnimationFrame(this.syncFrame), 0), this.observer?.disconnect(), this.observer = void 0, this.$source?.off(`change${this.namespace}`, this.onSourceChange), this.$source = void 0, this.nativeChangeHandler &&= (this.source.removeEventListener("change", this.nativeChangeHandler), void 0), this.trigger?.removeEventListener("click", this.openPicker), this.nativeReturn?.removeEventListener("click", this.returnToCustomMode);
		let t;
		if (e?.preserveConnectedAnchor && this.wrapper?.isConnected) {
			let e = this.wrapper;
			e.replaceChildren(), e.className = id, e.removeAttribute("data-source"), e.hidden = !0, e.setAttribute("aria-hidden", "true"), t = e;
		} else this.wrapper?.remove();
		return this.wrapper = void 0, this.trigger = void 0, this.primaryText = void 0, this.secondaryText = void 0, this.countBadge = void 0, this.nativeReturn = void 0, this.restoreNativeSourceAttributes(), this.source.classList.remove(ed, td), this.select2Container?.classList.remove(nd), this.select2Container = void 0, this.surface?.classList.remove(od), this.surface = void 0, this.nativeMode = !1, t;
	}
	belongsToWorldInfo() {
		return this.belongsToWorldInfoPanel;
	}
	ensureSurfaceCustomClass() {
		this.nativeMode || !this.surface || this.surface.id === "WorldInfo" && !this.surface.classList.contains("openDrawer") || this.surface.classList.contains(od) || this.surface.classList.add(od);
	}
	isHealthy() {
		if (!this.source.isConnected || !this.wrapper?.isConnected || this.wrapper.hidden || !this.source.classList.contains(ed)) return !1;
		let e = this.findSelect2Container();
		return e !== this.select2Container || e && !e.classList.contains(nd) ? !1 : (e ?? this.source).nextElementSibling === this.wrapper;
	}
	getOptions() {
		let e = Array.from(this.source.options).map((e, t) => {
			let n = String(e.label || e.textContent || e.value).trim();
			return {
				disabled: e.matches(":disabled"),
				element: e,
				favoriteKey: e.value ? n : "",
				label: n,
				searchText: _d(n),
				selected: e.selected,
				sourceIndex: t,
				value: e.value
			};
		});
		if (!this.config.multiple) return e;
		let t = e.filter((e) => e.value !== "");
		return t.length > 0 ? t : e;
	}
	getSelectedValues() {
		return new Set(Array.from(this.source.selectedOptions).map((e) => e.value).filter((e) => !this.config.multiple || e !== ""));
	}
	getTriggerRect() {
		return this.trigger?.getBoundingClientRect();
	}
	commit(e) {
		let t = !1;
		if (this.config.multiple) for (let n of Array.from(this.source.options)) {
			let r = n.value !== "" && e.has(n.value);
			n.selected !== r && (n.selected = r, t = !0);
		}
		else {
			let n = e.values().next().value ?? "";
			t = this.source.value !== n, this.source.value = n;
		}
		t ? this.triggerSourceChange() : this.syncTrigger();
	}
	setNativeMode(e) {
		this.nativeMode = e;
		let t = e && !this.select2Container;
		t ? (this.nativeSourceAttributes ??= {
			tabIndex: this.source.getAttribute("tabindex"),
			ariaHidden: this.source.getAttribute("aria-hidden")
		}, this.source.removeAttribute("tabindex"), this.source.removeAttribute("aria-hidden")) : this.restoreNativeSourceAttributes(), this.surface?.classList.toggle(od, !e), this.source.classList.toggle(td, t), this.wrapper?.classList.toggle("is-native", e), this.syncTrigger();
	}
	restoreNativeSourceAttributes() {
		if (this.nativeSourceAttributes) {
			for (let [e, t] of [["tabindex", this.nativeSourceAttributes.tabIndex], ["aria-hidden", this.nativeSourceAttributes.ariaHidden]]) t === null ? this.source.removeAttribute(e) : this.source.setAttribute(e, t);
			this.nativeSourceAttributes = void 0;
		}
	}
	syncSelect2Container() {
		if (typeof this.source.closest == "function") {
			let e = this.source.closest("#WorldInfo, .character_world, .persona_world") ?? this.source.parentElement ?? void 0;
			e && e !== this.surface && (this.surface = e), this.source.classList.contains(ed) || this.source.classList.add(ed);
		}
		let e = this.findSelect2Container(), t = e !== this.select2Container;
		t ? (this.select2Container?.classList.remove(nd), this.select2Container = e, this.select2Container?.classList.add(nd)) : this.select2Container?.classList.contains?.(nd) === !1 && this.select2Container.classList.add(nd);
		let n = this.select2Container ?? this.source;
		this.wrapper && n.nextElementSibling !== this.wrapper && n.insertAdjacentElement("afterend", this.wrapper), t && this.setNativeMode(this.nativeMode);
	}
	syncTrigger() {
		if (!this.trigger || !this.primaryText || !this.secondaryText || !this.countBadge) return;
		let e = this.getOptions(), t = this.getSelectedValues(), n = e.filter((e) => t.has(e.value)), r = e.filter((e) => !e.disabled);
		if (this.trigger.disabled = this.source.matches(":disabled") || r.length === 0, this.trigger.setAttribute("aria-expanded", String(this.manager.isPickerFor(this))), this.config.multiple) this.primaryText.textContent = n.length > 0 ? `${n.length} 本已启用` : this.config.placeholder, this.secondaryText.textContent = n.length > 0 ? `${n.slice(0, 2).map((e) => e.label).join("、")}${n.length > 2 ? ` 等 ${n.length} 本` : ""}` : "", this.secondaryText.hidden = n.length === 0, this.countBadge.textContent = String(n.length), this.countBadge.hidden = n.length === 0;
		else {
			let e = n[0];
			this.primaryText.textContent = e?.value ? e.label : this.config.placeholder, this.secondaryText.textContent = "", this.secondaryText.hidden = !0, this.countBadge.hidden = !0;
		}
		this.trigger.title = `${this.config.title}：${this.primaryText.textContent}`, this.wrapper?.classList.toggle("is-native", this.nativeMode);
	}
	findSelect2Container() {
		let e = this.source.nextElementSibling;
		for (; e && (e.classList.contains(rd) || e.classList.contains(id));) e = e.nextElementSibling;
		return bd(e) && e.classList.contains("select2-container") ? e : void 0;
	}
	triggerSourceChange() {
		typeof this.window.$ == "function" ? this.window.$(this.source).trigger("change") : this.source.dispatchEvent(new this.window.Event("change", { bubbles: !0 }));
	}
	openPicker = () => {
		this.source.matches(":disabled") || this.manager.openPicker(this);
	};
	returnToCustomMode = () => {
		this.manager.requestEnabledChange(!0);
	};
	onSourceChange = () => {
		this.manager.notifySourceChanged(this);
	};
	scheduleSync = () => {
		this.syncFrame ||= this.window.requestAnimationFrame(() => {
			this.syncFrame = 0, this.manager.notifySourceChanged(this);
		});
	};
}, wd = class {
	manager;
	controller;
	document;
	window;
	onDestroy;
	options = [];
	filteredOptions = [];
	selectedValues = /* @__PURE__ */ new Set();
	enabledSnapshot = /* @__PURE__ */ new Set();
	favoriteSnapshot = /* @__PURE__ */ new Set();
	activeTab;
	layout = "phone";
	overlay;
	sheet;
	tabs;
	searchInput;
	clearSearchButton;
	resultStatus;
	viewport;
	rows;
	emptyState;
	emptyStateText;
	rowPool = [];
	rowStart = 0;
	rowEnd = 0;
	scrollFrame = 0;
	previousFocus;
	searchTimer = 0;
	query = "";
	destroyed = !1;
	constructor(e, t, n) {
		this.manager = e, this.controller = t, this.document = t.document, this.window = t.window, this.onDestroy = n, this.activeTab = e.getInitialTab(t);
	}
	belongsTo(e) {
		return this.controller === e;
	}
	mount() {
		this.previousFocus = this.document.activeElement, this.options = this.controller.getOptions(), this.selectedValues = this.controller.getSelectedValues(), this.enabledSnapshot = new Set(this.options.filter((e) => e.selected).map((e) => e.favoriteKey)), this.favoriteSnapshot = this.manager.getFavorites();
		let e = Y(this.document, "dialog", ad), t = `th-modern-mobile-world-picker-title-${this.controller.source.id}`;
		e.setAttribute("role", "dialog"), e.setAttribute("aria-labelledby", t), e.tabIndex = -1;
		let n = Y(this.document, "section", "th-modern-mobile-world-picker-sheet"), r = Y(this.document, "span", "th-modern-mobile-world-picker-handle");
		r.setAttribute("aria-hidden", "true");
		let i = Y(this.document, "header", "th-modern-mobile-world-picker-header"), a = Y(this.document, "div", "th-modern-mobile-world-picker-heading"), o = Y(this.document, "strong");
		o.id = t, o.textContent = this.controller.config.title, a.append(o);
		let s = Y(this.document, "div", "th-modern-mobile-world-picker-header-actions"), c = Y(this.document, "button", "menu_button th-modern-mobile-world-picker-close");
		c.type = "button", c.title = "关闭世界书选择", c.setAttribute("aria-label", "关闭世界书选择"), c.append(gd(this.document, "fa-solid fa-xmark")), c.addEventListener("click", this.close), s.append(c), i.append(a, s);
		let l = Y(this.document, "nav", "th-modern-mobile-world-picker-tabs");
		l.setAttribute("role", "tablist"), l.setAttribute("aria-label", "世界书筛选"), l.addEventListener("click", this.onTabClick);
		let u = Y(this.document, "label", "th-modern-mobile-world-picker-search");
		u.append(gd(this.document, "fa-solid fa-magnifying-glass"));
		let d = Y(this.document, "input");
		d.type = "search", d.placeholder = "搜索世界书名称…", d.autocomplete = "off", d.spellcheck = !1, d.setAttribute("enterkeyhint", "search"), d.addEventListener("input", this.onSearchInput), d.addEventListener("keydown", this.onSearchKeyDown);
		let f = Y(this.document, "button", "th-modern-mobile-world-picker-search-clear");
		f.type = "button", f.title = "清空搜索", f.setAttribute("aria-label", "清空搜索"), f.append(gd(this.document, "fa-solid fa-circle-xmark")), f.addEventListener("click", this.clearSearch), u.append(d, f);
		let p = Y(this.document, "div", "th-modern-mobile-world-picker-status");
		p.setAttribute("aria-live", "polite");
		let m = Y(this.document, "div", "th-modern-mobile-world-picker-viewport");
		m.tabIndex = 0, m.setAttribute("role", "listbox"), this.controller.config.multiple && m.setAttribute("aria-multiselectable", "true");
		let h = Y(this.document, "div", "th-modern-mobile-world-picker-rows");
		h.style.setProperty("--th-modern-world-row-height", `${dd}px`), m.addEventListener("scroll", this.onViewportScroll, { passive: !0 });
		let g = Y(this.document, "div", "th-modern-mobile-world-picker-empty"), v = this.document.createTextNode("没有找到匹配的世界书");
		g.append(gd(this.document, "fa-regular fa-folder-open"), v), m.append(h, g), n.append(r, i, l, u, p, m), e.append(n), e.addEventListener("touchstart", this.stopDrawerAutoClose, { passive: !0 }), e.addEventListener("mousedown", this.stopDrawerAutoClose), e.addEventListener("click", this.onOverlayClick), e.addEventListener("keydown", this.onKeyDown), this.window.addEventListener("resize", this.syncLayout, { passive: !0 }), this.overlay = e, this.sheet = n, this.tabs = l, this.searchInput = d, this.clearSearchButton = f, this.resultStatus = p, this.viewport = m, this.rows = h, this.emptyState = g, this.emptyStateText = v, this.renderTabs(), this.filterOptions(), this.document.body.append(e), e.showModal(), this.syncLayout(), this.controller.syncTrigger(), this.window.requestAnimationFrame(() => {
			this.layout === "wide" ? this.searchInput?.focus({ preventScroll: !0 }) : e.focus({ preventScroll: !0 });
		});
	}
	destroy(e = !0) {
		this.destroyed || (this.destroyed = !0, this.searchTimer &&= (this.window.clearTimeout(this.searchTimer), 0), this.searchInput?.removeEventListener("input", this.onSearchInput), this.searchInput?.removeEventListener("keydown", this.onSearchKeyDown), this.clearSearchButton?.removeEventListener("click", this.clearSearch), this.tabs?.removeEventListener("click", this.onTabClick), this.viewport?.removeEventListener("scroll", this.onViewportScroll), this.scrollFrame && this.window.cancelAnimationFrame(this.scrollFrame), this.overlay?.removeEventListener("touchstart", this.stopDrawerAutoClose), this.overlay?.removeEventListener("mousedown", this.stopDrawerAutoClose), this.overlay?.removeEventListener("click", this.onOverlayClick), this.overlay?.removeEventListener("keydown", this.onKeyDown), this.window.removeEventListener("resize", this.syncLayout), this.overlay?.remove(), this.overlay = void 0, e && this.previousFocus?.isConnected && this.previousFocus.focus({ preventScroll: !0 }), this.onDestroy(), this.controller.syncTrigger());
	}
	refreshFromSource() {
		this.options = this.controller.getOptions(), this.selectedValues = this.controller.getSelectedValues();
		for (let e of this.options) e.selected && this.enabledSnapshot.add(e.favoriteKey);
		this.renderTabs(), this.filterOptions(!1);
	}
	getAvailableTabs() {
		return this.controller.config.multiple ? [
			"all",
			"enabled",
			"favorites"
		] : ["all", "favorites"];
	}
	renderTabs() {
		if (!this.tabs) return;
		let e = this.document.createDocumentFragment();
		for (let t of this.getAvailableTabs()) {
			let n = Y(this.document, "button", "th-modern-mobile-world-picker-tab");
			n.type = "button", n.dataset.tab = t, n.setAttribute("role", "tab"), n.setAttribute("aria-selected", String(this.activeTab === t)), n.classList.toggle("is-active", this.activeTab === t);
			let r = t === "all" ? this.options.filter((e) => e.value !== "").length : t === "enabled" ? this.selectedValues.size : this.options.filter((e) => this.manager.isFavorite(e.favoriteKey)).length;
			n.append(this.document.createTextNode(hd[t]), Y(this.document, "span")), n.lastElementChild.textContent = String(r), e.append(n);
		}
		this.tabs.replaceChildren(e);
	}
	filterOptions(e = !0) {
		let t = _d(this.query), n = this.options;
		this.activeTab === "enabled" ? n = n.filter((e) => this.enabledSnapshot.has(e.favoriteKey)) : this.activeTab === "favorites" && (n = n.filter((e) => this.favoriteSnapshot.has(e.favoriteKey))), this.filteredOptions = t ? n.filter((e) => e.searchText.includes(t)) : [...n], this.viewport && e && (this.viewport.scrollTop = 0), this.updateStatus(n.filter((e) => e.value !== "").length), this.renderRows(), this.sheet?.isConnected && this.syncLayout();
	}
	renderRows(e = !0) {
		if (!this.viewport || !this.rows || !this.emptyState) return;
		let t = this.filteredOptions.length, n = t > fd, r = 0, i = t;
		if (n) {
			let e = this.viewport.clientHeight || Math.min(this.window.innerHeight, 640), n = Math.min(this.viewport.scrollTop, Math.max(0, t * dd - e));
			r = Math.max(0, Math.floor(n / dd) - pd), i = Math.min(t, Math.ceil((n + e) / dd) + pd);
		}
		if (!e && r === this.rowStart && i === this.rowEnd) return;
		this.rowStart = r, this.rowEnd = i, this.emptyState.hidden = t > 0, this.rows.style.paddingTop = r ? `${r * dd}px` : "", this.rows.style.paddingBottom = i < t ? `${(t - i) * dd}px` : "";
		let a = this.document.activeElement, o = this.rowPool.find((e) => e.root.contains(a)), s = o?.option?.element;
		this.ensureRowPool(i - r);
		for (let e = 0; e < this.rowPool.length; e += 1) {
			let n = this.rowPool[e], a = r + e, o = a < i ? this.filteredOptions[a] : void 0;
			n.option = o, o ? (n.root.hidden = !1, n.root.setAttribute("aria-posinset", String(a + 1)), n.root.setAttribute("aria-setsize", String(t)), this.updatePooledRow(n, o)) : n.root.hidden = !0;
		}
		if (o && s && o.option?.element !== s) {
			let e = this.rowPool.find((e) => e.option?.element === s), t = a === o.favoriteButton ? e?.favoriteButton : e?.selectButton;
			(t && !t.disabled && !t.hidden ? t : this.viewport).focus({ preventScroll: !0 });
		}
	}
	onViewportScroll = () => {
		this.filteredOptions.length <= fd || this.scrollFrame || (this.scrollFrame = this.window.requestAnimationFrame(() => {
			this.scrollFrame = 0, this.renderRows(!1);
		}));
	};
	ensureRowPool(e) {
		if (!this.rows || this.rowPool.length >= e) return;
		let t = this.document.createDocumentFragment();
		for (; this.rowPool.length < e;) {
			let e = Y(this.document, "div", "th-modern-mobile-world-picker-row");
			e.setAttribute("role", "option");
			let n = Y(this.document, "button", "th-modern-mobile-world-picker-row-select");
			n.type = "button", n.addEventListener("click", this.onRowClick);
			let r = Y(this.document, "span", this.controller.config.multiple ? "th-modern-mobile-world-picker-checkbox" : "th-modern-mobile-world-picker-radio");
			r.append(gd(this.document, this.controller.config.multiple ? "fa-solid fa-check" : "fa-solid fa-circle"));
			let i = Y(this.document, "span", "th-modern-mobile-world-picker-row-label"), a = this.document.createTextNode("");
			i.append(a);
			let o = gd(this.document, "fa-solid fa-check th-modern-mobile-world-picker-row-check");
			o.hidden = !0, n.append(r, i, o);
			let s = Y(this.document, "button", "th-modern-mobile-world-picker-favorite");
			s.type = "button", s.addEventListener("click", this.onRowClick);
			let c = gd(this.document, "fa-solid fa-star"), l = gd(this.document, "fa-regular fa-star");
			c.hidden = !0, s.append(c, l), e.append(n, s), t.append(e), this.rowPool.push({
				favoriteButton: s,
				favoriteOffIcon: l,
				favoriteOnIcon: c,
				labelText: a,
				root: e,
				selectButton: n,
				selectedIcon: o
			});
		}
		this.rows.append(t);
	}
	updatePooledRow(e, t) {
		let n = this.selectedValues.has(t.value), r = this.manager.isFavorite(t.favoriteKey), i = t.value === "" ? "不选择世界书" : t.label || t.value;
		e.root.dataset.sourceIndex = String(t.sourceIndex), e.root.setAttribute("aria-selected", String(n)), e.root.dataset.favorite = String(r), e.root.classList.toggle("is-placeholder", t.value === ""), e.selectButton.disabled = t.disabled, e.selectButton.title = this.controller.config.multiple ? `${n ? "停用" : "启用"}世界书：${t.label}` : t.value === "" ? "取消选择世界书" : `选择世界书：${t.label}`, e.labelText.data = i, e.selectedIcon.hidden = !n, e.favoriteButton.hidden = !t.value, e.favoriteButton.setAttribute("aria-pressed", String(r)), e.favoriteButton.setAttribute("aria-label", `${r ? "取消收藏" : "收藏"}世界书：${t.label}`), e.favoriteButton.title = r ? "取消收藏" : "收藏", e.favoriteOnIcon.hidden = !r, e.favoriteOffIcon.hidden = r;
	}
	updateStatus(e) {
		if (this.resultStatus) {
			let t = this.query ? `找到 ${this.filteredOptions.filter((e) => e.value !== "").length} / ${e} 本` : `当前页签 ${e} 本`;
			this.resultStatus.textContent = this.controller.config.multiple ? `${t} · 已启用 ${this.selectedValues.size} 本 · 点击即生效` : `${t} · 点击即选择`;
		}
		this.clearSearchButton && (this.clearSearchButton.hidden = this.query.length === 0), this.emptyStateText && (this.emptyStateText.data = this.query ? "没有找到匹配的世界书" : this.activeTab === "favorites" ? "还没有收藏世界书" : this.activeTab === "enabled" ? "当前没有已启用的世界书" : "没有可选择的世界书");
	}
	getLayout() {
		return this.window.matchMedia(Qu).matches ? "wide" : this.window.matchMedia($u).matches ? "phone" : "narrow";
	}
	positionWideSheet() {
		if (!this.sheet) return;
		let e = Math.min(this.window.innerWidth, this.document.documentElement.clientWidth || this.window.innerWidth), t = Math.min(this.window.innerHeight, this.document.documentElement.clientHeight || this.window.innerHeight), n = this.controller.getTriggerRect();
		if (!n) return;
		let r = Math.min(560, e - 24);
		this.sheet.style.width = `${r}px`;
		let i = this.sheet.getBoundingClientRect().height - (this.viewport?.getBoundingClientRect().height ?? 0), a = Math.max(this.rows?.scrollHeight ?? 0, this.emptyState?.offsetHeight ?? 0), o = Math.min(640, Math.max(220, Math.ceil(i + a)), t - 24), s = Math.max(0, t - n.bottom - 8 - 12), c = Math.max(0, n.top - 8 - 12), l = s >= Math.min(420, o) || s >= c, u = Math.max(220, Math.min(o, l ? s : c)), d = Math.max(12, Math.min(n.left, e - r - 12)), f = l ? Math.min(t - u - 12, n.bottom + 8) : Math.max(12, n.top - 8 - u);
		this.sheet.style.left = `${d}px`, this.sheet.style.top = `${f}px`, this.sheet.style.width = `${r}px`, this.sheet.style.height = `${u}px`;
	}
	focusFilteredIndex(e) {
		if (!this.viewport || this.filteredOptions.length === 0) return;
		let t = Math.max(0, Math.min(e, this.filteredOptions.length - 1));
		if (this.filteredOptions.length > fd) {
			let e = t * dd, n = e + dd, { scrollTop: r, clientHeight: i } = this.viewport;
			e < r ? this.viewport.scrollTop = e : n > r + i && (this.viewport.scrollTop = n - i), this.renderRows(!1);
		}
		let n = this.rowPool[t - this.rowStart]?.selectButton;
		n?.focus({ preventScroll: !0 }), n?.scrollIntoView({ block: "nearest" });
	}
	syncLayout = () => {
		this.layout = this.getLayout(), this.overlay && this.sheet && (this.overlay.dataset.layout = this.layout, this.overlay.setAttribute("aria-modal", String(this.layout !== "wide")), this.sheet.removeAttribute("style"), this.layout === "wide" && this.positionWideSheet(), this.filteredOptions.length > fd && this.renderRows(!1));
	};
	onTabClick = (e) => {
		let t = (yd(e.target)?.closest(".th-modern-mobile-world-picker-tab"))?.dataset.tab;
		t && t !== this.activeTab && this.getAvailableTabs().includes(t) && (this.activeTab = t, this.manager.rememberTab(this.controller, t), this.renderTabs(), this.filterOptions());
	};
	onSearchInput = () => {
		this.searchTimer && this.window.clearTimeout(this.searchTimer), this.searchTimer = this.window.setTimeout(() => {
			this.searchTimer = 0, this.query = this.searchInput?.value ?? "", this.filterOptions();
		}, ld);
	};
	onSearchKeyDown = (e) => {
		e.key === "ArrowDown" && (e.preventDefault(), this.focusFilteredIndex(0));
	};
	clearSearch = () => {
		this.searchInput && (this.searchInput.value = "", this.query = "", this.filterOptions(), this.searchInput.focus({ preventScroll: !0 }));
	};
	onRowClick = (e) => {
		let t = yd(e.target), n = t?.closest(".th-modern-mobile-world-picker-row");
		if (!n) return;
		let r = Number(n.dataset.sourceIndex), i = this.options.find((e) => e.sourceIndex === r), a = this.controller.source;
		if (!i || !a.isConnected || a.matches(":disabled")) return;
		let o = this.controller.getOptions().find((e) => e.sourceIndex === r);
		if (o?.element !== i.element || o.value !== i.value || o.label !== i.label) this.refreshFromSource();
		else if (t?.closest(".th-modern-mobile-world-picker-favorite")) this.manager.toggleFavorite(i.favoriteKey) ? this.favoriteSnapshot.add(i.favoriteKey) : this.favoriteSnapshot.delete(i.favoriteKey), this.renderTabs(), this.filterOptions(!1);
		else if (t?.closest(".th-modern-mobile-world-picker-row-select") && !o.disabled) {
			if (this.controller.config.multiple) {
				if (!i.value) return;
				this.selectedValues = this.controller.getSelectedValues(), this.selectedValues.has(i.value) ? this.selectedValues.delete(i.value) : (this.selectedValues.add(i.value), this.enabledSnapshot.add(i.favoriteKey)), this.controller.commit(this.selectedValues), this.renderTabs(), this.renderRows();
			} else this.controller.commit(/* @__PURE__ */ new Set([i.value])), this.destroy();
		}
	};
	close = () => {
		this.destroy();
	};
	onOverlayClick = (e) => {
		e.target === this.overlay && this.close();
	};
	stopDrawerAutoClose = (e) => {
		e.stopPropagation();
	};
	onKeyDown = (e) => {
		if (e.key === "Escape") {
			e.preventDefault(), this.close();
			return;
		}
		if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
		let t = yd(e.target), n = t?.closest(".th-modern-mobile-world-picker-row");
		if (!n && t === this.viewport && this.filteredOptions.length > fd) {
			e.preventDefault(), this.focusFilteredIndex(Math.floor(this.viewport.scrollTop / dd));
			return;
		}
		if (!n) return;
		let r = Number(n.getAttribute("aria-posinset")) - 1;
		r < 0 || (e.preventDefault(), this.focusFilteredIndex(r + (e.key === "ArrowDown" ? 1 : -1)));
	};
};
function Td(e) {
	let t = new Sd(e);
	return t.mount(), {
		destroy: () => t.destroy(),
		setEnabled: (e) => t.setEnabled(e)
	};
}
// src/world-info-concurrency.ts
function Ed(e, t, n) {
	return Dd(t) !== e || Dd(n) !== e;
}
function Dd(e) {
	return JSON.stringify(e, (e, t) => typeof t != "object" || !t || Array.isArray(t) ? t : Object.fromEntries(Object.keys(t).sort().map((e) => [e, t[e]])));
}
var Od = 3e4;
async function kd(e, t) {
	let n = new AbortController(), r = setTimeout(() => n.abort(Error(t)), Od);
	try {
		let t = new Promise((e, t) => {
			n.signal.addEventListener("abort", () => t(n.signal.reason), { once: !0 });
		});
		return await Promise.race([e(n.signal), t]);
	} finally {
		clearTimeout(r);
	}
}
// src/world-info-module.ts
var Ad = "th-modern-wi-enabled", jd = "th-modern-wi-native", Md = "th-modern-wi-selected", Nd = "th-modern-wi-row-checked", Pd = "th-modern-wi-multiselect", Fd = "th-modern-wi-narrow", Id = "th-modern-wi-detail-open", Ld = "th-modern-wi-mobile-detail-open", Rd = "th-modern-wi-native-editor-loading", zd = "thModernTabsReady", Bd = "2026-12-07-title-order-v4", Vd = "th-modern-wi-has-summary", Hd = 32, Ud = 6, Wd = [120, 360], Gd = /* @__PURE__ */ new WeakMap();
function Kd(e) {
	let t = Gd.get(e);
	return t || (t = X(e, "div", "th-modern-wi-row-summary"), t.tabIndex = 0, t.setAttribute("role", "button"), t.setAttribute("aria-label", "打开世界书条目"), t.dataset.layoutVersion = Bd, t.innerHTML = "<span class=\"th-modern-wi-row-leading\" aria-hidden=\"true\"><span class=\"th-modern-wi-select-dot\"></span><span class=\"th-modern-wi-entry-state-icon\"></span></span><span class=\"th-modern-wi-row-text\"><strong class=\"th-modern-wi-row-title\"></strong><span class=\"th-modern-wi-row-stats\"></span></span>", Gd.set(e, t)), t.cloneNode(!0);
}
var qd = "thModernConditionalReady", Jd = "thModernShortcutSyncReady", Yd = "2026-07-08-tabs-v4", Xd = /* @__PURE__ */ new Map(), Zd = /* @__PURE__ */ new Map(), Qd = [
	["th-modern-wi-position-field", "select[name=\"position\"]"],
	["th-modern-wi-depth-field", "input[name=\"depth\"]"],
	["th-modern-wi-outlet-field", "input[name=\"outletName\"]"],
	["th-modern-wi-order-field", "input[name=\"order\"]"],
	["th-modern-wi-no-recursion-field", "input[name=\"excludeRecursion\"]"],
	["th-modern-wi-prevent-recursion-field", "input[name=\"preventRecursion\"]"]
];
function $d(e) {
	return ef(e.getAttribute("uid") ?? e.dataset.uid);
}
function ef(e) {
	if (typeof e != "number" && (typeof e != "string" || !e.trim())) return;
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : void 0;
}
function tf(e) {
	return e.querySelector(".move_entry_button")?.dataset.currentWorld;
}
function nf(e) {
	let t = e.querySelector("#world_editor_select");
	return !t || t.value === "" ? "" : t.selectedOptions[0]?.textContent ?? "";
}
function rf(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function af(e) {
	return rf(e) && typeof e.message == "string" ? e.message : String(e);
}
function of(e, t, n) {
	let r = n.structuredClone(e);
	if (!rf(r) || !rf(r.entries)) throw Error("世界书数据缺少 entries 对象");
	let i = /* @__PURE__ */ new Set();
	for (let [e, n] of Object.entries(r.entries)) {
		let a = ef(rf(n) && n.uid !== void 0 ? n.uid : e);
		if (a !== void 0 && t.has(a)) {
			if (i.has(a)) throw Error(`世界书中存在重复 UID ${a}，请检查后重试`);
			delete r.entries[e], i.add(a);
		}
	}
	if (i.size !== t.size) throw Error(`仅找到 ${i.size}/${t.size} 个待删除条目`);
	return rf(r.originalData) && Array.isArray(r.originalData.entries) && (r.originalData.entries = r.originalData.entries.filter((e) => {
		let n = ef(rf(e) ? e.uid ?? e.id : void 0);
		return n === void 0 || !t.has(n);
	})), r;
}
function sf(e) {
	let t = e;
	return t ? typeof t.closest == "function" ? t : t.nodeType === 3 ? t.parentElement ?? null : null : null;
}
function cf(e) {
	return sf(e)?.closest(".world_entry") ?? null;
}
function lf(e) {
	let t = sf(e);
	return t ? !!t.closest(".th-modern-wi-tab,.th-modern-wi-editor-surface,.th-modern-wi-editor-actions,.th-modern-wi-toolbar,.drag-handle,.inline-drawer-toggle,.move_entry_button,.duplicate_entry_button,.delete_entry_button,input,select,textarea,button,a,label,.menu_button,.select2,.select2-container") : !1;
}
function uf(e) {
	let t = sf(e);
	return !t || !t.closest("#world_popup_entries_list") || lf(t) ? null : cf(t);
}
function df(e, t, n, r) {
	if (e.parentNode === t) {
		r && e.nextSibling !== r && t.insertBefore(e, r);
		return;
	}
	if (n.findIndex((t) => t.node === e) !== -1) {
		r ? t.insertBefore(e, r) : t.append(e);
		return;
	}
	let i = e.parentNode;
	if (!i) return;
	let a = t.ownerDocument.createComment("th-modern-wi-restore");
	i.insertBefore(a, e), r ? t.insertBefore(e, r) : t.append(e), n.push({
		marker: a,
		node: e
	});
}
function ff(e) {
	for (let t of [...e].reverse()) {
		let e = t.marker.parentNode;
		e && (e.insertBefore(t.node, t.marker), t.marker.remove());
	}
	e.length = 0;
}
function X(e, t, n, r) {
	let i = e.createElement(t);
	return n && (i.className = n), r !== void 0 && (i.textContent = r), i;
}
function pf(e, t) {
	let n = X(e, "i", t);
	return n.setAttribute("aria-hidden", "true"), n;
}
function mf(e, t, n, r) {
	let i = X(e, "button", t);
	return i.type = "button", i.title = n, i.setAttribute("aria-label", n), i.append(pf(e, r)), i;
}
function hf(e, t, n, r, i) {
	let a = X(e, "button", t);
	a.type = "button", a.title = n, a.setAttribute("aria-label", n);
	let o = X(e, "span", "th-modern-wi-button-label", i);
	return a.append(pf(e, r), o), a;
}
function gf(e, t, n = t) {
	if (!e) return;
	e.title = n, e.setAttribute("aria-label", n);
	let r = e.querySelector(".th-modern-wi-button-label");
	r && r.textContent !== t && (r.textContent = t);
}
function _f(e, t, n, r = !1) {
	let i = X(e, "label", `th-modern-wi-field${r ? " th-modern-wi-field-wide" : ""}`);
	i.classList.add("th-modern-wi-labeled-field");
	let a = X(e, "span", "th-modern-wi-field-label", n);
	return i.append(a, t), i;
}
function vf(e, t, n, r = "") {
	t.append(X(e, "div", `th-modern-wi-section-title${r ? ` ${r}` : ""}`, n));
}
function yf(e) {
	return e ? e.closest(".world_entry_form_control,.range-block,.checkbox_label,label.checkbox,label,.flex-container") ?? e.parentElement : null;
}
function Z(e, t, n, r, i, a = !1, o = "") {
	let s = n.querySelector(r), c = yf(s);
	if (c && !c.closest(".th-modern-wi-panel")) {
		if (i && c === s) {
			let n = _f(e, c, i, a);
			o && n.classList.add(o), t.append(n);
		} else c.classList.add("th-modern-wi-native-field"), i && (c.classList.add("th-modern-wi-labeled-field"), c.querySelector(":scope > .th-modern-wi-field-label") || c.prepend(X(e, "span", "th-modern-wi-field-label", i))), a && c.classList.add("th-modern-wi-native-field-wide"), o && c.classList.add(o), t.append(c);
	}
}
function bf(e, t, n, r, i = !1, a = "", o = "") {
	let s = t.querySelector(n)?.closest(r);
	s && !s.closest(".th-modern-wi-panel") && (s.classList.add("th-modern-wi-native-field"), o && (s.classList.add("th-modern-wi-labeled-field"), s.querySelector(":scope > .th-modern-wi-field-label") || s.prepend(X(H(), "span", "th-modern-wi-field-label", o))), i && s.classList.add("th-modern-wi-native-field-wide"), a && s.classList.add(a), e.append(s));
}
function xf(e, t, n, r, i, a = !1, o = "") {
	let s = n.querySelector(r);
	if (!s || s.closest(".th-modern-wi-panel")) return;
	let c = _f(e, s, i, a);
	o && c.classList.add(o), t.append(c);
}
function Sf(e) {
	let t = e.ownerDocument.defaultView?.Event ?? Event;
	e.dispatchEvent(new t("input", { bubbles: !0 })), e.dispatchEvent(new t("change", { bubbles: !0 }));
}
function Cf(e, t) {
	let n = e.tagName.toLowerCase(), r = t.tagName.toLowerCase();
	n === "input" && r === "input" && e.type === "checkbox" ? t.checked = e.checked : n === "select" && r === "select" ? t.selectedIndex = e.selectedIndex : t.value = e.value;
}
function wf(e, t, n) {
	let r = [...Array.from(t.querySelectorAll(n)), ...Array.from(e.querySelectorAll(n))];
	return r.find((e) => !e.closest(".th-modern-wi-shortcut-field")) ?? r[0] ?? null;
}
function Tf(e) {
	return Qd.find(([t]) => e.classList.contains(t))?.[1];
}
function Ef(e, t) {
	for (let n of t.querySelectorAll(".th-modern-wi-shortcut-field")) {
		let r = Tf(n);
		if (!r) continue;
		let i = n.querySelector("input, select"), a = wf(e, t, r);
		if (!i || !a || i === a || i.dataset[Jd] === "true") continue;
		let o = () => {
			Cf(i, a), Sf(a);
		}, s = () => {
			Cf(a, i), i.disabled = a.disabled;
		};
		i.addEventListener("input", o), i.addEventListener("change", o), a.addEventListener("input", s), a.addEventListener("change", s), i.dataset[Jd] = "true", s();
	}
}
function Df(e, t, n, r, i, a = !1, o = "") {
	let s = n.querySelector(r);
	if (!s) return;
	let c = s.tagName.toLowerCase() === "select", l = !c && s.type === "checkbox", u = c ? X(e, "select") : X(e, "input");
	if (u.classList.add("th-modern-wi-shortcut-control"), u.setAttribute("aria-label", i), s.name && u.setAttribute("name", s.name), c) {
		let t = u, n = s;
		for (let r of Array.from(n.options)) {
			let n = e.createElement("option");
			for (let e of Array.from(r.attributes)) n.setAttribute(e.name, e.value);
			n.textContent = r.textContent, t.append(n);
		}
		t.selectedIndex = n.selectedIndex;
	} else {
		let e = u, t = s;
		e.type = t.type || "text", e.placeholder = t.placeholder, e.min = t.min, e.max = t.max, e.step = t.step, l ? e.checked = t.checked : e.value = t.value;
	}
	u.disabled = s.disabled;
	let d = () => {
		l ? s.checked = u.checked : c ? s.selectedIndex = u.selectedIndex : s.value = u.value, Sf(s);
	}, f = () => {
		l ? u.checked = s.checked : c ? u.selectedIndex = s.selectedIndex : u.value = s.value, u.disabled = s.disabled;
	};
	u.addEventListener("input", d), u.addEventListener("change", d), s.addEventListener("input", f), s.addEventListener("change", f), u.dataset[Jd] = "true";
	let p = _f(e, u, i, a);
	p.classList.add("th-modern-wi-shortcut-field"), o && p.classList.add(o), t.append(p);
}
function Of(e, t, n, r, i = !1, a = "") {
	let o = X(e, "div", "th-modern-wi-shared-slot");
	o.dataset.sharedName = r;
	let s = _f(e, o, n, i);
	return s.classList.add("th-modern-wi-shared-field", a), t.append(s), o;
}
function kf(e, t, n, r) {
	let i = yf(e.querySelector(t));
	i && !i.closest(".th-modern-wi-panel") && (i.classList.add("th-modern-wi-shared-control"), i.dataset.sharedName = n, r[0]?.append(i));
}
function Af(e, t) {
	let n = [
		t,
		t.closest(".inline-drawer-content.inline-drawer-outlet"),
		t.closest(".th-modern-wi-editor-entry-host"),
		e
	];
	return n.filter((e, t) => !!e && n.indexOf(e) === t);
}
function jf(e, t, n, r) {
	let i = Af(e, t);
	for (let e of i) {
		let t = e.querySelector(`.th-modern-wi-shared-control[data-shared-name="${r}"]`);
		if (t) return t;
	}
	for (let e of i) {
		let t = yf(e.querySelector(n));
		if (t) return t.classList.add("th-modern-wi-shared-control"), t.dataset.sharedName = r, t;
	}
	return null;
}
function Mf(e, t, n) {
	let r = new Set(t.querySelectorAll(".th-modern-wi-shared-control[data-shared-name]")), i = jf(e, t, ".keyprimary", "primary-key");
	i && r.add(i);
	for (let e of r) {
		let r = e.dataset.sharedName;
		if (!r) continue;
		let i = t.querySelector(`.th-modern-wi-panel-${n} .th-modern-wi-shared-slot[data-shared-name="${r}"]`);
		i && e.parentElement !== i && i.append(e);
	}
}
function Nf(e, t) {
	let n = t.querySelector(".th-modern-wi-panel:not([hidden])")?.querySelector(".th-modern-wi-position-field select"), r = Array.from(t.querySelectorAll(".th-modern-wi-position-field select, select[name=\"position\"]")), i = n ?? r.find((e) => !e.closest(".th-modern-wi-shortcut-field")) ?? r[0] ?? e.querySelector("select[name=\"position\"]"), a = t.querySelector("input[name=\"delay_until_recursion\"]") ?? e.querySelector("input[name=\"delay_until_recursion\"]"), o = i?.value, s = i?.selectedOptions[0]?.textContent?.trim().toLowerCase() ?? "", c = If(i) ? "depth" : o === "7" || s.includes("outlet") || s.includes("锚点") ? "outlet" : "normal", l = !!a?.checked;
	t.dataset.thModernPositionKind = c, t.dataset.thModernRecursionDelay = l ? "true" : "false";
	for (let e of t.querySelectorAll(".th-modern-wi-depth-field")) {
		e.hidden = c !== "depth";
		for (let t of e.querySelectorAll("input")) t.disabled = c !== "depth", t.style.visibility = c === "depth" ? "visible" : "hidden";
	}
	for (let e of t.querySelectorAll(".th-modern-wi-outlet-field")) e.hidden = c !== "outlet";
	for (let e of t.querySelectorAll(".th-modern-wi-recursion-level-field")) e.hidden = !l;
}
function Pf(e, t) {
	let n = () => Nf(e, t);
	if (t.dataset[qd] !== "true") {
		let e = (e) => {
			sf(e.target)?.closest(".th-modern-wi-position-field, select[name=\"position\"], .th-modern-wi-delay-recursion-field, input[name=\"delay_until_recursion\"]") && n();
		};
		t.addEventListener("input", e), t.addEventListener("change", e), t.dataset[qd] = "true";
	}
	n();
}
function Ff(e, t = e) {
	let n = "textarea[name=\"comment\"]", r = e.classList.contains(Md), i = r ? e.ownerDocument.querySelector(".th-modern-wi-native-editor") : null, a = t.querySelector(n) ?? (e === t ? null : e.querySelector(n)) ?? i?.querySelector(n), o = a ? a.value.trim() : "";
	if (o) return e.dataset.thModernTitle = o, {
		text: o,
		resolved: !0
	};
	a && r && (e.dataset.thModernTitle = "");
	let s = e.dataset.thModernTitle?.trim();
	if (s) return {
		text: s,
		resolved: !0
	};
	let c = $d(e);
	return {
		text: c === void 0 ? "" : `UID ${c}`,
		resolved: !1
	};
}
function If(e) {
	let t = e?.selectedOptions[0], n = e?.value, r = t?.dataset.role, i = t?.textContent?.trim().toLowerCase() ?? "";
	return n === "4" || r === "0" || r === "1" || r === "2" || i.includes("@d") || i.includes("depth") || i.includes("深度");
}
function Lf(e, t = e, n) {
	let r = n ?? e.querySelector(".th-modern-wi-row-summary");
	if (!r) return !0;
	let i = e.classList.contains(Md) ? e.ownerDocument.querySelector(".th-modern-wi-native-editor") : null, a = t.querySelector("input[name=\"order\"]") ?? (e === t ? null : e.querySelector("input[name=\"order\"]")) ?? i?.querySelector("input[name=\"order\"]"), o = a?.value ?? e.dataset.thModernOrder;
	a?.value && (e.dataset.thModernOrder = a.value);
	let s = t.querySelector("select[name=\"entryStateSelector\"]") ?? (e === t ? null : e.querySelector("select[name=\"entryStateSelector\"]")) ?? i?.querySelector("select[name=\"entryStateSelector\"]"), c = s?.value ?? e.dataset.thModernEntryState;
	s?.value && (e.dataset.thModernEntryState = s.value);
	let l = r.querySelector(".th-modern-wi-row-title"), u = r.querySelector(".th-modern-wi-row-stats"), d = !0;
	if (l) {
		let n = Ff(e, t);
		d = n.resolved, l.textContent !== n.text && (l.textContent = n.text);
	}
	if (u) {
		let e = o ? `#${o}` : "";
		u.textContent !== e && (u.textContent = e);
	}
	return c && (e.dataset.thModernEntryState = c), d;
}
function Rf(e) {
	return !!e.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-header > .th-modern-wi-row-summary");
}
function zf(e, t) {
	let n = t.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-header");
	if (!n) return !1;
	let r = n.querySelector(":scope > .th-modern-wi-row-summary");
	if (!r || r.dataset.layoutVersion !== Bd) {
		let t = Kd(e);
		r ? r.replaceWith(t) : n.append(t), r = t;
	}
	return n.classList.contains(Vd) || n.classList.add(Vd), Lf(t, t, r);
}
function Bf(e, t, n = e) {
	e.dataset.thModernActiveTab = t;
	for (let e of n.querySelectorAll(".th-modern-wi-tab")) {
		let n = e.dataset.panel === t;
		e.classList.toggle("active", n), e.setAttribute("aria-selected", String(n));
	}
	for (let e of n.querySelectorAll(".th-modern-wi-panel")) e.hidden = e.dataset.panel !== t;
	Mf(e, n, t), Nf(e, n), n.querySelector(".th-modern-wi-panels")?.scrollTo({
		top: 0,
		left: 0
	});
}
function Vf(e) {
	let t = $d(e);
	if (t !== void 0) {
		let e = Xd.get(t);
		if (e) return Xd.delete(t), e;
	}
	return e.dataset.thModernActiveTab || "main";
}
function Hf(e) {
	let t = e.querySelector("select[name=\"entryStateSelector\"]");
	if (!t) return;
	let n = {
		constant: "🔵 常量",
		normal: "🟢 普通",
		vectorized: "🔗 向量化"
	};
	for (let e of t.options) {
		let t = n[e.value];
		t && (e.textContent = t);
	}
}
function Uf(e, t) {
	t.dataset.thModernSwitchCaptureReady !== "true" && (t.addEventListener("click", (t) => {
		let n = sf(t.target);
		if (!n?.closest(".switch_input_type_icon")) return;
		let r = $d(e);
		if (r !== void 0) {
			let t = n.closest(".th-modern-wi-panel")?.dataset.panel || e.dataset.thModernActiveTab || "keywords";
			Xd.set(r, t);
		}
	}, !0), t.dataset.thModernSwitchCaptureReady = "true"), t.onclick = (n) => {
		if (n.defaultPrevented) return;
		let r = sf(n.target), i = r?.closest(".th-modern-wi-tab");
		if (i && t.contains(i)) {
			let r = i.dataset.panel;
			if (!r) return;
			n.preventDefault(), Bf(e, r, t);
			return;
		}
		let a = r?.closest(".th-modern-wi-action");
		if (!a || !t.contains(a)) return;
		let o = {
			move: ".move_entry_button",
			duplicate: ".duplicate_entry_button",
			delete: ".delete_entry_button"
		}[a.dataset.action || (a.classList.contains("danger") ? "delete" : a.title.includes("复制") ? "duplicate" : "move")];
		o && (n.preventDefault(), e.querySelector(o)?.click());
	};
}
function Wf(e, t) {
	let n = t.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet"), r = t.querySelector(".world_entry_edit");
	if (!n || !r) return !1;
	if (t.dataset[zd] === "true") {
		let e = n.querySelector(":scope > .th-modern-wi-editor-surface");
		if (e) return e.dataset.thModernLayoutVersion = Yd, Hf(t), Uf(t, e), Ef(t, e), Pf(t, e), Bf(t, Vf(t), e), !0;
		delete t.dataset[zd];
	}
	t.dataset[zd] = "true", zf(e, t), Hf(t);
	let i = X(e, "div", "th-modern-wi-editor-surface");
	i.dataset.thModernLayoutVersion = Yd;
	let a = X(e, "div", "th-modern-wi-editor-top"), o = X(e, "div", "th-modern-wi-enable-dock"), s = X(e, "div", "th-modern-wi-editor-actions"), c = mf(e, "menu_button th-modern-wi-action", "移动/复制到其他世界书", "fa-solid fa-arrow-right-arrow-left"), l = mf(e, "menu_button th-modern-wi-action", "复制条目", "fa-regular fa-copy"), u = mf(e, "menu_button th-modern-wi-action danger", "删除条目", "fa-regular fa-trash-can");
	c.dataset.action = "move", l.dataset.action = "duplicate", u.dataset.action = "delete", s.append(c, l, u);
	let d = X(e, "div", "th-modern-wi-tabs"), f = X(e, "div", "th-modern-wi-panels"), p = [
		["main", "主要"],
		["keywords", "关键词"],
		["insert", "插入"],
		["trigger", "触发"]
	], m = /* @__PURE__ */ new Map();
	for (let [n, r] of p) {
		let a = X(e, "button", "th-modern-wi-tab", r);
		a.type = "button", a.dataset.panel = n, a.addEventListener("click", (e) => {
			e.preventDefault(), Bf(t, n, i);
		}), d.append(a);
		let o = X(e, "div", "th-modern-wi-panel");
		o.classList.add(`th-modern-wi-panel-${n}`), o.dataset.panel = n, f.append(o), m.set(n, o);
	}
	let h = X(e, "div", "th-modern-wi-content-panel");
	a.append(o, d, s), i.append(a, f, h), n.prepend(i), Uf(t, i), xf(e, o, t, ".killSwitch", "启用", !1, "th-modern-wi-enable-field");
	let g = m.get("main");
	xf(e, g, t, "textarea[name=\"comment\"]", "条目标题/备注", !0, "th-modern-wi-title-field"), xf(e, g, t, "select[name=\"entryStateSelector\"]", "条目状态", !1, "th-modern-wi-state-field"), Df(e, g, t, "select[name=\"position\"]", "插入位置", !0, "th-modern-wi-position-field"), Df(e, g, t, "input[name=\"depth\"]", "深度", !1, "th-modern-wi-depth-field"), Df(e, g, t, "input[name=\"outletName\"]", "锚点名称", !1, "th-modern-wi-outlet-field"), Df(e, g, t, "input[name=\"order\"]", "顺序", !1, "th-modern-wi-order-field"), Df(e, g, t, "input[name=\"excludeRecursion\"]", "不可递归", !1, "th-modern-wi-no-recursion-field");
	let v = Of(e, g, "主要关键字", "primary-key", !0, "th-modern-wi-primary-key-field");
	Df(e, g, t, "input[name=\"preventRecursion\"]", "防止进一步递归", !1, "th-modern-wi-prevent-recursion-field");
	let y = m.get("keywords"), b = Of(e, y, "主要关键字", "primary-key", !0, "th-modern-wi-primary-key-field");
	Z(e, y, t, "select[name=\"entryLogicType\"]", "逻辑", !1, "th-modern-wi-logic-field"), Z(e, y, t, ".keysecondary", "可选过滤器", !0, "th-modern-wi-secondary-key-field"), Z(e, y, t, "select[name=\"caseSensitive\"]", "区分大小写", !1, "th-modern-wi-case-field"), Z(e, y, t, "select[name=\"matchWholeWords\"]", "全词匹配", !1, "th-modern-wi-whole-field"), Z(e, y, t, "select[name=\"useGroupScoring\"]", "组评分", !1, "th-modern-wi-group-scoring-field"), Z(e, y, t, "input[name=\"scanDepth\"]", "扫描深度", !1, "th-modern-wi-scan-field"), Z(e, y, t, "input[name=\"automationId\"]", "自动化 ID", !1, "th-modern-wi-automation-field"), kf(t, ".keyprimary", "primary-key", [v, b]);
	let x = m.get("insert");
	xf(e, x, t, "select[name=\"position\"]", "插入位置", !0, "th-modern-wi-position-field"), xf(e, x, t, "input[name=\"depth\"]", "深度", !1, "th-modern-wi-depth-field"), Z(e, x, t, "input[name=\"outletName\"]", "锚点名称", !1, "th-modern-wi-outlet-field"), xf(e, x, t, "input[name=\"order\"]", "顺序", !1, "th-modern-wi-order-field"), xf(e, x, t, "input[name=\"probability\"]", "触发概率", !1, "th-modern-wi-probability-field"), Z(e, x, t, "input[name=\"useProbability\"]", "使用概率", !1, "th-modern-wi-use-probability-field"), Z(e, x, t, "input[name=\"group\"]", "包含组", !0, "th-modern-wi-group-field"), Z(e, x, t, "input[name=\"groupWeight\"]", "分组权重", !1, "th-modern-wi-group-weight-field"), Z(e, x, t, "input[name=\"sticky\"]", "黏附", !1, "th-modern-wi-sticky-field"), Z(e, x, t, "input[name=\"cooldown\"]", "冷却", !1, "th-modern-wi-cooldown-field"), Z(e, x, t, "input[name=\"delay\"]", "延迟", !1, "th-modern-wi-delay-field"), bf(x, t, "select[name=\"characterFilter\"]", ".flex4", !0, "th-modern-wi-character-filter-field", "绑定到角色或标签"), bf(x, t, "select[name=\"triggers\"]", ".flex4", !0, "th-modern-wi-generation-trigger-field", "筛选生成触发器"), Z(e, x, t, "input[name=\"delayUntilRecursionLevel\"]", "递归等级", !1, "th-modern-wi-recursion-level-field"), Z(e, x, t, "input[name=\"excludeRecursion\"]", "不可递归", !1, "th-modern-wi-no-recursion-field"), Z(e, x, t, "input[name=\"preventRecursion\"]", "防止进一步递归", !1, "th-modern-wi-prevent-recursion-field"), Z(e, x, t, "input[name=\"delay_until_recursion\"]", "延迟到递归", !1, "th-modern-wi-delay-recursion-field"), Z(e, x, t, "input[name=\"ignoreBudget\"]", "无视回复限额", !1, "th-modern-wi-budget-field");
	let S = m.get("trigger");
	return vf(e, S, "额外匹配来源", "th-modern-wi-match-source-title"), Z(e, S, t, "input[name=\"matchCharacterDescription\"]", "角色描述", !1, "th-modern-wi-match-source-field"), Z(e, S, t, "input[name=\"matchCharacterPersonality\"]", "角色性格", !1, "th-modern-wi-match-source-field"), Z(e, S, t, "input[name=\"matchScenario\"]", "情景", !1, "th-modern-wi-match-source-field"), Z(e, S, t, "input[name=\"matchPersonaDescription\"]", "用户设定描述", !1, "th-modern-wi-match-source-field"), Z(e, S, t, "input[name=\"matchCharacterDepthPrompt\"]", "角色备注", !1, "th-modern-wi-match-source-field"), Z(e, S, t, "input[name=\"matchCreatorNotes\"]", "创作者的注释", !1, "th-modern-wi-match-source-field"), Z(e, h, t, "textarea[name=\"content\"]", "正文", !0), Ef(t, i), Pf(t, i), Bf(t, Vf(t), i), !0;
}
var Gf = class {
	document;
	window;
	moved = [];
	observer;
	shell;
	listPane;
	editorPane;
	observedList;
	observedEditorSelect;
	reloadedHiddenList;
	checkEntriesOnOpen = !1;
	documentClickHandler;
	documentKeyDownHandler;
	documentChangeHandler;
	worldSelectChangeHandler;
	worldSelect;
	narrowQuery;
	narrowQueryHandler;
	editorMoved = [];
	pendingSummaryUpdates = /* @__PURE__ */ new Map();
	worldbar;
	toolbar;
	unavailableWorldControls = /* @__PURE__ */ new Set();
	main;
	popupObserver;
	observedPopup;
	pendingReconcileFrame = 0;
	multiButton;
	selectionBar;
	selectPageButton;
	clearSelectionButton;
	deleteSelectedButton;
	moreMenu;
	listFooter;
	pageJump;
	pageJumpInput;
	pageJumpTotal;
	paginationObserver;
	observedPagination;
	selectedUids = /* @__PURE__ */ new Set();
	selectedEntry;
	selectedWorldName = "";
	worldRevision = 0;
	deletingWorldName;
	observedWorldWrite;
	slowWriteTimer = 0;
	mounted = !1;
	multiSelect = !1;
	mobileDetailOpen = !1;
	mobileListScrollTop = 0;
	pendingEnhance = 0;
	pendingEditorRetry = 0;
	editorRetryRevision = 0;
	nativeEditorToggleEntry;
	dirtyEntries = /* @__PURE__ */ new Set();
	unresolvedTitleEntries = /* @__PURE__ */ new Set();
	needsFullEntryScan = !1;
	isEnhancing = !1;
	titleRecheckTimer = 0;
	titleRecheckAttempt = 0;
	constructor() {
		this.document = H(), this.window = U();
	}
	scheduleSummaryUpdate = (e) => {
		if (!this.mounted || this.pendingSummaryUpdates.has(e)) return;
		let t = this.window.requestAnimationFrame(() => {
			this.pendingSummaryUpdates.delete(e), this.mounted && e.isConnected && Lf(e, this.selectedEntry === e && this.editorPane && this.editorPane.childElementCount > 0 ? this.editorPane : e);
		});
		this.pendingSummaryUpdates.set(e, t);
	};
	mount() {
		if (this.mounted) {
			this.ensureLayout(), this.restoreNativeWorldEditor();
			return;
		}
		let e = this.findWorldInfo(), t = this.findWorldPopup(), n = this.findEntriesList();
		e && t && n && (this.mounted = !0, this.selectedWorldName = nf(this.document), e.classList.add(jd), this.ensureLayout(t), this.bindResponsiveMode(), this.bindEvents(), this.restoreNativeWorldEditor(), this.needsFullEntryScan = !0, this.enhanceEntries(), this.isNarrowMode() || this.selectFirstEntry());
	}
	destroy() {
		let e = this.mounted;
		this.worldRevision += 1, this.window.clearTimeout(this.slowWriteTimer), this.deletingWorldName = void 0, this.observedWorldWrite = void 0, this.findWorldInfo()?.classList.remove(jd, Pd, Ld), this.observer?.disconnect(), this.observer = void 0, this.popupObserver?.disconnect(), this.popupObserver = void 0, this.observedPopup = void 0, this.pendingReconcileFrame &&= (this.window.cancelAnimationFrame(this.pendingReconcileFrame), 0), this.cancelPendingEditorRetry(), this.cancelPendingSummaryUpdates(), this.clearSelection(), this.selectedUids.clear(), Xd.clear(), this.selectedWorldName = "", this.multiSelect = !1, this.mounted = !1, this.paginationObserver?.disconnect(), this.paginationObserver = void 0, this.observedPagination = void 0, this.listFooter = void 0, this.pageJump = void 0, this.pageJumpInput = void 0, this.pageJumpTotal = void 0, this.pendingEnhance &&= (this.window.cancelAnimationFrame(this.pendingEnhance), 0), this.clearTitleRecheck(), this.dirtyEntries.clear(), this.unresolvedTitleEntries.clear(), this.needsFullEntryScan = !1, this.documentClickHandler &&= (this.document.removeEventListener("click", this.documentClickHandler, !0), void 0), this.documentKeyDownHandler &&= (this.document.removeEventListener("keydown", this.documentKeyDownHandler, !0), void 0), this.documentChangeHandler &&= (this.document.removeEventListener("input", this.documentChangeHandler, !0), this.document.removeEventListener("change", this.documentChangeHandler, !0), void 0), this.worldSelect && this.worldSelectChangeHandler && this.worldSelect.off("change.thModernWorldInfo_modern_ui", "#world_editor_select", this.worldSelectChangeHandler), this.worldSelect = void 0, this.worldSelectChangeHandler = void 0, this.narrowQuery && this.narrowQueryHandler && this.narrowQuery.removeEventListener("change", this.narrowQueryHandler), this.narrowQuery = void 0, this.narrowQueryHandler = void 0, this.mobileDetailOpen = !1, this.mobileListScrollTop = 0;
		for (let e of this.document.querySelectorAll(".world_entry")) e.classList.remove(Md, Nd, Rd), e.querySelector(`:scope > form.world_entry_form > .inline-drawer > .inline-drawer-header.${Vd}`)?.classList.remove(Vd);
		return this.observedList = void 0, this.observedEditorSelect = void 0, this.reloadedHiddenList = void 0, this.checkEntriesOnOpen = !1, this.restoreUnavailableWorldControls(), ff(this.moved), this.shell?.remove(), this.shell = void 0, this.worldbar = void 0, this.toolbar = void 0, this.main = void 0, this.listPane = void 0, this.editorPane = void 0, this.moreMenu = void 0, this.selectionBar = void 0, this.selectPageButton = void 0, this.clearSelectionButton = void 0, this.deleteSelectedButton = void 0, e;
	}
	bindResponsiveMode() {
		this.narrowQuery = this.window.matchMedia("(max-width: 899.98px)"), this.narrowQueryHandler = () => this.syncResponsiveMode(), this.narrowQuery.addEventListener("change", this.narrowQueryHandler), this.syncResponsiveMode();
	}
	isNarrowMode() {
		return this.narrowQuery?.matches ?? this.window.matchMedia("(max-width: 899.98px)").matches;
	}
	syncResponsiveMode() {
		let e = this.isNarrowMode(), t = e && this.mobileDetailOpen && !!this.selectedEntry;
		this.shell?.classList.toggle(Fd, e), this.findWorldInfo()?.classList.toggle(Ld, t), e ? this.shell?.classList.toggle(Id, t) : (this.mobileDetailOpen = !1, this.shell?.classList.remove(Id), this.selectFirstEntry());
	}
	openMobileDetail() {
		if (!this.isNarrowMode()) return;
		let e = this.findWorldInfo();
		this.mobileListScrollTop = e?.scrollTop ?? 0, this.mobileDetailOpen = !0, this.syncResponsiveMode(), e?.scrollTo({
			top: 0,
			left: 0,
			behavior: "auto"
		});
	}
	closeMobileDetail() {
		if (!this.mobileDetailOpen) return;
		let e = this.findWorldInfo();
		this.mobileDetailOpen = !1, this.syncResponsiveMode(), this.window.requestAnimationFrame(() => {
			this.mounted && this.isNarrowMode() && e?.scrollTo({
				top: this.mobileListScrollTop,
				left: 0,
				behavior: "auto"
			});
		});
	}
	findWorldInfo() {
		return this.document.querySelector("#WorldInfo");
	}
	findWorldPopup() {
		return this.document.querySelector("#world_popup");
	}
	findEntriesList() {
		return this.document.querySelector("#world_popup_entries_list");
	}
	ensureToolbarButtons(e, t) {
		if (this.multiButton && this.multiButton.isConnected || (this.multiButton = mf(this.document, "menu_button th-modern-wi-multi-toggle", "多选条目", "fa-regular fa-square-check"), this.multiButton.addEventListener("click", () => this.toggleMultiSelect())), !this.selectionBar || !this.selectionBar.isConnected) {
			let e = X(this.document, "div", "th-modern-wi-selection-bar");
			e.hidden = !0;
			let t = hf(this.document, "menu_button th-modern-wi-select-page", "全选当前页", "fa-solid fa-check-double", "全选当前页");
			t.addEventListener("click", () => this.selectCurrentPage());
			let n = hf(this.document, "menu_button th-modern-wi-clear-selection", "清空选择", "fa-solid fa-xmark", "清空选择");
			n.addEventListener("click", () => this.clearSelectedEntries());
			let r = hf(this.document, "menu_button th-modern-wi-delete-selected danger", "删除选中条目", "fa-regular fa-trash-can", "删除选中");
			r.hidden = !0, r.addEventListener("click", () => void this.deleteSelectedEntries()), e.append(t, n, r), this.selectionBar = e, this.selectPageButton = t, this.clearSelectionButton = n, this.deleteSelectedButton = r;
		}
		if (!this.moreMenu || !this.moreMenu.isConnected) {
			let e = X(this.document, "details", "th-modern-wi-more-menu"), t = X(this.document, "summary", "menu_button th-modern-wi-more-toggle");
			t.title = "更多条目操作", t.setAttribute("aria-label", "更多条目操作"), t.append(pf(this.document, "fa-solid fa-ellipsis"));
			let n = X(this.document, "div", "th-modern-wi-more-popover");
			e.append(t, n), e.addEventListener("click", (t) => {
				sf(t.target)?.closest("#OpenAllWIEntries, #CloseAllWIEntries, #world_backfill_memos, #world_apply_current_sorting") && (e.open = !1);
			}), this.moreMenu = e;
		}
		let n = this.moreMenu.querySelector(".th-modern-wi-more-popover");
		if (n) for (let r of [
			"#OpenAllWIEntries",
			"#CloseAllWIEntries",
			"#world_backfill_memos",
			"#world_apply_current_sorting"
		]) {
			let i = t.querySelector(r) ?? e.querySelector(r);
			i && i.parentElement !== n && df(i, n, this.moved);
		}
		this.multiButton.parentElement !== e && e.append(this.multiButton), this.selectionBar.parentElement !== e && e.append(this.selectionBar), this.moreMenu.parentElement !== e && e.append(this.moreMenu), this.updateDeleteSelectedButton();
	}
	ensureListFooter(e, t) {
		let n = this.listFooter;
		n && n.isConnected && n.parentElement === e || (n = e.querySelector(":scope > .th-modern-wi-list-footer") ?? X(this.document, "div", "th-modern-wi-list-footer"), n.parentElement !== e && e.append(n), this.listFooter = n);
		let r = t.querySelector("#world_info_pagination") ?? this.document.querySelector("#world_info_pagination");
		if (r && r.parentElement !== n && df(r, n, this.moved), !this.pageJump) {
			let e = X(this.document, "label", "th-modern-wi-page-jump");
			e.title = "输入页码并按回车跳转";
			let t = X(this.document, "input", "th-modern-wi-page-jump-input");
			t.type = "number", t.min = "1", t.step = "1", t.inputMode = "numeric", t.placeholder = "1", t.setAttribute("aria-label", "当前页码，输入数字后回车跳转");
			let n = X(this.document, "span", "th-modern-wi-page-jump-total"), r = () => {
				let e = this.observedPagination ?? this.document.querySelector("#world_info_pagination");
				if (!e) return;
				let { current: n } = this.getPaginationPages(e);
				t.value = String(n);
			}, i = () => {
				let e = Number(t.value);
				Number.isSafeInteger(e) && e >= 1 && this.jumpToPage(e), r();
			};
			t.addEventListener("focus", () => {
				t.select();
			}), t.addEventListener("keydown", (e) => {
				e.key === "Enter" ? (e.preventDefault(), i(), t.blur()) : e.key === "Escape" && (e.preventDefault(), r(), t.blur());
			}), t.addEventListener("change", i), t.addEventListener("blur", r), e.append(t, n), this.pageJump = e, this.pageJumpInput = t, this.pageJumpTotal = n;
		}
		this.pageJump.parentElement !== n && !this.pageJump.closest("#world_info_pagination") && n.append(this.pageJump), this.observePagination(r);
	}
	observePagination(e) {
		e === this.observedPagination || (this.paginationObserver?.disconnect(), this.observedPagination = e ?? void 0, e ? (this.paginationObserver = new this.window.MutationObserver(() => {
			this.mounted && this.syncPaginationState(this.observedPagination ?? null);
		}), this.paginationObserver.observe(e, {
			childList: !0,
			subtree: !0
		})) : this.paginationObserver = void 0), this.syncPaginationState(e);
	}
	upgradePaginationArrows(e) {
		let t = {
			"«": {
				icon: "fa-solid fa-angles-left",
				label: "首页",
				roleClass: "th-wi-pg-edge"
			},
			"<<": {
				icon: "fa-solid fa-angles-left",
				label: "首页",
				roleClass: "th-wi-pg-edge"
			},
			"<": {
				icon: "fa-solid fa-angle-left",
				label: "上一页",
				roleClass: "th-wi-pg-step"
			},
			"‹": {
				icon: "fa-solid fa-angle-left",
				label: "上一页",
				roleClass: "th-wi-pg-step"
			},
			">": {
				icon: "fa-solid fa-angle-right",
				label: "下一页",
				roleClass: "th-wi-pg-step"
			},
			"›": {
				icon: "fa-solid fa-angle-right",
				label: "下一页",
				roleClass: "th-wi-pg-step"
			},
			"»": {
				icon: "fa-solid fa-angles-right",
				label: "末页",
				roleClass: "th-wi-pg-edge"
			},
			">>": {
				icon: "fa-solid fa-angles-right",
				label: "末页",
				roleClass: "th-wi-pg-edge"
			}
		};
		for (let n of e.querySelectorAll(".paginationjs-pages li > a")) {
			if (n.dataset.thModernArrowUpgraded === "1") continue;
			let e = t[n.textContent?.trim() ?? ""];
			e && (n.dataset.thModernArrowUpgraded = "1", n.setAttribute("aria-label", e.label), n.title ||= e.label, n.parentElement?.classList.add(e.roleClass), n.replaceChildren(pf(this.document, e.icon)));
		}
	}
	getPaginationPages(e) {
		let t = Array.from(e.querySelectorAll(".paginationjs-pages li[data-num]")), n = t.map((e) => Number(e.dataset.num)).filter((e) => Number.isSafeInteger(e) && e > 0), r = t.find((e) => e.classList.contains("active")), i = n.length ? Math.max(...n) : 0, a = r ? Number(r.dataset.num) : 0, o = e.querySelector(".paginationjs-pages li.paginationjs-prev:not(.disabled)[data-num]"), s = e.querySelector(".paginationjs-pages li.paginationjs-next:not(.disabled)[data-num]"), c = o ? Number(o.dataset.num) : NaN, l = s ? Number(s.dataset.num) : NaN;
		return (!Number.isSafeInteger(a) || a <= 0) && (a = Number.isSafeInteger(c) && c >= 1 ? c + 1 : Number.isSafeInteger(l) && l >= 2 ? l - 1 : 1), Number.isSafeInteger(c) && c >= 1 && (i = Math.max(i, c + 1)), Number.isSafeInteger(l) && l >= 2 && (i = Math.max(i, l)), i = Math.max(i, a), {
			pages: t,
			total: i,
			current: a
		};
	}
	syncPaginationState(e) {
		if (!e) this.pageJump && (this.pageJump.hidden = !0);
		else {
			this.paginationObserver?.disconnect();
			try {
				this.upgradePaginationArrows(e);
				let { pages: t, total: n, current: r } = this.getPaginationPages(e), i = /* @__PURE__ */ new Set([
					1,
					n,
					r,
					r - 1,
					r + 1
				]);
				for (let e of t) {
					let t = Number(e.dataset.num);
					e.classList.toggle("is-elided", n > 7 && !i.has(t));
				}
				if (this.pageJump) {
					this.pageJump.hidden = n <= 1;
					let t = e.querySelector(".paginationjs-pages ul"), r = t?.querySelector("li.paginationjs-next");
					if (t && r && n > 1) {
						let e = t.querySelector(":scope > li.th-modern-wi-page-jump-slot");
						e ||= X(this.document, "li", "th-modern-wi-page-jump-slot"), this.pageJump.parentElement !== e && e.append(this.pageJump), (e.parentElement !== t || e.nextElementSibling !== r) && t.insertBefore(e, r);
					} else this.listFooter && this.pageJump.parentElement !== this.listFooter && this.listFooter.append(this.pageJump);
				}
				if (this.pageJumpInput) {
					let e = String(Math.max(n, 1));
					this.pageJumpInput.max !== e && (this.pageJumpInput.max = e);
					let t = String(r);
					this.document.activeElement !== this.pageJumpInput && this.pageJumpInput.value !== t && (this.pageJumpInput.value = t);
				}
				if (this.pageJumpTotal) {
					let e = n > 0 ? `/ ${n}` : "";
					this.pageJumpTotal.textContent !== e && (this.pageJumpTotal.textContent = e);
				}
			} finally {
				this.mounted && this.paginationObserver && this.observedPagination === e && this.paginationObserver.observe(e, {
					childList: !0,
					subtree: !0
				});
			}
		}
	}
	jumpToPage(e) {
		let t = this.observedPagination ?? this.document.querySelector("#world_info_pagination");
		if (!t) return;
		let { total: n, current: r } = this.getPaginationPages(t);
		if (n > 0 && e > n) {
			this.window.toastr?.info?.(`这本世界书只有 ${n} 页`);
			return;
		}
		let i = t.querySelector(`.paginationjs-pages li[data-num="${e}"] a`) ?? t.querySelector(`.paginationjs-pages li[data-num="${e}"]`);
		if (i) {
			i.click();
			return;
		}
		let a = e > r ? 1 : -1, o = a > 0 ? ".paginationjs-next a" : ".paginationjs-prev a", s = Math.abs(e - r), c = () => {
			if (!this.mounted || s <= 0) return;
			let n = t.querySelector(o), { current: i } = this.getPaginationPages(t);
			!n || i === e || (a > 0 ? i < r : i > r) || (--s, n.click(), this.window.requestAnimationFrame(c));
		};
		c();
	}
	ensureLayout(e) {
		if (!this.mounted) return !1;
		let t = e ?? this.findWorldPopup();
		if (!t || !t.isConnected) return !1;
		let n = !1, r = this.findEntriesList(), i = Array.from(t.querySelectorAll(":scope > .th-modern-wi-native-shell"));
		for (let e of i) this.shell && e !== this.shell && (r && e.contains(r) || (e.remove(), n = !0));
		if (!this.shell || !this.shell.isConnected || this.shell.parentElement !== t) {
			let e = t.querySelector(":scope > .th-modern-wi-native-shell");
			e ? this.shell = e : (this.shell = X(this.document, "div", "th-modern-wi-native-shell"), t.append(this.shell), n = !0);
		}
		let a = this.shell.querySelector(":scope > .th-modern-wi-worldbar");
		a || (a = X(this.document, "div", "th-modern-wi-worldbar"), this.shell.prepend(a), n = !0);
		let o = this.shell.querySelector(":scope > .th-modern-wi-toolbar");
		o || (o = X(this.document, "div", "th-modern-wi-toolbar"), a.after(o), n = !0);
		let s = this.shell.querySelector(":scope > .th-modern-wi-native-main");
		s || (s = X(this.document, "div", "th-modern-wi-native-main"), this.shell.append(s), n = !0);
		let c = s.querySelector(":scope > .th-modern-wi-native-editor");
		c || (c = X(this.document, "div", "th-modern-wi-native-editor"), s.append(c), n = !0);
		let l = s.querySelector(":scope > .th-modern-wi-native-list");
		l || (l = X(this.document, "div", "th-modern-wi-native-list"), s.insertBefore(l, c), n = !0), this.worldbar = a, this.toolbar = o, this.main = s, this.listPane = l, this.editorPane = c;
		let u = [
			a,
			o,
			s
		], d = Array.from(this.shell.children).filter((e) => u.includes(e));
		if (u.some((e, t) => d[t] !== e)) {
			for (let e of u) this.shell.append(e);
			n = !0;
		}
		l.nextElementSibling !== c && (s.append(l, c), n = !0), r && r.parentElement !== l && (df(r, l, this.moved), n = !0);
		let f = t.querySelector("#world_create_button")?.closest(".flex-container");
		f && f.parentElement !== a && (df(f, a, this.moved), n = !0);
		let p = t.querySelector("#world_info_search")?.closest(".flex-container");
		p && p.parentElement !== o && (df(p, o, this.moved), n = !0), this.ensureToolbarButtons(o, t), this.ensureListFooter(l, t);
		let m = this.findWorldInfo()?.querySelector(":scope > .th-modern-drawer-titlebar .th-modern-drawer-actions");
		if (m) {
			let e = m.firstElementChild;
			for (let t of ["#WI_panel_pin_div", "#WorldInfoheader + .flex-container .notes-link"]) {
				let n = this.findWorldInfo()?.querySelector(t);
				n && n.parentElement !== m && df(n, m, this.moved, e);
			}
		}
		return this.isNarrowMode() || this.multiSelect || c.childElementCount || (this.selectedEntry && this.selectedEntry.isConnected ? this.ensureEntryEditor(this.selectedEntry) : this.selectFirstEntry()), this.syncWorldAvailability(), this.syncResponsiveMode(), this.observeNativeEditor(), this.observePopup(), n;
	}
	observePopup() {
		let e = this.findWorldPopup();
		e && this.observedPopup !== e && (this.popupObserver?.disconnect(), this.observedPopup = e, this.popupObserver = new this.window.MutationObserver((e) => {
			e.some((e) => {
				if (e.type !== "childList") return !1;
				for (let t = 0; t < e.addedNodes.length; t++) {
					let n = e.addedNodes[t];
					if (n instanceof HTMLElement && (n.id === "world_popup_entries_list" || n.id === "world_create_button" || n.id === "world_info_search" || n.classList.contains("th-modern-wi-native-shell") || n.classList.contains("flex-container"))) return !0;
				}
				return !1;
			}) && this.scheduleLayoutReconciliation();
		}), this.popupObserver.observe(e, { childList: !0 }));
	}
	scheduleLayoutReconciliation() {
		this.pendingReconcileFrame ||= this.window.requestAnimationFrame(() => {
			this.pendingReconcileFrame = 0, this.mounted && this.ensureLayout();
		});
	}
	bindEvents() {
		this.documentClickHandler = (e) => {
			let t = sf(e.target);
			this.moreMenu?.open && t && !this.moreMenu.contains(t) && (this.moreMenu.open = !1), uf(e.target) && this.onEntryClick(e);
		}, this.documentKeyDownHandler = (e) => this.onEntryKeyDown(e), this.documentChangeHandler = (e) => {
			let t = sf(e.target);
			e.type === "change" && t?.matches("#world_editor_select") && this.syncSelectedWorld();
			let n = cf(e.target);
			n && n.parentElement === this.observedList && this.scheduleSummaryUpdate(n);
		}, this.document.addEventListener("click", this.documentClickHandler, !0), this.document.addEventListener("keydown", this.documentKeyDownHandler, !0), this.document.addEventListener("input", this.documentChangeHandler, !0), this.document.addEventListener("change", this.documentChangeHandler, !0), typeof this.window.$ == "function" && (this.worldSelectChangeHandler = () => this.syncSelectedWorld(), this.worldSelect = this.window.$(this.document), this.worldSelect.on("change.thModernWorldInfo_modern_ui", "#world_editor_select", this.worldSelectChangeHandler)), this.observer = new this.window.MutationObserver((e) => {
			if (this.isEnhancing) return;
			let t = !1, n = !1, r = !1;
			for (let i of e) {
				let e = i.target;
				if (i.type === "attributes") {
					e.nodeType === 1 && e.classList.contains("world_entry") && !e.classList.contains("dormant") && e.parentElement === this.observedList && (this.dirtyEntries.add(e), r = !0);
					continue;
				}
				if (i.addedNodes.length === 0 && i.removedNodes.length === 0) continue;
				if (this.observedEditorSelect?.contains(e)) {
					n = !0, t = !0;
					continue;
				}
				if (e === this.listPane) {
					t = !0, this.needsFullEntryScan = !0;
					continue;
				}
				if (e === this.observedList) {
					t = !0;
					for (let e of i.addedNodes) e.nodeType === 1 && e.classList.contains("world_entry") && (this.dirtyEntries.add(e), r = !0);
					continue;
				}
				if (e.nodeType === 1 && e.closest(".th-modern-wi-row-summary") || (i.addedNodes.length === 0 || Array.from(i.addedNodes).every((e) => e.nodeType === 1 && e.classList.contains("th-modern-wi-row-summary"))) && (i.removedNodes.length === 0 || Array.from(i.removedNodes).every((e) => e.nodeType === 1 && e.classList.contains("th-modern-wi-row-summary")))) continue;
				let a = e.nodeType === 1 ? e.closest(".world_entry") : null;
				a && a.parentElement === this.observedList && (Rf(a) || a.querySelector(`:scope > form.world_entry_form > .inline-drawer > .inline-drawer-header.${Vd}`)?.classList.remove(Vd), this.dirtyEntries.add(a), r = !0);
			}
			t && !this.findWorldInfo()?.classList.contains("openDrawer") && (this.checkEntriesOnOpen = !0), n && this.restoreNativeWorldEditor(), (t || r) && this.scheduleEnhance();
		}), this.observeNativeEditor(), this.observePopup();
	}
	observeNativeEditor() {
		if (!this.observer) return;
		let e = this.findEntriesList() ?? void 0, t = this.document.querySelector("#world_editor_select") ?? void 0;
		if (this.observedList === e && this.observedEditorSelect === t) return;
		let n = this.observedEditorSelect && this.observedEditorSelect !== t;
		this.observer.disconnect(), this.listPane && this.observer.observe(this.listPane, { childList: !0 }), e && this.observer.observe(e, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["class"]
		}), t && this.observer.observe(t, {
			childList: !0,
			subtree: !0
		}), this.observedList = e, this.observedEditorSelect = t, e && (this.needsFullEntryScan = !0), n && this.restoreNativeWorldEditor();
	}
	restoreNativeWorldEditor() {
		let e = this.observedEditorSelect;
		if (!e?.isConnected) return;
		let t = this.selectedWorldName, n = !1;
		if (e.value === "" && t) {
			let r = Array.from(e.options).find((e) => e.value !== "" && e.textContent === t);
			r && (r.selected = !0, n = !0);
		}
		let r = this.observedList, i = r?.style.display === "none";
		if (i || (this.reloadedHiddenList = void 0), r && this.findWorldInfo()?.classList.contains("openDrawer")) {
			let t = this.document.querySelector("#world_info_search")?.value, a = this.checkEntriesOnOpen && !t && !r.querySelector(":scope > .world_entry");
			this.checkEntriesOnOpen = !1, e.value !== "" && !this.deleteBusy && (a || i && this.reloadedHiddenList !== r) && (n = !0);
		}
		n && (i && (this.reloadedHiddenList = r), this.window.$ ? this.window.$(e).trigger("change") : e.dispatchEvent(new Event("change", { bubbles: !0 }))), this.syncSelectedWorld();
	}
	scheduleEnhance() {
		this.mounted && !this.pendingEnhance && (this.pendingEnhance = this.window.requestAnimationFrame(() => {
			this.pendingEnhance = 0, this.mounted && (this.ensureLayout(), this.syncSelectedWorld(), this.enhanceEntries(), this.restoreSelectionAfterRender());
		}));
	}
	clearTitleRecheck() {
		this.titleRecheckTimer &&= (this.window.clearTimeout(this.titleRecheckTimer), 0), this.titleRecheckAttempt = 0;
	}
	scheduleTitleRecheck() {
		if (!this.mounted || this.titleRecheckTimer || this.unresolvedTitleEntries.size === 0) return;
		let e = Wd[Math.min(this.titleRecheckAttempt, Wd.length - 1)];
		this.titleRecheckTimer = this.window.setTimeout(() => {
			if (this.titleRecheckTimer = 0, !this.mounted) return;
			let e = this.findEntriesList(), t = [];
			this.isEnhancing = !0;
			try {
				for (let n of this.unresolvedTitleEntries) !n.isConnected || e && n.parentElement !== e || n.classList.contains("dormant") || zf(this.document, n) || t.push(n);
			} finally {
				this.isEnhancing = !1;
			}
			this.unresolvedTitleEntries.clear();
			for (let e of t) this.unresolvedTitleEntries.add(e);
			this.titleRecheckAttempt += 1, this.unresolvedTitleEntries.size > 0 && this.titleRecheckAttempt < Wd.length && this.scheduleTitleRecheck();
		}, e);
	}
	enhanceEntries() {
		let e = this.findEntriesList();
		if (!e) return;
		if (this.needsFullEntryScan) {
			this.needsFullEntryScan = !1;
			for (let t of e.children) t.classList.contains("world_entry") && this.dirtyEntries.add(t);
		}
		if (this.dirtyEntries.size === 0) return;
		let t = typeof performance < "u" ? performance.now() : Date.now(), n = 0, r = this.multiSelect || this.selectedUids.size > 0;
		this.isEnhancing = !0;
		try {
			for (let i of this.dirtyEntries) if (this.dirtyEntries.delete(i), i.isConnected && i.parentElement === e && !i.classList.contains("dormant")) {
				if (zf(this.document, i) ? this.unresolvedTitleEntries.delete(i) : this.unresolvedTitleEntries.add(i), r) {
					let e = $d(i);
					i.classList.toggle(Nd, e !== void 0 && this.selectedUids.has(e));
				}
				if (n += 1, n >= Hd && this.dirtyEntries.size > 0 && (typeof performance < "u" ? performance.now() : Date.now()) - t >= Ud) break;
			}
		} finally {
			this.isEnhancing = !1;
		}
		this.unresolvedTitleEntries.size > 0 && (this.titleRecheckAttempt = 0, this.scheduleTitleRecheck()), this.dirtyEntries.size > 0 && this.scheduleEnhance();
	}
	restoreSelectionAfterRender() {
		this.selectedEntry?.isConnected || (this.clearSelection(), this.mobileDetailOpen = !1, this.syncResponsiveMode(), this.isNarrowMode() || this.selectFirstEntry());
	}
	restoreUnavailableWorldControls() {
		for (let e of this.unavailableWorldControls) e.inert = !1;
		this.unavailableWorldControls.clear();
	}
	get deleteBusy() {
		let e = nf(this.document);
		return this.deletingWorldName === e || Zd.has(e);
	}
	syncWorldAvailability() {
		if (!this.shell || !this.main) return;
		let e = nf(this.document), t = e === "", n = this.deleteBusy, r = Zd.get(e);
		if (r && this.deletingWorldName !== e && this.observedWorldWrite !== r) {
			this.observedWorldWrite = r;
			let e = () => {
				this.mounted && this.observedWorldWrite === r && (this.observedWorldWrite = void 0, this.syncWorldAvailability());
			};
			r.then(e, e);
		}
		n ? this.main.setAttribute("aria-busy", "true") : this.main.removeAttribute("aria-busy"), this.multiButton && (this.multiButton.disabled = n), this.deleteSelectedButton && (this.deleteSelectedButton.disabled = n), this.shell.classList.toggle("th-modern-wi-no-world", t);
		let i = this.main.querySelector(":scope > .th-modern-wi-empty-world");
		if (i || (i = X(this.document, "p", "th-modern-wi-empty-world"), i.textContent = "选择世界书以查看条目", this.main.prepend(i)), i.hidden = !t, this.restoreUnavailableWorldControls(), t || n) {
			let e = [
				this.toolbar,
				n ? this.main : void 0,
				...this.shell.querySelectorAll("#world_popup_export, #world_popup_name_button, #world_duplicate, #world_popup_delete")
			];
			for (let t of e) t && !t.inert && (t.inert = !0, this.unavailableWorldControls.add(t));
		}
	}
	syncSelectedWorld() {
		if (!this.document.getElementById("world_editor_select")) return;
		this.syncWorldAvailability();
		let e = nf(this.document);
		if (e !== this.selectedWorldName) {
			this.selectedWorldName = e, this.worldRevision += 1, this.clearSelection(), this.cancelPendingSummaryUpdates(), this.clearTitleRecheck(), this.dirtyEntries.clear(), this.unresolvedTitleEntries.clear(), this.needsFullEntryScan = !0, this.selectedUids.clear(), Xd.clear();
			for (let e of this.document.querySelectorAll(".world_entry")) e.classList.remove(Nd);
			this.updateDeleteSelectedButton();
		}
	}
	onEntryKeyDown(e) {
		if (this.deleteBusy || e.repeat || e.key !== "Enter" && e.key !== " ") return;
		let t = sf(e.target)?.closest(".th-modern-wi-row-summary"), n = t ? uf(t) : null;
		n && (e.preventDefault(), e.stopImmediatePropagation(), e.stopPropagation(), this.multiSelect ? this.toggleEntrySelected(n) : this.selectEntry(n));
	}
	onEntryClick(e) {
		if (this.deleteBusy) return;
		let t = uf(e.target);
		if (!t) return;
		let n = sf(e.target);
		this.nativeEditorToggleEntry === t && n?.closest(".inline-drawer-toggle") || (this.multiSelect ? (e.preventDefault(), e.stopImmediatePropagation(), e.stopPropagation(), this.toggleEntrySelected(t)) : (e.preventDefault(), e.stopImmediatePropagation(), e.stopPropagation(), this.selectEntry(t)));
	}
	selectFirstEntry() {
		if (this.selectedEntry?.isConnected || this.multiSelect || this.deleteBusy) return;
		let e = nf(this.document);
		if (!e) return;
		let t = this.findEntriesList()?.querySelectorAll(":scope > .world_entry"), n = t && Array.from(t).find((t) => {
			let n = tf(t);
			return n === void 0 || n === e;
		});
		n && this.selectEntry(n);
	}
	clearSelection() {
		this.cancelPendingEditorRetry(), this.cancelPendingSummaryUpdates(this.selectedEntry), this.selectedEntry?.classList.remove(Rd), this.detachEntryEditor(), this.selectedEntry?.classList.remove(Md), this.selectedEntry = void 0, this.mobileDetailOpen = !1, this.shell?.classList.toggle(Id, !1), this.findWorldInfo()?.classList.toggle(Ld, !1);
	}
	selectEntry(e) {
		let t = nf(this.document), n = tf(e);
		!t || n !== void 0 && n !== t || (this.selectedEntry === e ? (this.editorPane?.childElementCount || this.ensureEntryEditor(e), this.openMobileDetail()) : (this.clearSelection(), this.selectedEntry = e, e.classList.add(Md), this.ensureEntryEditor(e), this.openMobileDetail()));
	}
	ensureEntryEditor(e) {
		if (e.classList.contains(Rd)) return;
		if (this.cancelPendingEditorRetry(), zf(this.document, e), Wf(this.document, e)) {
			this.attachEntryEditor(e);
			return;
		}
		let t = e.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-header .inline-drawer-toggle"), n = e.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet");
		if (t && !n?.querySelector(".world_entry_edit")) {
			this.nativeEditorToggleEntry = e;
			try {
				t.click();
			} finally {
				this.nativeEditorToggleEntry = void 0;
			}
			e.classList.add(Rd);
		}
		let r = 0, i = this.editorRetryRevision, a = () => {
			this.mounted && this.selectedEntry === e && i === this.editorRetryRevision && (r += 1, Wf(this.document, e) ? (e.classList.remove(Rd), this.attachEntryEditor(e)) : r > 20 ? e.classList.remove(Rd) : this.pendingEditorRetry = this.window.setTimeout(() => {
				this.pendingEditorRetry = 0, a();
			}, 50));
		};
		a();
	}
	cancelPendingEditorRetry() {
		this.editorRetryRevision += 1, this.pendingEditorRetry &&= (this.window.clearTimeout(this.pendingEditorRetry), 0);
	}
	cancelPendingSummaryUpdates(e) {
		if (e) {
			let t = this.pendingSummaryUpdates.get(e);
			t !== void 0 && (this.window.cancelAnimationFrame(t), this.pendingSummaryUpdates.delete(e));
		} else {
			for (let e of this.pendingSummaryUpdates.values()) this.window.cancelAnimationFrame(e);
			this.pendingSummaryUpdates.clear();
		}
	}
	detachEntryEditor() {
		let e = this.selectedEntry;
		for (let e of this.editorMoved) e.node.nodeType === 1 && e.node.classList.remove("th-modern-wi-active-editor-content");
		ff(this.editorMoved), e && Lf(e), this.editorPane?.replaceChildren();
	}
	attachEntryEditor(e) {
		if (!this.editorPane || this.selectedEntry !== e) return;
		let t = e.querySelector(":scope > form.world_entry_form > .inline-drawer > .inline-drawer-content.inline-drawer-outlet");
		if (!t || t.closest(".th-modern-wi-native-editor")) return;
		this.detachEntryEditor();
		let n = mf(this.document, "menu_button th-modern-wi-mobile-back", "返回世界书条目列表", "fa-solid fa-arrow-left");
		n.append(X(this.document, "span", "", "返回条目列表")), n.addEventListener("click", (e) => {
			e.preventDefault(), this.closeMobileDetail();
		});
		let r = X(this.document, "div", `${e.className} th-modern-wi-editor-entry-host`);
		for (let t of Array.from(e.attributes)) t.name !== "class" && r.setAttribute(t.name, t.value);
		let i = X(this.document, "form", "world_entry_form"), a = X(this.document, "div", "inline-drawer"), o = () => Lf(e, r);
		r.addEventListener("input", o), r.addEventListener("change", o), i.append(a), r.append(i), this.editorPane.replaceChildren(n, r), t.classList.add("th-modern-wi-active-editor-content"), df(t, a, this.editorMoved), Lf(e, r);
	}
	toggleMultiSelect() {
		this.deleteBusy || (this.multiSelect = !this.multiSelect, this.findWorldInfo()?.classList.toggle(Pd, this.multiSelect), this.multiButton?.classList.toggle("active", this.multiSelect), this.multiSelect || this.clearSelectedEntries(), this.updateDeleteSelectedButton());
	}
	getPageEntries() {
		let e = this.findEntriesList(), t = this.selectedWorldName;
		return !e || !t ? [] : Array.from(e.querySelectorAll(":scope > .world_entry")).filter((e) => tf(e) === t);
	}
	selectCurrentPage() {
		if (!this.deleteBusy && (this.syncSelectedWorld(), this.selectedWorldName)) {
			for (let e of this.getPageEntries()) {
				let t = $d(e);
				t !== void 0 && (this.selectedUids.add(t), e.classList.add(Nd));
			}
			this.updateDeleteSelectedButton();
		}
	}
	clearSelectedEntries() {
		this.selectedUids.clear();
		for (let e of this.document.querySelectorAll(".world_entry")) e.classList.remove(Nd);
		this.updateDeleteSelectedButton();
	}
	toggleEntrySelected(e) {
		this.syncSelectedWorld();
		let t = $d(e);
		t !== void 0 && this.selectedWorldName && tf(e) === this.selectedWorldName && (this.selectedUids.has(t) ? (this.selectedUids.delete(t), e.classList.remove(Nd)) : (this.selectedUids.add(t), e.classList.add(Nd)), this.updateDeleteSelectedButton());
	}
	updateDeleteSelectedButton() {
		if (!this.selectionBar) return;
		let e = this.selectedUids.size, t = this.multiSelect ? this.getPageEntries().length : 0;
		this.selectionBar.hidden = !this.multiSelect, this.selectPageButton && (this.selectPageButton.disabled = t === 0 || this.deleteBusy, gf(this.selectPageButton, `全选当前页 ${t} 条`, `全选当前页的 ${t} 条条目（不会影响其他分页）`)), this.clearSelectionButton && (this.clearSelectionButton.disabled = e === 0 || this.deleteBusy, gf(this.clearSelectionButton, "清空选择", e ? `清空已选的 ${e} 条（含其他分页）` : "清空选择")), this.deleteSelectedButton && (this.deleteSelectedButton.hidden = e === 0, this.deleteSelectedButton.disabled = this.deleteBusy, gf(this.deleteSelectedButton, `删除已选 ${e} 条（全书）`, `删除全书已选的 ${e} 条条目（跨页累计，不是仅当前页）`));
	}
	async resolveSelectedEntryNames(e, t, n) {
		let r = [], i = [];
		for (let a of e) {
			let e = n?.querySelector(`.world_entry[uid="${a}"]`);
			e && tf(e) === t ? r.push(Ff(e).text) : (r.push(""), i.push(a));
		}
		if (i.length) try {
			let n = await this.window.SillyTavern.getContext().loadWorldInfo(t), i = rf(n) && rf(n.entries) ? n.entries : null, a = /* @__PURE__ */ new Map();
			if (i) for (let [e, t] of Object.entries(i)) {
				if (!rf(t)) continue;
				let n = ef(t.uid === void 0 ? e : t.uid), r = typeof t.comment == "string" ? t.comment.trim() : "";
				n !== void 0 && r && a.set(n, r);
			}
			e.forEach((e, t) => {
				r[t] || (r[t] = a.get(e) ?? "");
			});
		} catch (e) {
			console.warn("[现代化界面] 读取世界书条目标题失败，确认文案将回退为 UID", e);
		}
		return r.map((t, n) => t || `UID ${e[n]}`);
	}
	async deleteSelectedEntries() {
		this.syncSelectedWorld();
		let e = Array.from(this.selectedUids);
		if (!e.length) return;
		let t = nf(this.document);
		if (!t) {
			toastr.error("无法确定当前正在编辑的世界书");
			return;
		}
		if (this.deletingWorldName || Zd.has(t)) {
			this.window.toastr?.info?.("上一次世界书删除仍在等待结果，请稍后再试。");
			return;
		}
		let n = this.findWorldPopup(), r = this.worldRevision, i = () => this.mounted && this.worldRevision === r && nf(this.document) === t && this.findWorldPopup() === n, a = this.findEntriesList(), o = new Set(this.getPageEntries().map($d).filter((e) => e !== void 0)), s = e.filter((e) => !o.has(e)).length, c = await this.resolveSelectedEntryNames(e.slice(0, 5), t, a), l = e.length > c.length ? ` 等 ${e.length} 项` : "", u = s > 0 ? `\n其中 ${s} 条不在当前页（跨页累计选择）。` : "", d = `确认从「${t}」删除 ${e.length} 个世界书条目？\n${c.join("、")}${l}${u}`;
		if (!this.window.confirm(d) || !i()) return;
		let f = new Set(e);
		this.deletingWorldName = t, this.syncWorldAvailability();
		let p;
		try {
			let e = this.window.SillyTavern.getContext(), n = e.getRequestHeaders?.();
			if (!n) throw Error("宿主不支持验证世界书版本，请使用原生删除功能");
			let r = async (e, r) => {
				let i = await this.window.fetch("/api/worldinfo/get", {
					method: "POST",
					headers: n,
					body: JSON.stringify({ name: t }),
					cache: "no-cache",
					signal: e
				});
				if (!i.ok) throw Error(r);
				return i.json();
			}, a = await kd(async (n) => {
				let a = await e.loadWorldInfo(t);
				if (n.aborted || !i()) return;
				if (!a) throw Error(`无法读取世界书“${t}”`);
				let o = Dd(a), s = await r(n, "无法验证世界书是否被其他窗口修改");
				if (n.aborted || !i()) return;
				let c = await e.loadWorldInfo(t);
				if (!n.aborted && i()) {
					if (Ed(o, s, c)) throw Error("世界书已更改，请检查并刷新后重试");
					return of(c, f, this.window);
				}
			}, "读取世界书超时，请重试");
			if (!a || !i() || !this.findWorldInfo()?.classList.contains("openDrawer")) return;
			let o = Dd(a);
			p = Promise.resolve().then(async () => {
				this.slowWriteTimer = this.window.setTimeout(() => {
					i() && this.window.toastr?.info?.("宿主仍在保存这本世界书。可以切换到其他书，保存结束后再编辑这本书。");
				}, Od), await e.saveWorldInfo(t, a, !0), this.window.clearTimeout(this.slowWriteTimer);
				let n = "无法确认世界书已保存，请重新加载酒馆后核对条目";
				if (Dd(await kd((e) => r(e, n), n)) !== o) throw Error(n);
			}), Zd.set(t, p), await p;
		} catch (e) {
			console.error("[现代化界面] 世界书批量删除失败", e), i() && toastr.error(`删除世界书条目失败：${af(e)}`);
			return;
		} finally {
			this.window.clearTimeout(this.slowWriteTimer), p && Zd.delete(t), this.deletingWorldName = void 0, this.mounted && this.syncWorldAvailability();
		}
		if (i()) {
			this.clearSelection(), this.clearSelectedEntries();
			try {
				await this.window.SillyTavern.getContext().reloadWorldInfoEditor(t);
			} catch (e) {
				console.error("[现代化界面] 世界书删除成功，但编辑器刷新失败", e), i() && toastr.error("条目已删除，但世界书编辑器刷新失败，请手动刷新");
			}
		}
	}
};
function Kf(e) {
	let t = H(), n = U(), r, i, a = null, o = 0, s = [], c = () => t.querySelector("#WorldInfo"), l = () => {
		for (let e of s) n.clearTimeout(e);
		s = [];
	}, u = () => {
		let e = r?.destroy() ?? !1;
		return r = void 0, e;
	}, d = (t, n) => {
		!t || !n ? (i?.destroy(), i = void 0) : i ? i.setEnabled(n) : i = Td({
			enabled: n,
			onEnabledChange: (t) => {
				e.settings.modernWorldSelect = t;
			}
		});
	}, f = () => {
		o = 0;
		let n = e.is_active && e.settings.modernWorldInfoEditor, i = c();
		i !== a && u(), b(i);
		let s = i?.classList.contains("openDrawer") ?? !1;
		i?.classList.toggle(Ad, n && (s || !!r)), n && s ? (r ??= new Gf(), r.mount()) : n ? r?.closeMobileDetail() : u() && qf(t), d(n, e.settings.modernWorldSelect);
	}, p = (e) => {
		if (sf(e.target)?.closest("#WIDrawerIcon, .drawer-toggle:has(#WIDrawerIcon), [data-target=\"WorldInfo\"]")) {
			m(), l();
			for (let e of [120, 260]) {
				let t = n.setTimeout(() => {
					s = s.filter((e) => e !== t), m();
				}, e);
				s.push(t);
			}
		}
	};
	t.addEventListener("click", p, !0);
	let m = () => {
		o ||= n.requestAnimationFrame(f);
	}, h = new n.MutationObserver(m), g = /* @__PURE__ */ new Set([
		"WorldInfo",
		"wi-holder",
		"wiTopBlock",
		"WIMultiSelector",
		"world_info",
		"world_popup",
		"world_create_button",
		"world_popup_entries_list",
		"world_editor_select"
	]), v = (e) => {
		if (e.nodeType !== 1) return !1;
		let t = e;
		return g.has(t.id) ? !0 : t.closest("#chat, #toast-container") ? !1 : t.firstElementChild ? t.querySelector("#WorldInfo, #wi-holder, #wiTopBlock, #WIMultiSelector, #world_info, #world_popup, #world_create_button, #world_popup_entries_list, #world_editor_select") !== null : !1;
	}, y = new n.MutationObserver((e) => {
		for (let t of e) if (!(t.target.nodeType === 1 && t.target.closest("#chat, #toast-container"))) {
			for (let e of t.addedNodes) if (v(e)) {
				m();
				return;
			}
			for (let e of t.removedNodes) if (v(e)) {
				m();
				return;
			}
		}
	});
	y.observe(t.body, {
		childList: !0,
		subtree: !0
	});
	function b(e) {
		e !== a && (h.disconnect(), a = e, e && h.observe(e, {
			attributes: !0,
			attributeFilter: ["class"]
		}));
	}
	let x = qn(() => [
		e.is_active,
		e.settings.modernWorldInfoEditor,
		e.settings.modernWorldSelect
	], m, { immediate: !0 });
	return { destroy() {
		x(), h?.disconnect(), y.disconnect(), t.removeEventListener("click", p, !0), l(), o &&= (n.cancelAnimationFrame(o), 0), c()?.classList.remove(Ad), i?.destroy(), i = void 0, u() && qf(t);
	} };
}
function qf(e) {
	let t = nf(e);
	if (t) try {
		SillyTavern.getContext().reloadWorldInfoEditor(t, !0);
	} catch (e) {
		console.error("[现代化界面] 恢复原生世界书编辑器失败", e), toastr.error("恢复原生世界书编辑器失败，请手动刷新");
	}
}
// src/index.ts
var Jf = "th-modern-enabled", Yf = "th-modern-persona-management", Xf = "th-modern-two-column", Zf = "th-modern-three-column", Qf = "th-modern-docked-drawer", $f = "th-modern-main-fill", ep = "th-modern-floating-input", tp = "th-modern-single-line-input", np = "th-modern-reduce-motion", rp = "th-modern-reduce-advanced-effects", ip = "th-modern-sidebar-collapsed", ap = "th-modern-auto-collapse", op = "th-modern-sidebar-temp-expanded", sp = "th-modern-resizing", cp = "th-modern-drawer-fullscreen", lp = "th-modern-drawer-open", up = "th-modern-drawer-switching", dp = "th-modern-quick-replies-collapsed", fp = "th-modern-sidebar", pp = "th-modern-sidebar-resize-handle", mp = "th-modern-overlay-resize-handle", hp = "th-modern-quick-reply-toggle", gp = "th-modern-topbar-label", _p = "th-modern-drawer-titlebar", vp = "th-modern-drawer-title", yp = "th-modern-drawer-actions", bp = "th-modern-drawer-close", xp = "th-modern-drawer-fullscreen-toggle", Sp = "th-modern-drawer-fullscreen-content", Cp = "th-modern-drawer-active", wp = "thModernFullscreenPinned", Tp = "thModernFullscreenWasPinned", Ep = "thModernDockedPinned", Dp = "thModernDockedWasPinned", Op = "th-modern-api-source-group", kp = "th-modern-api-footer", Ap = "SillyTavern", jp = "TavernHelper.modernLayout.dispose", Mp = "TavernHelper.modernLayout.runtimes", Np = "TavernHelper.modernLayout.sidebarCollapsed", Pp = "TavernHelper.modernLayout.recentCollapsed", Fp = "(min-width: 900px) and (max-width: 1199.98px)", Ip = "(min-width: 900px)", Lp = 320, Rp = 460, zp = 720, Bp = 24, Vp = 480, Hp = 1e3, Up = "--th-modern-left-nav-height", Wp = "--th-modern-input-height", Gp = "--th-modern-input-stack-offset", Kp = "--th-modern-quick-reply-max-height", qp = "--th-modern-quick-reply-reserve-height", Jp = 66, Yp = 240, Xp = 44, Zp = 12, Qp = "modern-ui", $p = "0.3.2", em = !1, tm = !1;
function nm(e, t, n, r) {
	return typeof e != "number" || !Number.isFinite(e) ? r : Math.min(Math.max(e, t), n);
}
function rm() {
	let e = H();
	return e.body ? [e.documentElement, e.body] : [e.documentElement];
}
function im(e) {
	return ru(e, !1);
}
function am(e, t) {
	let n = iu(e, t);
	n.ok || console.warn(`[${xl}] 保存浏览器状态失败。`, n.error);
}
function om(e, t) {
	rm().forEach((n) => {
		n.style.getPropertyValue(e) !== t && n.style.setProperty(e, t);
	});
}
function Q(e) {
	rm().forEach((t) => {
		t.style.getPropertyValue(e) && t.style.removeProperty(e);
	});
}
function sm(e, t) {
	let n = Number.parseFloat(e);
	return Number.isFinite(n) ? n : t;
}
function cm(e, t, n) {
	e.forEach((e) => {
		e.style.getPropertyValue(t) !== n && e.style.setProperty(t, n);
	});
}
function lm(e, t) {
	let n = $("<button>").attr({
		type: "button",
		title: e.date_long ? `${e.char_name} - ${e.chat_name}\n${e.date_long}` : `${e.char_name} - ${e.chat_name}`
	}).addClass("th-modern-recent-chat").toggleClass("is-current", $l(e)).on("click", () => t(e)), r = $("<span>").addClass("th-modern-recent-avatar");
	$("<img>").attr({
		src: e.char_thumbnail || "img/ai4.png",
		alt: e.char_name || "聊天头像"
	}).appendTo(r);
	let i = $("<span>").addClass("th-modern-recent-main");
	$("<span>").addClass("th-modern-recent-title").text(e.char_name ? `${e.char_name} - ${e.chat_name}` : e.chat_name ?? e.file_name).appendTo(i), $("<span>").addClass("th-modern-recent-message").text(e.mes || "无最近消息").appendTo(i);
	let a = $("<span>").addClass("th-modern-recent-meta");
	return $("<span>").text(e.date_short ?? "").appendTo(a), $("<span>").text(`${e.chat_items ?? 0} 条`).appendTo(a), n.append(r, i, a);
}
async function um(e, t, n) {
	let r = Zl(e.chat_name ?? e.file_name);
	if (!r) throw Error("最近聊天缺少聊天文件名。");
	let i = U?.() ?? window, a = J(), o = i.SillyTavern?.saveSettingsDebounced ?? a?.saveSettingsDebounced ?? i.saveSettingsDebounced, s = i.SillyTavern?.openGroupChat ?? a?.openGroupChat ?? i.openGroupChat, c = i.SillyTavern?.selectCharacterById ?? a?.selectCharacterById ?? i.selectCharacterById, l = i.SillyTavern?.openCharacterChat ?? a?.openCharacterChat ?? i.openCharacterChat;
	if (e.is_group && e.group) {
		if (!Gl(e.group)) throw Error("未找到对应群组。");
		if (String(J().groupId ?? "") !== e.group) {
			let r = await t.openGroupById(e.group);
			if (n(), !r && String(J().groupId ?? "") !== e.group) throw Error("群组切换被聊天保存或生成状态阻止。");
		}
		if (String(J().groupId ?? "") !== e.group) throw Error("群组未能正确激活。");
		if (t.setActiveGroup(e.group), o?.(), Zl(J().getCurrentChatId?.()) !== r && (await s?.(e.group, r), n()), String(J().groupId ?? "") !== e.group || Zl(J().getCurrentChatId?.()) !== r) throw Error("群组聊天不存在或未能正确打开。");
	} else if (e.avatar) {
		let i = () => {
			let e = J().characters;
			return Array.isArray(e) ? e : Hl();
		}, a = i().findIndex((t) => t?.avatar === e.avatar);
		if (a === -1) throw Error("未找到对应角色。");
		if (!await Ql(e.avatar, r)) throw n(), Error("角色聊天已不存在。");
		if (n(), a = i().findIndex((t) => t?.avatar === e.avatar), a === -1) throw Error("角色已不存在。");
		await c?.(a), n();
		let s = i()[Number(J().characterId)];
		if (J().groupId || s?.avatar !== e.avatar) throw Error("角色切换被聊天保存或生成状态阻止。");
		if (t.setActiveCharacter(e.avatar), o?.(), Zl(J().getCurrentChatId?.()) !== r) {
			if (!await Ql(e.avatar, r)) throw n(), Error("角色聊天已不存在。");
			if (n(), J().groupId || i()[Number(J().characterId)]?.avatar !== e.avatar) throw Error("角色已不再处于激活状态。");
			t.setActiveCharacter(e.avatar), await l?.(r), n();
		}
		let u = i()[Number(J().characterId)];
		if (J().groupId || u?.avatar !== e.avatar || Zl(J().getCurrentChatId?.()) !== r) throw Error("角色聊天未能正确打开。");
	} else throw Error("最近聊天缺少角色或群组标识。");
}
function dm(e, t) {
	let n = String(e ?? "").replace(/\s+/g, " ").trim();
	if (n) {
		if (t === "version") {
			let e = n.match(/^(.+?)\s+v?\d+(?:\.\d+){1,3}(?:[-+][0-9a-z.-]+)?(?:\s|$)/i);
			if (!e) return;
			n = e[1].trim();
		} else t === "logo" && (n = n.replace(/\s+(?:logo|徽标|標誌|标志)$/i, "").trim());
		if (!(!n || n.length > 64 || n.includes("://"))) return n;
	}
}
function fm(e = H()) {
	for (let t of [
		".welcomeHeaderVersionDisplay",
		"#version_display_welcome",
		"#version_display"
	]) {
		let n = dm(e.querySelector(t)?.textContent, "version");
		if (n) return n;
	}
	return dm(e.querySelector("meta[name=\"application-name\"]")?.content, "plain") || dm(e.querySelector(".welcomePanel .welcomeHeaderLogo")?.alt, "logo") || (dm(e.title, "plain") ?? Ap);
}
function pm(e) {
	let t = U(), n = H(), r = $("<div>").attr("id", fp).addClass("th-modern-sidebar recentChat"), i = $("<div>").addClass("th-modern-sidebar-brand"), a = $("<span>").addClass("th-modern-brand-main").appendTo(i), o = $("<img>").addClass("th-modern-brand-logo welcomeHeaderLogo").attr("src", "img/logo.png").appendTo(a), s = $("<span>").addClass("th-modern-brand-name").appendTo(a), c = () => {
		let e = fm(n);
		s.text(e), o.attr("alt", `${e} Logo`);
	};
	c();
	let l = new t.MutationObserver(c);
	[
		".welcomeHeaderVersionDisplay",
		"#version_display_welcome",
		"#version_display"
	].forEach((e) => {
		let t = n.querySelector(e);
		t && l.observe(t, {
			childList: !0,
			characterData: !0,
			subtree: !0
		});
	});
	let u = $("<button>").attr({
		type: "button",
		title: "折叠侧边栏",
		"aria-pressed": "false"
	}).addClass("th-modern-icon-button th-modern-sidebar-toggle fa-solid fa-chevron-left").appendTo(i), d = $("<section>").addClass("th-modern-recent-section"), f = `${fp}-recent-list`, p = $("<div>").addClass("th-modern-section-header"), m = $("<span>").addClass("th-modern-section-actions"), h = $("<button>").attr({
		type: "button",
		title: "折叠最近聊天",
		"aria-controls": f,
		"aria-expanded": "true"
	}).addClass("th-modern-section-title th-modern-recent-toggle"), g = $("<span>").attr("aria-hidden", "true").addClass("th-modern-icon-button th-modern-recent-collapse fa-solid fa-chevron-up").appendTo(h);
	$("<span>").addClass("th-modern-section-label").text("最近聊天").appendTo(h);
	let v = (e, t = !0) => {
		$(H().body).toggleClass(ip, e), $(H().body).removeClass(op), r.toggleClass("is-collapsed", e), y(), t && am(Np, e);
	}, y = () => {
		let e = H().body, t = e.classList.contains(ip), n = e.classList.contains(ap) && !e.classList.contains(op), r = t || n;
		u.toggleClass("fa-chevron-left", !r).toggleClass("fa-chevron-right", r).attr({
			title: r ? "展开侧边栏" : "折叠侧边栏",
			"aria-pressed": String(r)
		});
	}, b = (e, t = !0) => {
		let n = e ? "展开最近聊天" : "折叠最近聊天";
		d.toggleClass("is-collapsed", e), h.attr({
			title: n,
			"aria-expanded": String(!e)
		}), g.toggleClass("fa-chevron-up", !e).toggleClass("fa-chevron-down", e), t && am(Pp, e);
	}, x = () => {
		b(!d.hasClass("is-collapsed"));
	};
	u.on("click", (e) => {
		e.preventDefault(), e.stopPropagation();
		let t = H().body;
		t.classList.contains(ap) && !t.classList.contains(ip) ? (t.classList.toggle(op), y()) : v(!t.classList.contains(ip));
	}), h.on("click", (e) => {
		e.preventDefault(), x();
	});
	let S = $("<button>").attr({
		type: "button",
		title: "刷新最近聊天"
	}).addClass("th-modern-icon-button fa-solid fa-rotate-right").on("click", (t) => {
		t.preventDefault(), e();
	});
	m.append(S), p.append(h, m);
	let C = $("<div>").attr("id", f).addClass("th-modern-recent-list");
	d.append(p, C), r.append(i, d).appendTo("body");
	let w = new t.MutationObserver(y);
	return w.observe(H().body, {
		attributes: !0,
		attributeFilter: ["class"]
	}), v(im(Np), !1), b(im(Pp), !1), y(), {
		$list: C,
		destroy: () => {
			w.disconnect(), l.disconnect(), $(H().body).removeClass(ip), r.remove();
		}
	};
}
function mm(e) {
	e.empty().append($("<div>").addClass("th-modern-recent-state").text("正在读取最近聊天..."));
}
function hm(e, t) {
	let n = t instanceof Error ? t.message : String(t);
	e.empty().append($("<div>").addClass("th-modern-recent-state").text(`读取失败：${n}`));
}
function gm(e) {
	let t = zl(), n, r = 0, i = 0, a = !1, o = !1, s = !1, c = (t) => {
		a = t, e.toggleClass("is-navigating", t).attr("aria-busy", String(t)), e.find("button").prop("disabled", t);
	}, l = (e) => {
		if (s || a || $l(e)) return;
		let n = ++i, r = () => {
			if (s || n !== i) throw new DOMException("导航已取消。", "AbortError");
		};
		c(!0), t.get().then(async (t) => {
			r(), await um(e, t, r);
		}).catch((e) => {
			if (Bl(e)) return;
			let t = e instanceof Error ? e.message : String(e);
			toastr.error(`打开最近聊天失败：${t}`, xl), console.error(`[${xl}] 打开最近聊天失败。`, e);
		}).finally(() => {
			!s && n === i && c(!1);
		});
	};
	return {
		refresh: () => {
			if (s) return;
			n?.abort(), n = new AbortController();
			let t = ++r;
			o || mm(e), Xl(n.signal).then((n) => {
				s || t !== r || (o = !0, e.empty().removeAttr("title"), n.length === 0 ? e.append($("<div>").addClass("th-modern-recent-state").text("暂无最近聊天")) : (n.forEach((t) => {
					e.append(lm(t, l));
				}), a && c(!0)));
			}).catch((n) => {
				s || t !== r || Bl(n) || (o ? e.attr("title", `刷新最近聊天失败：${n instanceof Error ? n.message : String(n)}`) : hm(e, n));
			});
		},
		destroy: () => {
			s = !0, r += 1, i += 1, n?.abort(), n = void 0, t.destroy(), c(!1);
		}
	};
}
function _m(e) {
	let t = e.children(".drawer-icon").first();
	return String(t.attr("title") || e.attr("title") || e.text()).trim();
}
function vm() {
	return H().querySelector(`#top-settings-holder > .drawer > .drawer-content.${Sp}`) ?? void 0;
}
function ym() {
	let e = vm();
	$(`.${xp}`, H()).each((t, n) => {
		let r = em && !!(e && $(n).closest(".drawer-content")[0] === e);
		$(n).toggleClass("is-fullscreen", r).toggleClass("fa-expand", !r).toggleClass("fa-compress", r).attr({
			title: r ? "恢复面板宽度" : "全屏显示面板",
			"aria-label": r ? "恢复面板宽度" : "全屏显示面板"
		});
	});
}
function bm(e) {
	let t = H(), n = e === void 0 ? !!t.querySelector("#top-settings-holder > .drawer > .drawer-content.openDrawer") : e.length > 0;
	t.body.classList.contains(lp) !== n && t.body.classList.toggle(lp, n);
}
function xm(e) {
	if (e.dataset[Dp] === void 0) {
		let t = e.classList.contains("pinnedOpen");
		e.dataset[Dp] = String(t), t || (e.dataset[Ep] = "true");
	}
	e.classList.add("pinnedOpen");
}
function Sm(e) {
	if (e.dataset[Dp] === void 0) return;
	let t = e.dataset[Dp] === "true";
	e.dataset[Ep] === "true" ? e.classList.remove("pinnedOpen") : t && e.classList.add("pinnedOpen"), delete e.dataset[Ep], delete e.dataset[Dp];
}
function Cm(e) {
	let t = H(), n = t.body.classList.contains(Qf), r = new Set(e);
	t.querySelectorAll("#top-settings-holder > .drawer > .drawer-content").forEach((e) => {
		n && r.has(e) ? xm(e) : e.classList.contains(Sp) || Sm(e);
	});
}
function wm() {
	let e = vm();
	if (e) {
		let t = e.dataset[Tp] === "true", n = e.dataset[Tp] === void 0 || !t;
		$(e).removeClass(Sp), n ? $(e).removeClass("pinnedOpen") : t && $(e).addClass("pinnedOpen"), delete e.dataset[wp], delete e.dataset[Tp];
	}
	H().body.classList.remove(cp), bm();
}
function Tm() {
	em = !1, wm(), ym();
}
function Em(e) {
	let t = vm();
	if (t && t !== e && wm(), !(e instanceof (H().defaultView ?? window).HTMLElement)) return;
	let n = H().body, r = $(e);
	if (e.dataset[Tp] === void 0) {
		let t = r.hasClass("pinnedOpen");
		e.dataset[Tp] = String(t), t || (e.dataset[wp] = "true");
	}
	r.addClass(`${Sp} pinnedOpen openDrawer`).removeClass("closedDrawer");
	let i = r.closest(".drawer").find(".drawer-icon").first();
	i.hasClass("closedIcon") && i.removeClass("closedIcon").addClass("openIcon"), n.classList.add(cp), bm([e]), n.classList.contains(ap) && !n.classList.contains(ip) && n.classList.add(op), ym();
}
function Dm(e, t) {
	em = t, t ? Em(e) : Tm();
}
function Om(e, t) {
	vm() === e && wm();
	let n = $(e);
	if (n.hasClass("openDrawer")) {
		if (Sm(e), t?.useNativeToggle && !tm) {
			let t = e.closest(".drawer"), n = t?.querySelector(":scope > .drawer-toggle") ?? t?.querySelector(".drawer-toggle"), r = n?.querySelector(".drawer-icon") ?? n;
			if (r) {
				tm = !0;
				try {
					r.click();
				} finally {
					tm = !1;
				}
			}
		}
		if (n.hasClass("openDrawer")) {
			n.removeClass("openDrawer pinnedOpen").addClass("closedDrawer");
			let e = n.closest(".drawer").find(".drawer-icon").first();
			e.hasClass("openIcon") && e.removeClass("openIcon").addClass("closedIcon");
		}
		bm();
	}
}
function km(e) {
	let t = H(), n = t.defaultView ?? window, r = /* @__PURE__ */ new Map(), i = 0, a, o = 0, s, c = (e, n) => {
		n?.classList.contains("openDrawer") ? s = n : s?.isConnected && s.classList.contains("openDrawer") || (s = e[e.length - 1]);
		let r = e.length > 1;
		t.querySelectorAll("#top-settings-holder > .drawer > .drawer-content").forEach((e) => e.classList.toggle(Cp, r && e === s));
	}, l = () => {
		o !== 0 && (n.clearTimeout(o), o = 0), a = void 0, t.body.classList.remove(up);
	}, u = (e) => {
		a = e, t.body.classList.add(up), o !== 0 && n.clearTimeout(o), o = n.setTimeout(() => {
			o = 0, a = void 0, t.body.classList.remove(up), bm();
		}, Hp);
	}, d = () => {
		i === 0 && (i = n.requestAnimationFrame(() => {
			i = 0, f();
		}));
	}, f = () => {
		let e = vm(), n = Array.from(t.querySelectorAll("#top-settings-holder > .drawer > .drawer-content.openDrawer"));
		if (c(n), Cm(n), bm(n), a && (!a.isConnected || a.classList.contains("openDrawer")) && l(), !e) {
			if (t.body.classList.contains(cp) && t.body.classList.remove(cp), em && n[0]) {
				Em(n[0]);
				return;
			}
			ym();
			return;
		}
		if (!e.isConnected || !e.classList.contains("openDrawer")) {
			wm(), em && n[0] ? Em(n[0]) : ym();
			return;
		}
		let r = n.find((t) => t !== e);
		r && (wm(), Om(e), em ? Em(r) : ym());
	}, p = () => {
		$("#top-settings-holder .drawer-toggle").each((e, t) => {
			let n = $(t), i = _m(n);
			if (i) {
				let e = t, a = r.get(e);
				a ? a.written = i : r.set(e, {
					title: e.getAttribute("title"),
					ariaLabel: e.getAttribute("aria-label"),
					written: i
				}), n.attr({
					title: i,
					"aria-label": i
				});
			}
			n.children(`.${gp}`).length > 0 || i && $("<span>").addClass(gp).text(i).appendTo(n);
		});
		let e = ".notes-link, .help_button, .help-button, a:has(.note-link-span), a[href*=\"docs.sillytavern.app\"], .note-link-span, [title*=\"帮助\"], [title*=\"Help\"]", t = (t) => {
			let n = t.find(e).not(`.${_p} *`);
			if (n.length === 0) return $();
			let r = n.first(), i = r.closest("a, button, .notes-link, .help_button");
			return i.length > 0 ? i : r;
		};
		$("#top-settings-holder .drawer-content").each((n, r) => {
			let i = $(r), a = i.attr("id"), o = a !== "WorldInfo" && a !== "rm_extensions_block", s = i.children(`.${_p}`), c = s.first();
			if (s.slice(1).remove(), c.length > 0) {
				let n = c.find(`.${yp}`).first();
				if (!o) n.find(e).remove();
				else if (!(n.find(e).length > 0)) {
					let e = t(i);
					e.length > 0 && n.prepend(e);
				}
				return;
			}
			let l = _m(i.closest(".drawer").children(".drawer-toggle").first()), u = $("<div>").addClass(_p);
			$("<span>").addClass(vp).text(l || "菜单").appendTo(u);
			let d = $("<div>").addClass(yp).appendTo(u);
			if (o) {
				let e = t(i);
				e.length > 0 && d.append(e);
			}
			$("<button>").attr({
				type: "button",
				title: "全屏显示面板",
				"aria-label": "全屏显示面板"
			}).addClass(`${xp} fa-solid fa-expand`).appendTo(d), $("<button>").attr({
				type: "button",
				title: "关闭面板"
			}).addClass(`${bp} fa-solid fa-xmark`).appendTo(d), i.prepend(u);
		}), ym(), f();
	}, m = (e) => {
		if (tm) return;
		let r = e.target instanceof n.Element ? e.target : null, i = r?.closest("#top-settings-holder > .drawer > .drawer-toggle, #top-settings-holder .drawer-toggle"), a = r?.closest(".drawer-opener");
		if (i || a) {
			let e = i?.closest(".drawer") ?? i?.parentElement ?? (a?.dataset.target ? t.getElementById(a.dataset.target) : null), n = e?.querySelector(":scope > .drawer-content") ?? e?.querySelector(".drawer-content"), r = !!n?.classList.contains("openDrawer");
			if (t.body.classList.contains(Qf)) {
				let e = Array.from(t.querySelectorAll("#top-settings-holder .drawer > .drawer-content.openDrawer, #top-settings-holder .drawer-content.openDrawer"));
				n && !r && e.length > 0 && u(n), e.forEach((e) => {
					e !== n && Sm(e);
				});
			}
		}
		let o = r?.closest(`.${xp}, .${bp}`);
		if (!o) {
			i && d();
			return;
		}
		let s = o.closest("#top-settings-holder > .drawer > .drawer-content");
		s && (e.preventDefault(), e.stopPropagation(), o.classList.contains(xp) ? Dm(s, vm() !== s) : (Om(s, { useNativeToggle: !0 }), d()));
	}, h = t.getElementById("top-settings-holder"), g = h instanceof n.HTMLElement ? new n.MutationObserver((r) => {
		let i = r.find((e) => e.target instanceof n.HTMLElement && !(e.oldValue?.split(/\s+/).includes("openDrawer") ?? !1) && e.target.classList.contains("openDrawer"))?.target;
		if (i instanceof n.HTMLElement) {
			let n = Array.from(t.querySelectorAll("#top-settings-holder > .drawer > .drawer-content.openDrawer"));
			c(n, i), p(), e?.(i.id);
		}
		d();
	}) : void 0, v = () => {
		g?.disconnect(), h?.querySelectorAll(":scope > .drawer > .drawer-content").forEach((e) => g?.observe(e, {
			attributes: !0,
			attributeFilter: ["class"],
			attributeOldValue: !0
		}));
	}, y = () => {
		p(), v();
	}, b = h instanceof n.HTMLElement ? new n.MutationObserver((e) => {
		S();
	}) : void 0, x = () => {
		b && h instanceof n.HTMLElement && (b.disconnect(), b.observe(h, { childList: !0 }), h.querySelectorAll(":scope > .drawer").forEach((e) => b.observe(e, { childList: !0 })));
	}, S = () => {
		y(), x();
	};
	S();
	let C = new n.MutationObserver(() => {
		d();
	});
	return C.observe(t.body, {
		attributes: !0,
		attributeFilter: ["class"]
	}), t.addEventListener("click", m, !0), { destroy: () => {
		i !== 0 && n.cancelAnimationFrame(i), l(), b?.disconnect(), g?.disconnect(), C.disconnect(), t.removeEventListener("click", m, !0), Tm(), t.querySelectorAll("#top-settings-holder > .drawer > .drawer-content").forEach((e) => {
			Sm(e), e.classList.remove(Cp);
		}), s = void 0, $(`.${gp}`).remove(), $(`.${_p}`).remove(), r.forEach((e, t) => {
			t.getAttribute("title") === e.written && (e.title === null ? t.removeAttribute("title") : t.setAttribute("title", e.title)), t.getAttribute("aria-label") === e.written && (e.ariaLabel === null ? t.removeAttribute("aria-label") : t.setAttribute("aria-label", e.ariaLabel));
		}), r.clear();
	} };
}
function Am(e) {
	let t = H(), n = t.defaultView ?? window, r = t.createElement("button");
	r.id = hp, r.type = "button", r.className = "menu_button fa-solid", r.setAttribute("aria-controls", "qr--bar"), r.hidden = !0;
	let i = 0, a, o = new n.ResizeObserver(() => g()), s = new n.MutationObserver(g), c = [], l = null, u = (e, t) => {
		(e.length !== c.length || e.some((e, t) => e !== c[t])) && (o.disconnect(), e.forEach((e) => o.observe(e)), c = e), t !== l && (s.disconnect(), t && s.observe(t, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"class",
				"hidden",
				"style"
			]
		}), l = t);
	}, d = () => {
		a &&= (a.element.toggleAttribute("inert", a.inert), a.ariaHidden === null ? a.element.removeAttribute("aria-hidden") : a.element.setAttribute("aria-hidden", a.ariaHidden), void 0);
	}, f = (e) => {
		a?.element !== e && (d(), e && (a = {
			element: e,
			inert: e.hasAttribute("inert"),
			ariaHidden: e.getAttribute("aria-hidden")
		}));
	}, p = (e) => {
		let t = [e.querySelector("#file_form:not(.displayNone)"), e.querySelector("#nonQRFormItems")].filter((e) => {
			if (!e) return !1;
			let t = n.getComputedStyle(e), r = e.getBoundingClientRect();
			return !e.hidden && t.display !== "none" && t.visibility !== "hidden" && r.height > 0;
		});
		return t.length === 0 ? e.getBoundingClientRect().top : Math.min(e.getBoundingClientRect().top, ...t.map((e) => e.getBoundingClientRect().top));
	}, m = (e) => Array.from(e.children).some((e) => {
		if (!(e instanceof n.HTMLElement) || e.id === "qr--popoutTrigger" || e.hidden) return !1;
		let t = n.getComputedStyle(e);
		return t.display !== "none" && t.visibility !== "hidden";
	}), h = () => {
		i = 0;
		let e = t.getElementById("send_form"), o = t.getElementById("form_sheld"), s = t.getElementById("qr--bar"), c = e instanceof n.HTMLElement ? e : null, l = o instanceof n.HTMLElement ? o : null, d = s instanceof n.HTMLElement ? s : null, h = [
			l,
			c,
			d,
			...d ? Array.from(d.children) : []
		].filter((e) => e instanceof n.HTMLElement);
		if (u(h, c), f(d), !c || !d) {
			t.body.classList.remove("th-modern-quick-reply-external"), r.remove(), r.hidden = !0, Q(Wp), Q(Gp), Q(Kp), Q(qp);
			return;
		}
		r.parentElement !== c && c.append(r);
		let g = d.querySelector("#mc3-qr-toggle-btn"), v = !(!g || g.hidden || n.getComputedStyle(g).display === "none");
		t.body.classList.toggle("th-modern-quick-reply-external", v);
		let y = !v && t.body.classList.contains(dp), b = m(d);
		r.hidden = v || !b, r.classList.toggle("fa-chevron-down", b && !y), r.classList.toggle("fa-chevron-up", b && y), r.setAttribute("aria-expanded", String(b && !y)), r.setAttribute("aria-label", y ? "展开快速回复栏" : "收起快速回复栏"), r.title = y ? "展开快速回复栏" : "收起快速回复栏", d.toggleAttribute("inert", y || a?.inert === !0), y ? d.setAttribute("aria-hidden", "true") : a?.ariaHidden === null ? d.removeAttribute("aria-hidden") : a && d.setAttribute("aria-hidden", a.ariaHidden);
		let x = c.getBoundingClientRect(), S = Math.ceil(l?.getBoundingClientRect().height ?? x.height), C = Math.max(0, Math.ceil(x.bottom - p(c))), w = b ? Math.max(0, Math.ceil(d.scrollHeight)) : 0, T = r.hidden ? 0 : Math.ceil(r.getBoundingClientRect().height || 26), ee = Math.ceil(d.getBoundingClientRect().height), te = y || !y && w > 1 && ee <= 1 ? 0 : w, ne = sm(n.getComputedStyle(t.body).getPropertyValue("--th-modern-input-toolbar-gap"), 8), E = b ? Math.max(T, te) + ne : 0;
		om(Wp, `${Math.max(0, S)}px`), om(Gp, `${C}px`), om(Kp, `${w}px`), om(qp, `${E}px`);
	};
	function g() {
		i === 0 && (i = n.requestAnimationFrame(h));
	}
	let v = (e) => {
		if (e.nodeType !== 1) return !1;
		let t = e, n = t.id;
		return n === "form_sheld" || n === "send_form" || n === "qr--bar" || t.firstElementChild !== null && t.querySelector("#form_sheld, #send_form, #qr--bar") !== null;
	}, y = new n.MutationObserver((e) => {
		for (let t of e) if (!(t.target instanceof n.Element && t.target.closest("#chat, #toast-container"))) {
			for (let e of t.addedNodes) if (v(e)) {
				g();
				return;
			}
			for (let e of t.removedNodes) if (v(e)) {
				g();
				return;
			}
		}
	});
	y.observe(t.body, {
		childList: !0,
		subtree: !0
	});
	let b = new n.MutationObserver(g);
	b.observe(t.body, {
		attributes: !0,
		attributeFilter: ["class", "hidden"]
	});
	let x = (t) => {
		t.preventDefault(), t.stopPropagation(), e.settings.quickReplyCollapsed = !e.settings.quickReplyCollapsed;
	};
	return r.addEventListener("click", x), n.addEventListener("resize", g), g(), { destroy: () => {
		i !== 0 && n.cancelAnimationFrame(i), y.disconnect(), b.disconnect(), s.disconnect(), o.disconnect(), r.removeEventListener("click", x), r.remove(), d(), t.body.classList.remove("th-modern-quick-reply-external"), n.removeEventListener("resize", g), Q(Wp), Q(Gp), Q(Kp), Q(qp);
	} };
}
function jm(e) {
	let t = H(), n = t.defaultView ?? window, r = n.matchMedia(Fp), i = 0, a = () => {
		Rm(e.settings, e.is_active, e.should_use_two_column);
	}, o = () => {
		i === 0 && (i = n.requestAnimationFrame(() => {
			i = 0, a();
		}));
	}, s = (e) => {
		let r = t.body;
		if (!r.classList.contains(ap) || r.classList.contains(ip)) return;
		let i = !!(e.target instanceof n.Element ? e.target : null)?.closest(`#${fp}, #top-settings-holder`);
		r.classList.contains(cp) ? r.classList.add(op) : r.classList.contains(op) && !i && r.classList.remove(op);
	};
	return r.addEventListener("change", o), n.addEventListener("resize", o), t.addEventListener("pointerdown", s, !0), a(), { destroy: () => {
		i !== 0 && n.cancelAnimationFrame(i), r.removeEventListener("change", o), n.removeEventListener("resize", o), t.removeEventListener("pointerdown", s, !0), t.body.classList.remove(ap, op);
	} };
}
function Mm() {
	let e = H(), t = e.defaultView ?? window, n = e.getElementById("top-settings-holder"), r = 0, i = () => {
		if (r = 0, !(n instanceof t.HTMLElement)) {
			Q(Up);
			return;
		}
		let i = e.body;
		if (!i.classList.contains(Jf) || !i.classList.contains(Xf)) {
			Q(Up);
			return;
		}
		let a = t.getComputedStyle(i), o = sm(a.getPropertyValue("--th-modern-left-nav-top"), Jp), s = sm(a.getPropertyValue("--th-modern-left-nav-min-height"), Yp), c = sm(a.getPropertyValue("--th-modern-recent-min-height"), Xp), l = Math.min(c, 44), u = Math.max(s, t.innerHeight - o - l - Zp), d = t.getComputedStyle(n), f = sm(d.paddingTop, 0) + sm(d.paddingBottom, 0) + Array.from(n.querySelectorAll(":scope > .drawer > .drawer-toggle")).map((e) => {
			let n = e.closest(".drawer");
			if (n?.classList.contains("mc3-hidden") || n?.classList.contains("displayNone") || n?.hidden || e.classList.contains("mc3-hidden") || e.classList.contains("displayNone") || e.hidden) return 0;
			let r = n ? t.getComputedStyle(n) : null;
			if (r && (r.display === "none" || r.visibility === "hidden")) return 0;
			let i = t.getComputedStyle(e);
			return i.display === "none" || i.visibility === "hidden" ? 0 : e.getBoundingClientRect().height + sm(i.marginTop, 0) + sm(i.marginBottom, 0);
		}).reduce((e, t) => e + t, 0);
		om(Up, `${Math.ceil(Math.min(f > 0 ? f : s, u))}px`);
	}, a = () => {
		r === 0 && (r = t.requestAnimationFrame(i));
	}, o = n instanceof t.HTMLElement ? new t.ResizeObserver(a) : void 0, s = () => {
		o?.disconnect(), n?.querySelectorAll(":scope > .drawer > .drawer-toggle").forEach((e) => o?.observe(e));
	}, c = n instanceof t.HTMLElement ? new t.MutationObserver((e) => {
		e.some((e) => e.type === "childList") && (l(), s()), a();
	}) : void 0, l = () => {
		c && n instanceof t.HTMLElement && (c.disconnect(), c.observe(n, { childList: !0 }), n.querySelectorAll(":scope > .drawer").forEach((e) => {
			c.observe(e, {
				childList: !0,
				attributes: !0,
				attributeFilter: [
					"class",
					"style",
					"hidden"
				]
			});
			let t = e.querySelector(":scope > .drawer-toggle");
			t && c.observe(t, {
				attributes: !0,
				attributeFilter: [
					"class",
					"style",
					"hidden"
				]
			});
		}));
	};
	l(), s();
	let u = new t.MutationObserver(() => {
		a();
	});
	return u.observe(e.body, {
		attributes: !0,
		attributeFilter: ["class"]
	}), t.addEventListener("resize", a), a(), { destroy: () => {
		r !== 0 && t.cancelAnimationFrame(r), c?.disconnect(), o?.disconnect(), u.disconnect(), t.removeEventListener("resize", a), Q(Up);
	} };
}
function Nm(e) {
	let t = H(), n = t.defaultView ?? window, r = $("<div>").attr("id", pp).appendTo("body"), i = $("<div>").attr("id", mp).appendTo("body"), a, o = (r, i) => {
		if (r.button !== 0) return;
		let o = t.body, s = t.getElementById(fp), c = t.querySelector("#top-settings-holder .drawer > .drawer-content.openDrawer.th-modern-drawer-active, #top-settings-holder .drawer-content.openDrawer.th-modern-drawer-active") ?? t.querySelector("#top-settings-holder .drawer > .drawer-content.openDrawer, #top-settings-holder .drawer-content.openDrawer"), l = o.classList.contains(Qf);
		if (i === "sidebar" && (!s || c && !l || o.classList.contains(ip) || o.classList.contains(ap)) || i === "overlay" && !c) return;
		a?.(), r.preventDefault();
		let u = r.target;
		try {
			u?.setPointerCapture?.(r.pointerId);
		} catch {}
		let d = r.clientX, f = i === "sidebar" ? s.getBoundingClientRect().width : c.getBoundingClientRect().width, p = c?.getBoundingClientRect().left ?? 0, m = i === "sidebar" ? "--th-modern-left-width" : "--th-modern-overlay-width", h = rm(), g = Math.round(f), v = 0;
		o.classList.add(sp);
		let y = () => {
			v = 0, cm(h, m, `${g}px`);
		}, b = (e) => {
			e !== g && (g = e, v === 0 && (v = n.requestAnimationFrame(y)));
		}, x = (e) => {
			let t = e.clientX - d;
			if (i === "sidebar") {
				let e = c ? n.innerWidth - c.getBoundingClientRect().width - Vp - 28 : Rp, r = l ? Math.min(Rp, e) : Rp;
				b(Math.round(nm(f + t, Lp, r, 360)));
				return;
			}
			let r = l ? 508 : Bp, a = Math.max(zp, n.innerWidth - p - r);
			b(Math.round(nm(f + t, zp, a, 960)));
		}, S = () => {
			v !== 0 && (n.cancelAnimationFrame(v), y()), i === "sidebar" && e.settings.leftSidebarWidth !== g && (e.settings.leftSidebarWidth = g), i === "overlay" && e.settings.overlayPanelWidth !== g && (e.settings.overlayPanelWidth = g), o.classList.remove(sp);
			try {
				u?.hasPointerCapture?.(r.pointerId) && u.releasePointerCapture(r.pointerId);
			} catch {}
			n.removeEventListener("pointermove", x), n.removeEventListener("pointerup", S), n.removeEventListener("pointercancel", S), a = void 0;
		};
		a = S, n.addEventListener("pointermove", x), n.addEventListener("pointerup", S), n.addEventListener("pointercancel", S);
	};
	return r.on("pointerdown", (e) => {
		o(e.originalEvent, "sidebar");
	}), i.on("pointerdown", (e) => {
		o(e.originalEvent, "overlay");
	}), { destroy: () => {
		a?.(), r.remove(), i.remove(), t.body.classList.remove(sp);
	} };
}
function Pm(e, t, n) {
	if (e.parentElement === t) return () => {};
	let r = e.ownerDocument.createComment(n);
	return e.before(r), t.append(e), () => {
		r.parentNode && r.replaceWith(e);
	};
}
function Fm() {
	let e = H(), t = e.defaultView ?? window, n = t.matchMedia(Ip), r = [], i = /* @__PURE__ */ new Map(), a = [], o = /* @__PURE__ */ new Map(), s, c, l = 0, u = () => n.matches && e.body.classList.contains(Xf), d = (e) => {
		if (!i.has(e)) return;
		let t = i.get(e);
		t !== void 0 && (t === null ? e.hasAttribute("size") && e.removeAttribute("size") : e.getAttribute("size") !== t && e.setAttribute("size", t));
	}, f = (t, n) => {
		let r = e.querySelector(t);
		if (!r) return;
		if (!n) {
			d(r);
			return;
		}
		i.has(r) || i.set(r, r.getAttribute("size"));
		let a = r.options.length, o;
		o = t.includes("main_api") ? String(Math.min(6, Math.max(1, a))) : String(Math.min(14, Math.max(4, a))), r.getAttribute("size") !== o && r.setAttribute("size", o);
	}, p = () => {
		s?.(), s = void 0, c = void 0;
	}, m = () => {
		switch (e.querySelector("#rm_api_block #main_api")?.value) {
			case "openai": return {
				selector: "#rm_api_block #chat_completion_source",
				block_selector: "#rm_api_block #openai_api",
				title_marker: "th-modern-api-chat-source-title",
				select_marker: "th-modern-api-chat-source-select"
			};
			case "textgenerationwebui": return {
				selector: "#rm_api_block #textgen_type",
				block_selector: "#rm_api_block #textgenerationwebui_api",
				title_marker: "th-modern-api-textgen-source-title",
				select_marker: "th-modern-api-textgen-source-select"
			};
			default: return;
		}
	}, h = (t, n) => {
		let r = m();
		if (f("#rm_api_block #chat_completion_source", !!(t && r?.selector === "#rm_api_block #chat_completion_source" && n)), f("#rm_api_block #textgen_type", !!(t && r?.selector === "#rm_api_block #textgen_type" && n)), !t) {
			p();
			return;
		}
		let i = t.querySelector(`.${Op}`);
		i || (i = e.createElement("div"), i.className = Op, t.append(i));
		let a = r ? e.querySelector(r.selector) : null;
		if (!r || !a) p(), i.classList.add("is-empty");
		else if (i.classList.remove("is-empty"), c !== r.selector || a.parentElement !== i) {
			p();
			let t = e.querySelector(r.block_selector), n = (a.previousElementSibling?.matches("h4") ? a.previousElementSibling : t?.querySelector("h4")) ?? null, o = [];
			n && n.parentElement !== i && o.push(Pm(n, i, r.title_marker)), a.parentElement !== i && o.push(Pm(a, i, r.select_marker)), s = () => {
				o.reverse().forEach((e) => e());
			}, c = r.selector;
		}
	}, g = () => {
		e.querySelectorAll("#rm_api_block #chat_completion_source, #rm_api_block #textgen_type, #rm_api_block #main_api").forEach((n) => {
			let r = Array.from(n.querySelectorAll("optgroup"));
			r.length > 0 && r.forEach((r) => {
				let i = e.createComment("modern-api-group");
				r.before(i);
				let o = Array.from(r.childNodes), s = /* @__PURE__ */ new Map();
				for (let e of o) r.disabled && e instanceof t.HTMLOptionElement && (s.set(e, e.disabled), e.disabled = !0), n.insertBefore(e, r);
				r.remove(), a.push(() => {
					if (i.parentNode) {
						i.before(r);
						for (let e of o) e.parentNode === n && r.append(e);
						s.forEach((e, t) => {
							t.disabled = e;
						}), i.remove();
					}
				});
			}), Array.from(n.querySelectorAll("option")).forEach((e) => {
				let t = e.textContent?.trim() ?? "";
				(!t || /^[-─—_.\s]+$/.test(t)) && (o.has(e) || o.set(e, e.style.display), e.style.display = "none");
			});
		});
	}, v = () => {
		let t = e.querySelector("#rm_api_block");
		if (!t?.classList.contains("openDrawer")) {
			f("#rm_api_block #main_api", !1), f("#rm_api_block #chat_completion_source", !1), f("#rm_api_block #textgen_type", !1);
			return;
		}
		let n = e.querySelector("#rm_api_block #main-API-selector-block"), i = e.querySelector("#rm_api_block > .flex-container.flexFlowColumn"), a = Array.from(e.querySelectorAll("#rm_api_block > .flex-container.alignitemscenter.spaceBetween.wide100p")).find((e) => e.textContent?.includes("自动连接到上次的服务器") || e.querySelector("#viewSecrets"));
		i && a && a.parentElement !== i && (a.classList.add(kp), r.push(Pm(a, i, "th-modern-api-footer")));
		let o = u();
		f("#rm_api_block #main_api", o), h(n, o), g();
		let s = t.querySelector("#quicker_api"), c = t.querySelector("#openai_api");
		if (s && c && s.parentElement !== c && (c.prepend(s), r.push(() => {
			s.isConnected && e.querySelector("#chat_completion_source")?.after(s);
		})), n && n.querySelectorAll(".th-modern-api-hint-card").forEach((e) => e.remove()), n) {
			let t = n.querySelector(".th-modern-api-main-title");
			t || (t = e.createElement("h4"), t.className = "th-modern-api-main-title", t.textContent = "接口模式", n.prepend(t));
		}
	}, y = () => {
		l !== 0 && (t.cancelAnimationFrame(l), l = 0);
	}, b = () => {
		l === 0 && (l = t.requestAnimationFrame(() => {
			l = 0, v();
		}));
	};
	v();
	let x = e.querySelector("#rm_api_block"), S = x instanceof t.HTMLElement ? new t.MutationObserver(() => {
		b();
	}) : void 0;
	x instanceof t.HTMLElement && S?.observe(x, {
		childList: !0,
		subtree: !0
	});
	let C = x instanceof t.HTMLElement ? new t.MutationObserver(() => {
		b();
	}) : void 0;
	C?.observe(x, {
		attributes: !0,
		attributeFilter: ["class"]
	});
	let w = u(), T = () => {
		let e = u();
		e !== w && (w = e, b());
	}, ee = new t.MutationObserver(() => {
		T();
	});
	ee.observe(e.body, {
		attributes: !0,
		attributeFilter: ["class"]
	});
	let te = (e) => {
		e.target instanceof t.HTMLSelectElement && e.target.matches("#rm_api_block #main_api, #rm_api_block #chat_completion_source, #rm_api_block #textgen_type") && b();
	};
	return e.addEventListener("input", te), e.addEventListener("change", te), n.addEventListener("change", T), { destroy: () => {
		y(), S?.disconnect(), C?.disconnect(), ee.disconnect(), e.removeEventListener("input", te), e.removeEventListener("change", te), n.removeEventListener("change", T), p(), r.reverse().forEach((e) => e()), e.querySelectorAll(`.${Op}:empty`).forEach((e) => e.remove()), e.querySelectorAll(`.${kp}`).forEach((e) => e.classList.remove(kp)), e.querySelectorAll(".th-modern-api-main-title, .th-modern-api-hint-card").forEach((e) => e.remove()), a.splice(0).reverse().forEach((e) => e()), o.forEach((e, t) => {
			t.style.display = e;
		}), o.clear(), i.forEach((e, t) => {
			e === null ? t.removeAttribute("size") : t.setAttribute("size", e);
		});
	} };
}
function Im(e, t, n) {
	if (!t || !n || !e.desktopDockedDrawer) return !1;
	let r = H(), i = U();
	return i.matchMedia(Ip).matches ? Math.min(i.innerWidth, r.documentElement.clientWidth || i.innerWidth) >= nm(e.leftSidebarWidth, Lp, Rp, 360) + nm(e.overlayPanelWidth, zp, 2 ** 53 - 1, 960) + Vp + 28 : !1;
}
var Lm;
function Rm(e, t, n) {
	let r = H(), i = U(), a = $(r.body), o = t && n && i.matchMedia(Fp).matches, s = Im(e, t, n), c = t && e.floatingChatInput, l = t && e.singleLineChatInput;
	if (a.toggleClass(Jf, t).toggleClass(Yf, t && e.modernPersonaManagement).toggleClass(Xf, n).toggleClass(Qf, s).toggleClass($f, t && n && e.mainChatMaxWidth === 0).toggleClass(ep, c).toggleClass(tp, l).toggleClass(np, t && e.reduceMotion).toggleClass(rp, t && e.reduceAdvancedEffects).toggleClass(dp, t && e.quickReplyCollapsed).toggleClass(ap, o).removeClass(Zf), Lm !== void 0 && Lm !== l) {
		let e = r.getElementById("send_textarea");
		e instanceof i.HTMLTextAreaElement && (e.style.height = "", e.dispatchEvent(new i.Event("input", { bubbles: !0 })));
	}
	Lm = l, (!o || a.hasClass(ip)) && a.removeClass(op), t && n || Tm(), om("--th-modern-left-width", `${nm(e.leftSidebarWidth, Lp, Rp, 360)}px`), om("--th-modern-overlay-width", `${nm(e.overlayPanelWidth, zp, 2 ** 53 - 1, 960)}px`), om("--th-modern-main-min-width", `${nm(e.mainChatMaxWidth, 0, 2 ** 53 - 1, 960)}px`), om("--th-modern-input-bottom-gap", `${nm(e.inputBottomGap, 0, 120, 15)}px`), om("--th-modern-input-side-gap", `${nm(e.inputSideGap, 0, 80, 16)}px`);
}
function zm() {
	Lm = void 0, $(H().body).removeClass(`${Jf} ${Yf} ${Xf} ${Zf} ${Qf} ${$f} ${ep} ${tp} ${np} ${rp} ${dp} ${ip} ${ap} ${op} ${sp} ${cp} ${lp} ${up}`), Q("--th-modern-left-width"), Q("--th-modern-overlay-width"), Q("--th-modern-main-min-width"), Q("--th-modern-input-bottom-gap"), Q("--th-modern-input-side-gap"), Q(Wp), Q(Gp), Q(Kp), Q(qp), Q(Up);
}
function Bm(e) {
	if (e) try {
		e();
	} catch (e) {
		console.error(`[${xl}] 清理运行时资源失败。`, e);
	}
}
function Vm(e) {
	for (; e.length > 0;) Bm(e.pop());
}
function Hm() {
	return window.eventSource ?? window.SillyTavern?.getContext?.()?.eventSource;
}
var Um = {
	APP_READY: "app_ready",
	CHAT_CHANGED: "chat_id_changed",
	CHAT_CREATED: "chat_created",
	CHAT_DELETED: "chat_deleted",
	MESSAGE_SENT: "message_sent",
	MESSAGE_RECEIVED: "message_received",
	CHARACTER_PAGE_LOADED: "character_page_loaded"
};
function Wm(e, t) {
	let n = Hm();
	return n && typeof n.on == "function" ? (n.on(e, t), { stop: () => {
		typeof n.removeListener == "function" ? n.removeListener(e, t) : typeof n.off == "function" && n.off(e, t);
	} }) : { stop: () => {} };
}
function Gm(e) {
	let t = H().body, n = () => t.dataset.generating === "true", r = !1, i = !1, a = _.debounce(() => {
		let t = i && !n();
		(r || t) && (r = !1, t && (i = !1), e());
	}, 500), o = () => {
		r = !0, a();
	}, s = () => {
		i = !0, n() || a();
	}, c = [
		Wm(Um.APP_READY, o),
		Wm(Um.CHAT_CHANGED, o),
		Wm(Um.CHAT_CREATED, o),
		Wm(Um.CHAT_DELETED, o),
		Wm(Um.CHARACTER_PAGE_LOADED, o),
		Wm(Um.MESSAGE_SENT, s),
		Wm(Um.MESSAGE_RECEIVED, s)
	], l = new (U()).MutationObserver(() => {
		i && !n() && a();
	});
	return l.observe(t, {
		attributes: !0,
		attributeFilter: ["data-generating"]
	}), o(), () => {
		l.disconnect(), a.cancel(), c.forEach((e) => e.stop());
	};
}
function Km(e) {
	let t = [zm], n;
	try {
		let r = pm(() => n?.refresh());
		t.push(r.destroy), n = gm(r.$list), t.push(n.destroy);
		let i = Jc(e);
		t.push(i.destroy), t.push(km((e) => {
			e === "left-nav-panel" && i.scheduleSync();
		}).destroy), t.push(vl(e).destroy), t.push(eu().destroy), t.push(Mm().destroy), t.push(Pl(e, fm).destroy), t.push(Rl(sp).destroy), t.push(Am(e).destroy), t.push(jm(e).destroy), t.push(Nm(e).destroy), t.push(Fm().destroy), t.push(Kf(e).destroy), t.push(zs(e).destroy);
		let a = qn(() => e.settings, (t) => {
			Rm(t, !0, e.should_use_two_column);
		}, {
			immediate: !0,
			deep: !0,
			flush: "sync"
		});
		return t.push(a), t.push(Gm(() => n?.refresh())), { destroy: _.once(() => Vm(t)) };
	} catch (e) {
		throw Vm(t), e;
	}
}
function qm() {
	let e = U(), t = _.get(e, Mp);
	if (t && typeof t.get == "function" && typeof t.set == "function") return t;
	let n = /* @__PURE__ */ new Map();
	return _.set(e, Mp, n), n;
}
function Jm() {
	let e = U(), t = window, n = _.get(e, jp);
	typeof n == "function" && (n(), _.unset(e, jp));
	let r = "modern-ui", i = qm();
	i.get(r)?.({ unregisterUnique: !1 });
	let a = Ho() ?? as();
	Vo(a);
	let o = Al(), s, c, l, u;
	try {
		s = Zu(a).destroy, l = qn(() => o.is_active, () => {
			o.is_active ? c ??= Km(o) : (c?.destroy(), c = void 0);
		}, {
			immediate: !0,
			flush: "sync"
		});
		let e = () => u?.();
		return u = _.once((n = {}) => {
			t.removeEventListener("pagehide", e), Bm(l), l = void 0, Bm(c?.destroy), c = void 0, Bm(s), s = void 0, i.get(r) === u && i.delete(r), o.destroy(), o.$dispose();
		}), i.set(r, u), t.addEventListener("pagehide", e), { dispose: () => u?.() };
	} catch (e) {
		throw Bm(l), Bm(c?.destroy), Bm(s), o.destroy(), o.$dispose(), e;
	}
}
async function Ym() {
	return await new Promise((e) => $(e)), Jm();
}
$(() => {
	Ym().catch((e) => {
		console.error(`[${xl}] 自动初始化失败:`, e);
	});
});
var Xm = { activate: Ym };
export { Qp as PLUGIN_ID, $p as PLUGIN_VERSION, Ym as activate, Xm as default };
