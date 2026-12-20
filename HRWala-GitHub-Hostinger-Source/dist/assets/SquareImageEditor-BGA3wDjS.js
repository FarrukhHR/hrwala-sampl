import {
  At as e,
  C as t,
  Ct as n,
  Dt as r,
  Et as i,
  J as a,
  Mt as o,
  Nt as s,
  O as c,
  Ot as l,
  P as u,
  Pt as d,
  Qt as f,
  Sn as p,
  St as m,
  Tn as h,
  Tt as g,
  Zt as _,
  _t as v,
  an as y,
  bt as b,
  en as x,
  gt as S,
  ht as C,
  i as w,
  in as T,
  jt as E,
  kn as D,
  kt as O,
  l as k,
  mt as A,
  n as j,
  nn as M,
  on as N,
  rn as P,
  u as F,
  vt as I,
  wn as L,
  wt as R,
  xn as z,
  xt as B,
  yt as ee,
} from "./index-CNEeGKrp.js";
import { c as te, i as ne, l as re, n as ie, s as ae } from "./direct-messages-DSVSbOPz.js";
import {
  _ as oe,
  a as se,
  d as ce,
  f as le,
  g as ue,
  h as de,
  m as fe,
  n as pe,
  o as me,
  p as he,
  r as V,
  s as ge,
  t as _e,
  u as ve,
} from "./dashboard-support-D59mfhQK.js";
function H(e) {
  "@babel/helpers - typeof";
  return (
    (H =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    H(e)
  );
}
function ye(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function be(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Se(r.key), r));
  }
}
function xe(e, t, n) {
  return (
    t && be(e.prototype, t),
    n && be(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Se(e) {
  var t = Ce(e, `string`);
  return H(t) == `symbol` ? t : t + ``;
}
function Ce(e, t) {
  if (H(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (H(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var we = (function () {
  function e(t) {
    var n = t.onCountryChange,
      r = t.onCallingCodeChange;
    (ye(this, e), (this.onCountryChange = n), (this.onCallingCodeChange = r));
  }
  return xe(e, [
    {
      key: `reset`,
      value: function (e) {
        var t = e.country,
          n = e.callingCode;
        ((this.international = !1),
          (this.missingPlus = !1),
          (this.IDDPrefix = void 0),
          (this.callingCode = void 0),
          (this.digits = ``),
          this.resetNationalSignificantNumber(),
          this.initCountryAndCallingCode(t, n));
      },
    },
    {
      key: `resetNationalSignificantNumber`,
      value: function () {
        ((this.nationalSignificantNumber = this.getNationalDigits()),
          (this.nationalSignificantNumberIsModified = !1),
          (this.nationalPrefix = void 0),
          (this.carrierCode = void 0),
          (this.prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix = void 0));
      },
    },
    {
      key: `update`,
      value: function (e) {
        for (var t = 0, n = Object.keys(e); t < n.length; t++) {
          var r = n[t];
          this[r] = e[r];
        }
      },
    },
    {
      key: `initCountryAndCallingCode`,
      value: function (e, t) {
        (this.setCountry(e), this.setCallingCode(t));
      },
    },
    {
      key: `setCountry`,
      value: function (e) {
        ((this.country = e), this.onCountryChange(e));
      },
    },
    {
      key: `setCallingCode`,
      value: function (e) {
        ((this.callingCode = e), this.onCallingCodeChange(e, this.country));
      },
    },
    {
      key: `startInternationalNumber`,
      value: function (e, t) {
        ((this.international = !0), this.initCountryAndCallingCode(e, t));
      },
    },
    {
      key: `appendDigits`,
      value: function (e) {
        this.digits += e;
      },
    },
    {
      key: `appendNationalSignificantNumberDigits`,
      value: function (e) {
        this.nationalSignificantNumber += e;
      },
    },
    {
      key: `getNationalDigits`,
      value: function () {
        return this.international
          ? this.digits.slice(
              (this.IDDPrefix ? this.IDDPrefix.length : 0) +
                (this.callingCode ? this.callingCode.length : 0),
            )
          : this.digits;
      },
    },
    {
      key: `getDigitsWithoutInternationalPrefix`,
      value: function () {
        return this.international && this.IDDPrefix
          ? this.digits.slice(this.IDDPrefix.length)
          : this.digits;
      },
    },
  ]);
})();
function Te(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = Ee(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Ee(e, t) {
  if (e) {
    if (typeof e == `string`) return De(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? De(e, t)
          : void 0
    );
  }
}
function De(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
var Oe = RegExp(`x`);
function U(e, t) {
  if (t < 1) return ``;
  for (var n = ``; t > 1;) (t & 1 && (n += e), (t >>= 1), (e += e));
  return n + e;
}
function ke(e, t) {
  return (e[t] === `)` && t++, Ae(e.slice(0, t)));
}
function Ae(e) {
  for (var t = [], n = 0; n < e.length;) (e[n] === `(` ? t.push(n) : e[n] === `)` && t.pop(), n++);
  var r = 0,
    i = ``;
  t.push(e.length);
  for (var a = 0, o = t; a < o.length; a++) {
    var s = o[a];
    ((i += e.slice(r, s)), (r = s + 1));
  }
  return i;
}
function je(e, t, n) {
  for (var r = Te(n.split(``)), i; !(i = r()).done;) {
    var a = i.value;
    if (e.slice(t + 1).search(Oe) < 0) return;
    ((t = e.search(Oe)), (e = e.replace(Oe, a)));
  }
  return [e, t];
}
function Me(e, t, n) {
  var r = n.metadata,
    i = n.shouldTryNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix;
  if (RegExp(`^(?:${t.pattern()})$`).test(e.nationalSignificantNumber))
    return Pe(e, t, {
      metadata: r,
      shouldTryNationalPrefixFormattingRule: i,
      getSeparatorAfterNationalPrefix: a,
    });
}
function Ne(t, n) {
  return e(t, void 0, n) === `IS_POSSIBLE`;
}
function Pe(e, t, n) {
  var r = n.metadata,
    i = n.shouldTryNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix;
  if ((e.nationalSignificantNumber, e.international, e.nationalPrefix, e.carrierCode, i(t))) {
    var o = Fe(e, t, {
      useNationalPrefixFormattingRule: !0,
      getSeparatorAfterNationalPrefix: a,
      metadata: r,
    });
    if (o) return o;
  }
  return Fe(e, t, {
    useNationalPrefixFormattingRule: !1,
    getSeparatorAfterNationalPrefix: a,
    metadata: r,
  });
}
function Fe(e, t, n) {
  var r = n.metadata,
    i = n.useNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix,
    o = ee(e.nationalSignificantNumber, t, {
      carrierCode: e.carrierCode,
      useInternationalFormat: e.international,
      withNationalPrefix: i,
      metadata: r,
    });
  if (
    (i ||
      (e.nationalPrefix
        ? (o = e.nationalPrefix + a(t) + o)
        : e.prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix &&
          (o = e.prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix + ` ` + o)),
    Ie(o, e))
  )
    return o;
}
function Ie(e, t) {
  return S(e) === t.getNationalDigits();
}
function W(e) {
  "@babel/helpers - typeof";
  return (
    (W =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    W(e)
  );
}
function Le(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Re(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Be(r.key), r));
  }
}
function ze(e, t, n) {
  return (
    t && Re(e.prototype, t),
    n && Re(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Be(e) {
  var t = Ve(e, `string`);
  return W(t) == `symbol` ? t : t + ``;
}
function Ve(e, t) {
  if (W(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (W(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var He = (function () {
  function e() {
    Le(this, e);
  }
  return ze(e, [
    {
      key: `parse`,
      value: function (e) {
        if (
          ((this.context = [{ or: !0, instructions: [] }]),
          this.parsePattern(e),
          this.context.length !== 1)
        )
          throw Error(`Non-finalized contexts left when pattern parse ended`);
        var t = this.context[0],
          n = t.branches,
          r = t.instructions;
        if (n) return { op: `|`, args: n.concat([Ke(r)]) };
        if (r.length === 0) throw Error(`Pattern is required`);
        return r.length === 1 ? r[0] : r;
      },
    },
    {
      key: `startContext`,
      value: function (e) {
        this.context.push(e);
      },
    },
    {
      key: `endContext`,
      value: function () {
        this.context.pop();
      },
    },
    {
      key: `getContext`,
      value: function () {
        return this.context[this.context.length - 1];
      },
    },
    {
      key: `parsePattern`,
      value: function (e) {
        if (!e) throw Error(`Pattern is required`);
        var t = e.match(Ge);
        if (t) {
          var n = t[1],
            r = e.slice(0, t.index),
            i = e.slice(t.index + n.length);
          switch (n) {
            case `(?:`:
              (r && this.parsePattern(r),
                this.startContext({ or: !0, instructions: [], branches: [] }));
              break;
            case `)`:
              if (!this.getContext().or)
                throw Error(`")" operator must be preceded by "(?:" operator`);
              if ((r && this.parsePattern(r), this.getContext().instructions.length === 0))
                throw Error(`No instructions found after "|" operator in an "or" group`);
              var a = this.getContext().branches;
              (a.push(Ke(this.getContext().instructions)),
                this.endContext(),
                this.getContext().instructions.push({ op: `|`, args: a }));
              break;
            case `|`:
              if (!this.getContext().or)
                throw Error(`"|" operator can only be used inside "or" groups`);
              if ((r && this.parsePattern(r), !this.getContext().branches)) {
                if (this.context.length === 1) this.getContext().branches = [];
                else throw Error(`"branches" not found in an "or" group context`);
              }
              (this.getContext().branches.push(Ke(this.getContext().instructions)),
                (this.getContext().instructions = []));
              break;
            case `[`:
              (r && this.parsePattern(r), this.startContext({ oneOfSet: !0 }));
              break;
            case `]`:
              if (!this.getContext().oneOfSet)
                throw Error(`"]" operator must be preceded by "[" operator`);
              (this.endContext(), this.getContext().instructions.push({ op: `[]`, args: Ue(r) }));
              break;
            default:
              throw Error(`Unknown operator: ${n}`);
          }
          i && this.parsePattern(i);
        } else {
          if (We.test(e)) throw Error(`Illegal characters found in a pattern: ${e}`);
          this.getContext().instructions = this.getContext().instructions.concat(e.split(``));
        }
      },
    },
  ]);
})();
function Ue(e) {
  for (var t = [], n = 0; n < e.length;) {
    if (e[n] === `-`) {
      if (n === 0 || n === e.length - 1) throw Error(`Couldn't parse a one-of set pattern: ${e}`);
      for (var r = e[n - 1].charCodeAt(0) + 1, i = e[n + 1].charCodeAt(0) - 1, a = r; a <= i;)
        (t.push(String.fromCharCode(a)), a++);
    } else t.push(e[n]);
    n++;
  }
  return t;
}
var We = /[\(\)\[\]\?\:\|]/,
  Ge = RegExp(`(\\||\\(\\?\\:|\\)|\\[|\\])`);
function Ke(e) {
  return e.length === 1 ? e[0] : e;
}
function qe(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = Je(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Je(e, t) {
  if (e) {
    if (typeof e == `string`) return Ye(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? Ye(e, t)
          : void 0
    );
  }
}
function Ye(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function G(e) {
  "@babel/helpers - typeof";
  return (
    (G =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    G(e)
  );
}
function Xe(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Ze(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, $e(r.key), r));
  }
}
function Qe(e, t, n) {
  return (
    t && Ze(e.prototype, t),
    n && Ze(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function $e(e) {
  var t = et(e, `string`);
  return G(t) == `symbol` ? t : t + ``;
}
function et(e, t) {
  if (G(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (G(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var tt = (function () {
  function e(t) {
    (Xe(this, e), (this.matchTree = new He().parse(t)));
  }
  return Qe(e, [
    {
      key: `match`,
      value: function (e) {
        var t = (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}).allowOverflow;
        if (!e) throw Error(`String is required`);
        var n = nt(e.split(``), this.matchTree, !0);
        if ((n && n.match && delete n.matchedChars, !(n && n.overflow && !t))) return n;
      },
    },
  ]);
})();
function nt(e, t, n) {
  if (typeof t == `string`) {
    var r = e.join(``);
    return t.indexOf(r) === 0
      ? e.length === t.length
        ? { match: !0, matchedChars: e }
        : { partialMatch: !0 }
      : r.indexOf(t) === 0
        ? n && e.length > t.length
          ? { overflow: !0 }
          : { match: !0, matchedChars: e.slice(0, t.length) }
        : void 0;
  }
  if (Array.isArray(t)) {
    for (var i = e.slice(), a = 0; a < t.length;) {
      var o = t[a],
        s = nt(i, o, n && a === t.length - 1);
      if (!s) return;
      if (s.overflow) return s;
      if (s.match) {
        if (((i = i.slice(s.matchedChars.length)), i.length === 0))
          return a === t.length - 1 ? { match: !0, matchedChars: e } : { partialMatch: !0 };
      } else if (s.partialMatch) return { partialMatch: !0 };
      else
        throw Error(`Unsupported match result:
${JSON.stringify(s, null, 2)}`);
      a++;
    }
    return n ? { overflow: !0 } : { match: !0, matchedChars: e.slice(0, e.length - i.length) };
  }
  switch (t.op) {
    case `|`:
      for (var c, l = qe(t.args), u; !(u = l()).done;) {
        var d = nt(e, u.value, n);
        if (d) {
          if (d.overflow) return d;
          if (d.match) return { match: !0, matchedChars: d.matchedChars };
          if (d.partialMatch) c = !0;
          else
            throw Error(`Unsupported match result:
${JSON.stringify(d, null, 2)}`);
        }
      }
      return c ? { partialMatch: !0 } : void 0;
    case `[]`:
      for (var f = qe(t.args), p; !(p = f()).done;) {
        var m = p.value;
        if (e[0] === m)
          return e.length === 1
            ? { match: !0, matchedChars: e }
            : n
              ? { overflow: !0 }
              : { match: !0, matchedChars: [m] };
      }
      return;
    default:
      throw Error(`Unsupported instruction tree: ${t}`);
  }
}
function K(e) {
  "@babel/helpers - typeof";
  return (
    (K =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    K(e)
  );
}
function rt(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = it(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function it(e, t) {
  if (e) {
    if (typeof e == `string`) return at(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? at(e, t)
          : void 0
    );
  }
}
function at(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function ot(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function st(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, lt(r.key), r));
  }
}
function ct(e, t, n) {
  return (
    t && st(e.prototype, t),
    n && st(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function lt(e) {
  var t = ut(e, `string`);
  return K(t) == `symbol` ? t : t + ``;
}
function ut(e, t) {
  if (K(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (K(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var dt = `9`,
  ft = U(dt, 15),
  pt = /[- ]/,
  q = !0,
  mt =
    q &&
    function () {
      return /\[([^\[\]])*\]/g;
    },
  ht =
    q &&
    function () {
      return /\d(?=[^,}][^,}])/g;
    },
  gt = RegExp(`[` + O + `]*\\$1[` + O + `]*(\\$\\d[` + O + `]*)*$`),
  _t = 3,
  vt = (function () {
    function e(t) {
      t.state;
      var n = t.metadata;
      (ot(this, e), (this.metadata = n), this.resetFormat());
    }
    return ct(e, [
      {
        key: `resetFormat`,
        value: function () {
          ((this.chosenFormat = void 0),
            (this.template = void 0),
            (this.nationalNumberTemplate = void 0),
            (this.populatedNationalNumberTemplate = void 0),
            (this.populatedNationalNumberTemplatePosition = -1));
        },
      },
      {
        key: `reset`,
        value: function (e, t) {
          (this.resetFormat(),
            e
              ? ((this.isNANP = e.callingCode() === `1`),
                (this.matchingFormats = e.formats()),
                t.nationalSignificantNumber && this.narrowDownMatchingFormats(t))
              : ((this.isNANP = void 0), (this.matchingFormats = [])));
        },
      },
      {
        key: `format`,
        value: function (e, t) {
          var n = this;
          if (Ne(t.nationalSignificantNumber, this.metadata))
            for (var r = rt(this.matchingFormats), i; !(i = r()).done;) {
              var a = i.value,
                o = Me(t, a, {
                  metadata: this.metadata,
                  shouldTryNationalPrefixFormattingRule: function (e) {
                    return n.shouldTryNationalPrefixFormattingRule(e, {
                      international: t.international,
                      nationalPrefix: t.nationalPrefix,
                    });
                  },
                  getSeparatorAfterNationalPrefix: function (e) {
                    return n.getSeparatorAfterNationalPrefix(e);
                  },
                });
              if (o)
                return (
                  this.resetFormat(),
                  (this.chosenFormat = a),
                  this.setNationalNumberTemplate(o.replace(/\d/g, `x`), t),
                  (this.populatedNationalNumberTemplate = o),
                  (this.populatedNationalNumberTemplatePosition = this.template.lastIndexOf(`x`)),
                  o
                );
            }
          return this.formatNationalNumberWithNextDigits(e, t);
        },
      },
      {
        key: `formatNationalNumberWithNextDigits`,
        value: function (e, t) {
          var n = this.chosenFormat,
            r = this.chooseFormat(t);
          if (r)
            return r === n
              ? this.formatNextNationalNumberDigits(e)
              : this.formatNextNationalNumberDigits(t.getNationalDigits());
        },
      },
      {
        key: `narrowDownMatchingFormats`,
        value: function (e) {
          var t = this,
            n = e.nationalSignificantNumber,
            r = e.nationalPrefix,
            i = e.international,
            a = n,
            o = a.length - _t;
          (o < 0 && (o = 0),
            (this.matchingFormats = this.matchingFormats.filter(function (e) {
              return t.formatSuits(e, i, r) && t.formatMatches(e, a, o);
            })),
            this.chosenFormat &&
              this.matchingFormats.indexOf(this.chosenFormat) === -1 &&
              this.resetFormat());
        },
      },
      {
        key: `formatSuits`,
        value: function (e, t, n) {
          return !(
            (n &&
              !e.usesNationalPrefix() &&
              !e.nationalPrefixIsOptionalWhenFormattingInNationalFormat()) ||
            (!t && !n && e.nationalPrefixIsMandatoryWhenFormattingInNationalFormat())
          );
        },
      },
      {
        key: `formatMatches`,
        value: function (e, t, n) {
          var r = e.leadingDigitsPatterns().length;
          if (r === 0) return !0;
          n = Math.min(n, r - 1);
          var i = e.leadingDigitsPatterns()[n];
          if (t.length < _t)
            try {
              return new tt(i).match(t, { allowOverflow: !0 }) !== void 0;
            } catch (e) {
              return (console.error(e), !0);
            }
          return RegExp(`^(${i})`).test(t);
        },
      },
      {
        key: `getFormatFormat`,
        value: function (e, t) {
          return t ? e.internationalFormat() : e.format();
        },
      },
      {
        key: `chooseFormat`,
        value: function (e) {
          for (
            var t = this,
              n = function () {
                var n = a.value;
                return t.chosenFormat === n
                  ? 0
                  : gt.test(t.getFormatFormat(n, e.international))
                    ? t.createTemplateForFormat(n, e)
                      ? ((t.chosenFormat = n), 0)
                      : ((t.matchingFormats = t.matchingFormats.filter(function (e) {
                          return e !== n;
                        })),
                        1)
                    : 1;
              },
              r,
              i = rt(this.matchingFormats.slice()),
              a;
            !(a = i()).done && ((r = n()), r !== 0);
          );
          return (this.chosenFormat || this.resetFormat(), this.chosenFormat);
        },
      },
      {
        key: `createTemplateForFormat`,
        value: function (e, t) {
          if (!(q && e.pattern().indexOf(`|`) >= 0)) {
            var n = this.getTemplateForFormat(e, t);
            if (n) return (this.setNationalNumberTemplate(n, t), !0);
          }
        },
      },
      {
        key: `getSeparatorAfterNationalPrefix`,
        value: function (e) {
          return this.isNANP ||
            (e && e.nationalPrefixFormattingRule() && pt.test(e.nationalPrefixFormattingRule()))
            ? ` `
            : ``;
        },
      },
      {
        key: `getInternationalPrefixBeforeCountryCallingCode`,
        value: function (e, t) {
          var n = e.IDDPrefix,
            r = e.missingPlus;
          return n ? (t && t.spacing === !1 ? n : n + ` `) : r ? `` : `+`;
        },
      },
      {
        key: `getTemplate`,
        value: function (e) {
          if (this.template) {
            for (
              var t = -1,
                n = 0,
                r = e.international
                  ? this.getInternationalPrefixBeforeCountryCallingCode(e, { spacing: !1 })
                  : ``;
              n < r.length + e.getDigitsWithoutInternationalPrefix().length;
            )
              ((t = this.template.indexOf(`x`, t + 1)), n++);
            return ke(this.template, t + 1);
          }
        },
      },
      {
        key: `setNationalNumberTemplate`,
        value: function (e, t) {
          ((this.nationalNumberTemplate = e),
            (this.populatedNationalNumberTemplate = e),
            (this.populatedNationalNumberTemplatePosition = -1),
            (this.template = t.international
              ? this.getInternationalPrefixBeforeCountryCallingCode(t).replace(/[\d\+]/g, `x`) +
                U(`x`, t.callingCode.length) +
                ` ` +
                e
              : e));
        },
      },
      {
        key: `getTemplateForFormat`,
        value: function (e, t) {
          var n = t.nationalSignificantNumber,
            r = t.international,
            i = t.nationalPrefix,
            a = t.prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix,
            o = e.pattern();
          q && (o = o.replace(mt(), `\\d`).replace(ht(), `\\d`));
          var s = ft.match(o)[0];
          if (!(n.length > s.length)) {
            var c = RegExp(`^` + o + `$`),
              l = n.replace(/\d/g, dt);
            c.test(l) && (s = l);
            var u = this.getFormatFormat(e, r),
              d;
            if (
              this.shouldTryNationalPrefixFormattingRule(e, { international: r, nationalPrefix: i })
            ) {
              var f = u.replace(I, e.nationalPrefixFormattingRule());
              if (
                S(e.nationalPrefixFormattingRule()) === (i || ``) + S(`$1`) &&
                ((u = f), (d = !0), i)
              )
                for (var p = i.length; p > 0;) ((u = u.replace(/\d/, `x`)), p--);
            }
            var m = s.replace(new RegExp(o), u).replace(new RegExp(dt, `g`), `x`);
            return (
              d ||
                (a
                  ? (m = U(`x`, a.length) + ` ` + m)
                  : i && (m = U(`x`, i.length) + this.getSeparatorAfterNationalPrefix(e) + m)),
              r && (m = b(m)),
              m
            );
          }
        },
      },
      {
        key: `formatNextNationalNumberDigits`,
        value: function (e) {
          var t = je(
            this.populatedNationalNumberTemplate,
            this.populatedNationalNumberTemplatePosition,
            e,
          );
          if (!t) this.resetFormat();
          else
            return (
              (this.populatedNationalNumberTemplate = t[0]),
              (this.populatedNationalNumberTemplatePosition = t[1]),
              ke(
                this.populatedNationalNumberTemplate,
                this.populatedNationalNumberTemplatePosition + 1,
              )
            );
        },
      },
      {
        key: `shouldTryNationalPrefixFormattingRule`,
        value: function (e, t) {
          var n = t.international,
            r = t.nationalPrefix;
          if (e.nationalPrefixFormattingRule()) {
            var i = e.usesNationalPrefix();
            if ((i && r) || (!i && !n)) return !0;
          }
        },
      },
    ]);
  })();
function J(e) {
  "@babel/helpers - typeof";
  return (
    (J =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    J(e)
  );
}
function yt(e, t) {
  return wt(e) || Ct(e, t) || xt(e, t) || bt();
}
function bt() {
  throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function xt(e, t) {
  if (e) {
    if (typeof e == `string`) return St(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? St(e, t)
          : void 0
    );
  }
}
function St(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function Ct(e, t) {
  var n = e == null ? null : (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n != null) {
    var r,
      i,
      a,
      o,
      s = [],
      c = !0,
      l = !1;
    try {
      if (((a = (n = n.call(e)).next), t === 0)) {
        if (Object(n) !== n) return;
        c = !1;
      } else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
    } catch (e) {
      ((l = !0), (i = e));
    } finally {
      try {
        if (!c && n.return != null && ((o = n.return()), Object(o) !== o)) return;
      } finally {
        if (l) throw i;
      }
    }
    return s;
  }
}
function wt(e) {
  if (Array.isArray(e)) return e;
}
function Tt(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Et(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Ot(r.key), r));
  }
}
function Dt(e, t, n) {
  return (
    t && Et(e.prototype, t),
    n && Et(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Ot(e) {
  var t = kt(e, `string`);
  return J(t) == `symbol` ? t : t + ``;
}
function kt(e, t) {
  if (J(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (J(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var At = `[` + O + l + `]+`,
  jt = RegExp(`^` + At + `$`, `i`),
  Mt = `(?:[` + r + `][` + O + l + `]*|[` + O + l + `]+)`,
  Nt = RegExp(`[^` + O + l + `]+.*$`),
  Pt = /[^\d\[\]]/,
  Ft = (function () {
    function e(t) {
      var n = t.defaultCountry,
        r = t.defaultCallingCode,
        i = t.metadata,
        a = t.onNationalSignificantNumberChange;
      (Tt(this, e),
        (this.defaultCountry = n),
        (this.defaultCallingCode = r),
        (this.metadata = i),
        (this.onNationalSignificantNumberChange = a));
    }
    return Dt(e, [
      {
        key: `input`,
        value: function (e, t) {
          var n = yt(Rt(e), 2),
            r = n[0],
            i = n[1],
            a = S(r),
            o;
          return (
            i && (t.digits || (t.startInternationalNumber(void 0, void 0), a || (o = !0))),
            a && this.inputDigits(a, t),
            { digits: a, justLeadingPlus: o }
          );
        },
      },
      {
        key: `inputDigits`,
        value: function (e, t) {
          var n = t.digits,
            r = n.length < 3 && n.length + e.length >= 3;
          if (
            (t.appendDigits(e),
            r && this.extractIddPrefix(t),
            this.isWaitingForCountryCallingCode(t))
          ) {
            if (!this.extractCountryCallingCode(t)) return;
          } else t.appendNationalSignificantNumberDigits(e);
          t.international ||
            this.hasExtractedNationalSignificantNumber ||
            this.extractNationalSignificantNumber(t.getNationalDigits(), function (e) {
              return t.update(e);
            });
        },
      },
      {
        key: `isWaitingForCountryCallingCode`,
        value: function (e) {
          var t = e.international,
            n = e.callingCode;
          return t && !n;
        },
      },
      {
        key: `extractCountryCallingCode`,
        value: function (e) {
          var t = B(
              `+` + e.getDigitsWithoutInternationalPrefix(),
              e.country,
              this.defaultCountry,
              this.defaultCallingCode,
              this.metadata.metadata,
            ),
            n = t.countryCallingCode,
            r = t.number;
          if (n) return (e.setCallingCode(n), e.update({ nationalSignificantNumber: r }), !0);
        },
      },
      {
        key: `reset`,
        value: function (e) {
          if (e) {
            this.hasSelectedNumberingPlan = !0;
            var t = e._nationalPrefixForParsing();
            this.couldPossiblyExtractAnotherNationalSignificantNumber = t && Pt.test(t);
          } else
            ((this.hasSelectedNumberingPlan = void 0),
              (this.couldPossiblyExtractAnotherNationalSignificantNumber = void 0));
        },
      },
      {
        key: `extractNationalSignificantNumber`,
        value: function (e, t) {
          if (this.hasSelectedNumberingPlan) {
            var n = g(e, this.metadata),
              r = n.nationalPrefix,
              i = n.nationalNumber,
              a = n.carrierCode;
            if (i !== e) return (this.onExtractedNationalNumber(r, a, i, e, t), !0);
          }
        },
      },
      {
        key: `extractAnotherNationalSignificantNumber`,
        value: function (e, t, n) {
          if (!this.hasExtractedNationalSignificantNumber)
            return this.extractNationalSignificantNumber(e, n);
          if (this.couldPossiblyExtractAnotherNationalSignificantNumber) {
            var r = g(e, this.metadata),
              i = r.nationalPrefix,
              a = r.nationalNumber,
              o = r.carrierCode;
            if (a !== t) return (this.onExtractedNationalNumber(i, o, a, e, n), !0);
          }
        },
      },
      {
        key: `onExtractedNationalNumber`,
        value: function (e, t, n, r, i) {
          var a = !1,
            o,
            s = r.lastIndexOf(n);
          if (s < 0 || s !== r.length - n.length) a = !0;
          else {
            var c = r.slice(0, s);
            c && c !== e && (o = c);
          }
          (i({
            nationalPrefix: e,
            carrierCode: t,
            nationalSignificantNumber: n,
            nationalSignificantNumberIsModified: a,
            prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix: o,
          }),
            (this.hasExtractedNationalSignificantNumber = !0),
            this.onNationalSignificantNumberChange());
        },
      },
      {
        key: `reExtractNationalSignificantNumber`,
        value: function (e) {
          if (
            this.extractAnotherNationalSignificantNumber(
              e.getNationalDigits(),
              e.nationalSignificantNumber,
              function (t) {
                return e.update(t);
              },
            )
          )
            return !0;
          if (this.extractIddPrefix(e) || this.fixMissingPlus(e))
            return (this.extractCallingCodeAndNationalSignificantNumber(e), !0);
        },
      },
      {
        key: `extractIddPrefix`,
        value: function (e) {
          var t = e.international,
            n = e.IDDPrefix,
            r = e.digits;
          if ((e.nationalSignificantNumber, !(t || n))) {
            var a = i(r, this.defaultCountry, this.defaultCallingCode, this.metadata.metadata);
            if (a !== void 0 && a !== r)
              return (
                e.update({ IDDPrefix: r.slice(0, r.length - a.length) }),
                this.startInternationalNumber(e, { country: void 0, callingCode: void 0 }),
                !0
              );
          }
        },
      },
      {
        key: `fixMissingPlus`,
        value: function (e) {
          if (!e.international) {
            var t = m(
              e.digits,
              e.country,
              this.defaultCountry,
              this.defaultCallingCode,
              this.metadata.metadata,
            ).countryCallingCode;
            if (t)
              return (
                e.update({ missingPlus: !0 }),
                this.startInternationalNumber(e, { country: e.country, callingCode: t }),
                !0
              );
          }
        },
      },
      {
        key: `startInternationalNumber`,
        value: function (e, t) {
          var n = t.country,
            r = t.callingCode;
          (e.startInternationalNumber(n, r),
            e.nationalSignificantNumber &&
              (e.resetNationalSignificantNumber(),
              this.onNationalSignificantNumberChange(),
              (this.hasExtractedNationalSignificantNumber = void 0)));
        },
      },
      {
        key: `extractCallingCodeAndNationalSignificantNumber`,
        value: function (e) {
          this.extractCountryCallingCode(e) &&
            this.extractNationalSignificantNumber(e.getNationalDigits(), function (t) {
              return e.update(t);
            });
        },
      },
    ]);
  })();
function It(e) {
  var t = e.search(Mt);
  if (!(t < 0)) {
    e = e.slice(t);
    var n;
    return (
      e[0] === `+` && ((n = !0), (e = e.slice(1))), (e = e.replace(Nt, ``)), n && (e = `+` + e), e
    );
  }
}
function Lt(e) {
  var t = It(e) || ``;
  return t[0] === `+` ? [t.slice(1), !0] : [t];
}
function Rt(e) {
  var t = yt(Lt(e), 2),
    n = t[0],
    r = t[1];
  return (jt.test(n) || (n = ``), [n, r]);
}
function Y(e) {
  "@babel/helpers - typeof";
  return (
    (Y =
      typeof Symbol == `function` && typeof Symbol.iterator == `symbol`
        ? function (e) {
            return typeof e;
          }
        : function (e) {
            return e &&
              typeof Symbol == `function` &&
              e.constructor === Symbol &&
              e !== Symbol.prototype
              ? `symbol`
              : typeof e;
          }),
    Y(e)
  );
}
function zt(e, t) {
  return Wt(e) || Ut(e, t) || Vt(e, t) || Bt();
}
function Bt() {
  throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Vt(e, t) {
  if (e) {
    if (typeof e == `string`) return Ht(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? Ht(e, t)
          : void 0
    );
  }
}
function Ht(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function Ut(e, t) {
  var n = e == null ? null : (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n != null) {
    var r,
      i,
      a,
      o,
      s = [],
      c = !0,
      l = !1;
    try {
      if (((a = (n = n.call(e)).next), t === 0)) {
        if (Object(n) !== n) return;
        c = !1;
      } else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
    } catch (e) {
      ((l = !0), (i = e));
    } finally {
      try {
        if (!c && n.return != null && ((o = n.return()), Object(o) !== o)) return;
      } finally {
        if (l) throw i;
      }
    }
    return s;
  }
}
function Wt(e) {
  if (Array.isArray(e)) return e;
}
function Gt(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Kt(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Jt(r.key), r));
  }
}
function qt(e, t, n) {
  return (
    t && Kt(e.prototype, t),
    n && Kt(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Jt(e) {
  var t = Yt(e, `string`);
  return Y(t) == `symbol` ? t : t + ``;
}
function Yt(e, t) {
  if (Y(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (Y(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var Xt = (function () {
  function t(e, n) {
    (Gt(this, t), (this.metadata = new E(n)));
    var r = zt(this.getCountryAndCallingCode(e), 2),
      i = r[0],
      a = r[1];
    ((this.defaultCountry = i), (this.defaultCallingCode = a), this.reset());
  }
  return qt(t, [
    {
      key: `getCountryAndCallingCode`,
      value: function (e) {
        var t, n;
        return (
          e && (o(e) ? ((t = e.defaultCountry), (n = e.defaultCallingCode)) : (t = e)),
          t && !this.metadata.hasCountry(t) && (t = void 0),
          [t, n]
        );
      },
    },
    {
      key: `input`,
      value: function (e) {
        var t = this.parser.input(e, this.state),
          n = t.digits;
        if (t.justLeadingPlus) this.formattedOutput = `+`;
        else if (n) {
          (this.determineTheCountryIfNeeded(),
            this.state.nationalSignificantNumber &&
              this.formatter.narrowDownMatchingFormats(this.state));
          var r;
          if (
            (this.metadata.hasSelectedNumberingPlan() && (r = this.formatter.format(n, this.state)),
            r === void 0 && this.parser.reExtractNationalSignificantNumber(this.state))
          ) {
            this.determineTheCountryIfNeeded();
            var i = this.state.getNationalDigits();
            i && (r = this.formatter.format(i, this.state));
          }
          this.formattedOutput = r ? this.getFullNumber(r) : this.getNonFormattedNumber();
        }
        return this.formattedOutput;
      },
    },
    {
      key: `reset`,
      value: function () {
        var e = this;
        return (
          (this.state = new we({
            onCountryChange: function (t) {
              e.country = t;
            },
            onCallingCodeChange: function (t, n) {
              (e.metadata.selectNumberingPlan(n || t),
                e.formatter.reset(e.metadata.numberingPlan, e.state),
                e.parser.reset(e.metadata.numberingPlan));
            },
          })),
          (this.formatter = new vt({ state: this.state, metadata: this.metadata })),
          (this.parser = new Ft({
            defaultCountry: this.defaultCountry,
            defaultCallingCode: this.defaultCallingCode,
            metadata: this.metadata,
            state: this.state,
            onNationalSignificantNumberChange: function () {
              (e.determineTheCountryIfNeeded(),
                e.formatter.reset(e.metadata.numberingPlan, e.state));
            },
          })),
          this.state.reset({ country: this.defaultCountry, callingCode: this.defaultCallingCode }),
          (this.formattedOutput = ``),
          this
        );
      },
    },
    {
      key: `isInternational`,
      value: function () {
        return this.state.international;
      },
    },
    {
      key: `getCallingCode`,
      value: function () {
        if (this.isInternational()) return this.state.callingCode;
      },
    },
    {
      key: `getCountryCallingCode`,
      value: function () {
        return this.getCallingCode();
      },
    },
    {
      key: `getCountry`,
      value: function () {
        if (this.state.digits) return this._getCountry();
      },
    },
    {
      key: `_getCountry`,
      value: function () {
        return this.state.country;
      },
    },
    {
      key: `determineTheCountryIfNeeded`,
      value: function () {
        (!this.state.country || this.isCountryCallingCodeAmbiguous()) && this.determineTheCountry();
      },
    },
    {
      key: `getFullNumber`,
      value: function (e) {
        var t = this;
        if (this.isInternational()) {
          var n = function (e) {
              return (
                t.formatter.getInternationalPrefixBeforeCountryCallingCode(t.state, {
                  spacing: !!e,
                }) + e
              );
            },
            r = this.state.callingCode;
          return n(
            r ? (e ? `${r} ${e}` : r) : `${this.state.getDigitsWithoutInternationalPrefix()}`,
          );
        }
        return e;
      },
    },
    {
      key: `getNonFormattedNationalNumberWithPrefix`,
      value: function () {
        var e = this.state,
          t = e.nationalSignificantNumber,
          n = e.prefixBeforeNationalSignificantNumberThatIsNotNationalPrefix,
          r = e.nationalPrefix,
          i = t,
          a = n || r;
        return (a && (i = a + i), i);
      },
    },
    {
      key: `getNonFormattedNumber`,
      value: function () {
        var e = this.state.nationalSignificantNumberIsModified;
        return this.getFullNumber(
          e ? this.state.getNationalDigits() : this.getNonFormattedNationalNumberWithPrefix(),
        );
      },
    },
    {
      key: `getNonFormattedTemplate`,
      value: function () {
        var e = this.getNonFormattedNumber();
        if (e) return e.replace(/[\+\d]/g, `x`);
      },
    },
    {
      key: `isCountryCallingCodeAmbiguous`,
      value: function () {
        var e = this.state.callingCode,
          t = this.metadata.getCountryCodesForCallingCode(e);
        return t && t.length > 1;
      },
    },
    {
      key: `determineTheCountry`,
      value: function () {
        var e = n(this.isInternational() ? this.state.callingCode : this.defaultCallingCode, {
          nationalNumber: this.state.nationalSignificantNumber,
          metadata: this.metadata,
        });
        e !== this.state.country &&
          (this.state.setCountry(e), e && this.metadata.selectNumberingPlan(e));
      },
    },
    {
      key: `getNumberValue`,
      value: function () {
        var e = this.state,
          t = e.digits,
          n = e.callingCode,
          r = e.country,
          i = e.nationalSignificantNumber;
        if (t) {
          if (this.isInternational()) return n ? `+` + n + i : `+` + t;
          if (r || n) return `+` + (r ? this.metadata.countryCallingCode() : n) + i;
        }
      },
    },
    {
      key: `getNumber`,
      value: function () {
        var e = this.state,
          t = e.nationalSignificantNumber,
          n = e.carrierCode,
          r = e.callingCode;
        if (t) {
          var i = this._getCountry();
          if (i || r) {
            if (i && i === this.defaultCountry) {
              var a = Zt(this.metadata.numberingPlan.callingCode(), t, this.metadata);
              a && (i = a);
            }
            var o = new v(i || r, t, this.metadata.metadata);
            return (n && (o.carrierCode = n), o);
          }
        }
      },
    },
    {
      key: `isPossible`,
      value: function () {
        var e = this.getNumber();
        return e ? e.isPossible() : !1;
      },
    },
    {
      key: `isValid`,
      value: function () {
        var e = this.getNumber();
        return e ? e.isValid() : !1;
      },
    },
    {
      key: `validateLength`,
      value: function () {
        var t = this.state,
          n = t.digits,
          r = t.nationalSignificantNumber;
        if (!n) return `NOT_A_NUMBER`;
        if (!this.metadata.numberingPlan) return `INVALID_COUNTRY`;
        if (!r) return `TOO_SHORT`;
        var i = e(r, void 0, this.metadata);
        if (i !== `IS_POSSIBLE`) return i;
      },
    },
    {
      key: `getNationalNumber`,
      value: function () {
        return this.state.nationalSignificantNumber;
      },
    },
    {
      key: `getChars`,
      value: function () {
        return (this.state.international ? `+` : ``) + this.state.digits;
      },
    },
    {
      key: `getTemplate`,
      value: function () {
        return this.formatter.getTemplate(this.state) || this.getNonFormattedTemplate() || ``;
      },
    },
  ]);
})();
function Zt(e, t, n) {
  var r = n.getCountryCodesForCallingCode(e);
  if (r.length > 1) return R(t, r, n.metadata);
}
function Qt(e) {
  return new E(e).getCountries();
}
function X(e) {
  return Xt.call(this, e, d);
}
((X.prototype = Object.create(Xt.prototype, {})), (X.prototype.constructor = X));
function $t() {
  return s(Qt, arguments);
}
var Z = p();
function en({ value: e, onChange: t, name: n, filter: r = !1, required: i = !1 }) {
  return (0, Z.jsx)(c, {
    name: n,
    label: `Country`,
    value: e,
    onChange: t,
    options: u,
    placeholder: r ? `Any country` : `Search country`,
    allowEmptyOption: r ? `Any country` : void 0,
    allowCustom: !0,
    required: i,
    autoComplete: `country-name`,
  });
}
function Q(e, t, n) {
  if (e.senderId === t) return !1;
  try {
    if (JSON.parse(localStorage.getItem(`hrwala-read-message-ids:${t}`) || `[]`).includes(e.id))
      return !1;
  } catch {}
  let r = Date.parse(n[e.applicationId] || ``),
    i = Date.parse(e.createdAt);
  return !Number.isFinite(r) || i > r;
}
function tn(e, t) {
  try {
    let n = JSON.parse(localStorage.getItem(`hrwala-read-message-ids:${e}`) || `[]`);
    localStorage.setItem(
      `hrwala-read-message-ids:${e}`,
      JSON.stringify([...new Set([...n, ...t.map((e) => e.id)])].slice(-1e4)),
    );
  } catch {}
}
var $ = D(h(), 1),
  nn = L();
function rn({ jobId: e, fallback: t, onClose: n }) {
  let r = (0, $.useRef)(null);
  return (
    (0, $.useEffect)(() => {
      r.current?.showModal();
    }, []),
    (0, nn.createPortal)(
      (0, Z.jsx)(`dialog`, {
        ref: r,
        className: `company-profile-dialog`,
        "aria-label": `${t?.companyName || `Company`} profile`,
        onCancel: (e) => {
          (e.preventDefault(), e.stopPropagation(), n());
        },
        onClick: (e) => {
          e.target === e.currentTarget && n();
        },
        children: (0, Z.jsx)(`div`, {
          className: `company-profile-dialog-content`,
          children: (0, Z.jsx)(k, {
            jobId: e,
            fallback: t,
            onClose: n,
            backLabel: `Close company profile`,
          }),
        }),
      }),
      document.body,
    )
  );
}
function an(e) {
  return e
    .replace(/\r/g, ``)
    .replace(/\bhrwala\s+hiring team\b/gi, `HRwala Team`)
    .replace(/^Automatic HRwala application update\.?[ \t]*$/gim, ``)
    .replace(/^Application update:[^\n]*\n+/, ``)
    .replace(/(Best regards,?)[ \t]*\n+[ \t]*/gi, `$1 `)
    .replace(
      /\n[ \t]*\n+/g,
      `
`,
    )
    .trim();
}
var on = new Map();
function sn() {
  try {
    let e = new URL(`https://tuoefnaaroqhguyuwson.supabase.co`).hostname.split(`.`)[0];
    return JSON.parse(localStorage.getItem(`sb-${e}-auth-token`) || `null`)?.user?.id || ``;
  } catch {
    return ``;
  }
}
var cn = (e, t) => `hrwala-conversations:v1:${e}:${t}`;
function ln(e) {
  let t = sn();
  if (!t) return null;
  let n = cn(e, t);
  try {
    let e = on.get(n) || JSON.parse(localStorage.getItem(n) || `null`);
    return e?.userId === t && Array.isArray(e.applications) && Array.isArray(e.messages) ? e : null;
  } catch {
    return null;
  }
}
function un(e, t, n, r) {
  if (!t || t !== sn()) return;
  let i = r.slice(-1e3),
    a = new Set(i.map((e) => e.applicationId)),
    o = {
      userId: t,
      applications: n
        .filter((e) => a.has(e.id))
        .map((e) => ({
          id: e.id,
          jobTitle: e.jobTitle,
          companyName: e.companyName,
          candidateName: e.candidateName,
          candidateEmail: e.candidateEmail,
        })),
      messages: i,
    };
  on.set(cn(e, t), o);
  try {
    localStorage.setItem(cn(e, t), JSON.stringify(o));
  } catch {}
}
var dn = `hrwala-prefs-updated`,
  fn = {
    application: !0,
    interviews: !0,
    messages: !0,
    conversationNotifications: !0,
    enterToSend: !0,
    notificationSound: !0,
    frequency: `Weekly`,
    visibility: `all`,
    showPhone: !1,
  },
  pn = {
    newApplications: !0,
    candidateMessages: !0,
    conversationNotifications: !0,
    interviewUpdates: !0,
    jobListingExpiry: !0,
    enterToSend: !0,
    notificationSound: !0,
    companyVisibility: `everyone`,
  };
function mn() {
  try {
    return { ...fn, ...JSON.parse(localStorage.getItem(`hrwala-settings`) || `{}`) };
  } catch {
    return fn;
  }
}
function hn() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-employer-settings`) || `{}`),
      t = { ...pn, ...(e && typeof e == `object` ? e : {}) };
    return {
      ...t,
      companyVisibility: t.companyVisibility === `candidates` ? `candidates` : `everyone`,
    };
  } catch {
    return pn;
  }
}
function gn(e) {
  let t = new Date(e);
  return Number.isNaN(t.getTime())
    ? ``
    : new Intl.DateTimeFormat(`en`, {
        day: `numeric`,
        month: `short`,
        hour: `numeric`,
        minute: `2-digit`,
      }).format(t);
}
function _n({ onOpenCandidateProfile: e, mode: n = `candidate`, applications: r, active: i = !0 }) {
  let [o] = (0, $.useState)(() => ln(n)),
    [s, c] = (0, $.useState)(r?.length ? r : o?.applications || []),
    [l, u] = (0, $.useState)(o?.messages || []),
    [d, p] = (0, $.useState)(o?.userId || ``),
    [m, h] = (0, $.useState)(() => new URLSearchParams(window.location.search).get(`conversation`)),
    [g, v] = (0, $.useState)(``),
    [y, b] = (0, $.useState)(!o),
    [S, C] = (0, $.useState)(!1),
    [w, T] = (0, $.useState)(``),
    [E, D] = (0, $.useState)({}),
    [O, k] = (0, $.useState)(null),
    [A, j] = (0, $.useState)(() => (n === `candidate` ? mn().enterToSend : hn().enterToSend)),
    N = (0, $.useRef)(!1),
    P = (0, $.useRef)(null);
  (0, $.useEffect)(() => {
    let e = () => {
      j(n === `candidate` ? mn().enterToSend : hn().enterToSend);
    };
    return (e(), window.addEventListener(dn, e), () => window.removeEventListener(dn, e));
  }, [n]);
  let I = (0, $.useRef)(null);
  ((0, $.useEffect)(() => {
    r && c((e) => [...r, ...e.filter((e) => e.id.startsWith(`direct:`))]);
  }, [r]),
    (0, $.useEffect)(() => {
      let e = !0;
      async function t() {
        let t = {};
        if (n === `employer`) {
          for (let e of s) {
            let n = e.avatarUrl || e.profile?.photoUrl || ``;
            if (n) {
              t[e.id] = n;
              let r = _(n, `candidate-avatar`);
              r &&
                d &&
                e.candidateId &&
                M(`conversation-candidate:${d}:${e.candidateId}`, r).catch(() => {});
            }
          }
          (e && D((e) => ({ ...e, ...t })),
            await Promise.all(
              s.map(async (n) => {
                if (t[n.id] || !n.candidateId || !d) return;
                let r = await f(`conversation-candidate:${d}:${n.candidateId}`).catch(() => void 0);
                r && ((t[n.id] = await x(r)), e && D((e) => ({ ...e, [n.id]: t[n.id] })));
              }),
            ));
          let n = s.filter((e) => !t[e.id] && e.candidateId),
            r = Array.from(new Set(n.map((e) => e.candidateId))),
            i = [];
          for (let e = 0; e < r.length; e += 5) i.push(r.slice(e, e + 5));
          let a = 0;
          await Promise.allSettled(
            Array.from({ length: Math.min(3, i.length) }, async () => {
              for (; e && a < i.length;) {
                let r = i[a++],
                  { data: o, error: s } = await z
                    .from(`hrwala_employee_directory`)
                    .select(`id,photo_data`)
                    .in(`id`, r)
                    .abortSignal(AbortSignal.timeout(3e4));
                if (!s && o && e) {
                  let e = new Map(
                    o.filter((e) => e.photo_data).map((e) => [e.id, String(e.photo_data)]),
                  );
                  for (let [t, n] of e) {
                    let e = _(n, `candidate-avatar`);
                    e && d && M(`conversation-candidate:${d}:${t}`, e).catch(() => {});
                  }
                  for (let r of n) {
                    let n = e.get(r.candidateId);
                    n && (t[r.id] = n);
                  }
                  D((e) => ({ ...e, ...t }));
                }
              }
            }),
          );
        } else
          try {
            (await Promise.all(
              s.map(async (e) => {
                let n = `conversation-logo:${d}:${e.id}`,
                  r = await f(n).catch(() => void 0);
                r && (t[e.id] = await x(r));
              }),
            ),
              e && D((e) => ({ ...e, ...t })));
            let n = await F(),
              r = new Map(n.map((e) => [e.id, e.logoUrl])),
              i = new Map(
                n
                  .filter((e) => e.logoUrl)
                  .map((e) => [e.companyName.trim().toLowerCase(), e.logoUrl]),
              );
            for (let e of s) {
              let n = l.find((t) => t.applicationId === e.id && t.senderId !== d)?.senderId,
                a = (n ? r.get(n) : ``) || i.get(e.companyName.trim().toLowerCase());
              if (a) {
                if (((t[e.id] = a), a.startsWith(`data:`))) {
                  let t = _(a, `employer-logo`);
                  t && M(`conversation-logo:${d}:${e.id}`, t).catch(() => {});
                } else
                  fetch(a)
                    .then((e) => e.blob())
                    .then((t) =>
                      M(
                        `conversation-logo:${d}:${e.id}`,
                        new File([t], `employer-logo`, { type: t.type }),
                      ),
                    )
                    .catch(() => {});
              }
            }
            let a = JSON.parse(localStorage.getItem(`hrwala-employer-draft`) || `{}`),
              o = typeof a?.email == `string` ? a.email.toLowerCase() : ``,
              c = typeof a?.companyName == `string` ? a.companyName.trim().toLowerCase() : ``,
              u = await f(`employer-logo:${o || `default`}`).catch(() => void 0),
              p = u ? await x(u).catch(() => ``) : ``;
            if (p)
              for (let e of s)
                !t[e.id] && c && e.companyName.trim().toLowerCase() === c && (t[e.id] = p);
          } catch {}
        e && D((e) => ({ ...e, ...t }));
      }
      return (
        s.length && t(),
        () => {
          e = !1;
        }
      );
    }, [s, n === `candidate` ? l : null, n, d]),
    (0, $.useEffect)(() => {
      let e = !0,
        n = 0;
      async function r() {
        let t = ++n;
        try {
          T(``);
          let [{ data: r, error: i }, o, s] = await Promise.all([z.auth.getSession(), a(), ie()]);
          if (i || !r.session?.user) throw Error(`Please sign in again to view messages.`);
          if (!e || t !== n) return;
          p(r.session.user.id);
          let l = [...o, ...s];
          c(l);
          let d = await ne(l.map((e) => e.id));
          if (e && t === n) {
            let e = new Set(d.map((e) => e.id));
            (I.current, (I.current = e), u(d));
          }
        } catch (r) {
          e && t === n && T(r instanceof Error ? r.message : `Messages could not be loaded.`);
        } finally {
          e && t === n && b(!1);
        }
      }
      r();
      let i = te(() => void r()),
        o = t(() => void r()),
        s = () => void r();
      return (
        window.addEventListener(`focus`, s),
        () => {
          ((e = !1), i(), o(), window.removeEventListener(`focus`, s));
        }
      );
    }, [n]),
    (0, $.useEffect)(() => {
      y || un(n, d, s, l);
    }, [n, d, s, l, y]),
    (0, $.useEffect)(() => {
      let { data: e } = z.auth.onAuthStateChange((e, t) => {
        (!t || (d && t.user.id !== d)) && (c([]), u([]), D({}), p(``));
      });
      return () => e.subscription.unsubscribe();
    }, [d]));
  let L = (0, $.useMemo)(() => {
    let e = new Map();
    for (let t of s) {
      let r = l.filter((e) => e.applicationId === t.id);
      if (!r.length) continue;
      let i = r.find((e) => e.senderId !== d)?.senderId,
        a = `${n}:${n === `candidate` ? i || (t.companyName.trim() ? `company:${t.companyName.trim().toLowerCase()}` : t.id) : t.candidateId || (t.candidateEmail.trim() ? `email:${t.candidateEmail.trim().toLowerCase()}` : t.id)}`,
        o = e.get(a) || { application: t, applicationIds: new Set(), messages: [] };
      (o.applicationIds.add(t.id), o.messages.push(...r), e.set(a, o));
    }
    return [...e.entries()]
      .map(([e, t]) => {
        let n = t.messages.sort(
            (e, t) => e.createdAt.localeCompare(t.createdAt) || e.id.localeCompare(t.id),
          ),
          r = n[n.length - 1];
        return {
          key: e,
          application: s.find((e) => e.id === r.applicationId) || t.application,
          applicationIds: [...t.applicationIds],
          replyApplicationId: r.applicationId,
          messages: n,
          latest: r,
        };
      })
      .sort((e, t) => t.latest.createdAt.localeCompare(e.latest.createdAt));
  }, [s, l, n, d]);
  (0, $.useEffect)(() => {
    if (y) return;
    let e = L.find((e) => e.key === m || e.applicationIds.includes(m || ``));
    e ? e.key !== m && h(e.key) : h(L[0]?.key || null);
  }, [L, m, y]);
  let R = L.find((e) => e.key === m || e.applicationIds.includes(m || ``)) || null,
    [B, ee] = (0, $.useState)(() => {
      try {
        return JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
      } catch {
        return {};
      }
    });
  ((0, $.useEffect)(() => {
    if (!i || !R?.latest || !d) return;
    let e = [R.key, ...R.applicationIds];
    if ((tn(d, R.messages), e.every((e) => (B[e] || ``) >= R.latest.createdAt))) {
      let e = L.some((e) => e.messages.some((e) => Q(e, d, B)));
      window.dispatchEvent(
        new CustomEvent(`hrwala-messages-read`, { detail: { mode: n, unread: e } }),
      );
      return;
    }
    let t = {};
    try {
      t = JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
    } catch {}
    let r = { ...t, ...B };
    for (let n of e) r[n] = [t[n] || ``, B[n] || ``, R.latest.createdAt].sort().at(-1);
    (localStorage.setItem(`hrwala-read-messages`, JSON.stringify(r)), ee(r));
    let a = L.some((e) => e.messages.some((e) => Q(e, d, r)));
    window.dispatchEvent(
      new CustomEvent(`hrwala-messages-read`, { detail: { mode: n, unread: a } }),
    );
  }, [i, B, R, d, L, n]),
    (0, $.useEffect)(() => {
      let e = P.current;
      e && (e.scrollTop = e.scrollHeight);
    }, [m, R?.latest?.id]));
  async function oe() {
    if (R && !N.current && g.trim()) {
      ((N.current = !0), C(!0), T(``));
      try {
        let e = await ae(R.replyApplicationId, g);
        (u((t) => [...t.filter((t) => t.id !== e.id), e]), v(``));
      } catch (e) {
        T(e instanceof Error ? e.message : `Your message could not be sent.`);
      } finally {
        ((N.current = !1), C(!1));
      }
    }
  }
  async function se(e) {
    (e.preventDefault(), await oe());
  }
  let ce = n === `candidate` ? `Employer Conversations` : `Candidate Conversations`;
  function le(e, t, r = `sm`) {
    let i = E[e.id] || (n === `employer` ? e.avatarUrl || e.profile?.photoUrl : ``),
      a =
        t
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((e) => e[0])
          .join(``)
          .toUpperCase() || `HR`;
    return i
      ? (0, Z.jsx)(`img`, {
          className: `candidate-message-avatar is-${r}`,
          src: i,
          alt: `${t} profile`,
        })
      : (0, Z.jsx)(`span`, {
          className: `candidate-message-initials is-${r}`,
          "aria-hidden": `true`,
          children: a,
        });
  }
  return (0, Z.jsxs)(`section`, {
    className: `candidate-messages`,
    "aria-label": ce,
    children: [
      O &&
        (0, Z.jsx)(rn, {
          jobId: O.jobId,
          fallback: { companyName: O.companyName, city: O.jobLocation },
          onClose: () => k(null),
        }),
      (0, Z.jsx)(`h2`, { children: ce }),
      (0, Z.jsx)(`div`, { className: `candidate-messages-divider` }),
      y
        ? (0, Z.jsx)(`div`, {
            className: `candidate-conversations-placeholder`,
            "aria-busy": `true`,
            "aria-label": `Conversations`,
            children: [0, 1, 2].map((e) =>
              (0, Z.jsxs)(`div`, { children: [(0, Z.jsx)(`span`, {}), (0, Z.jsx)(`span`, {})] }, e),
            ),
          })
        : L.length === 0
          ? (0, Z.jsxs)(`div`, {
              className: `candidate-messages-empty`,
              children: [
                (0, Z.jsx)(`h3`, { children: `No messages yet` }),
                (0, Z.jsx)(`p`, {
                  children:
                    n === `employer`
                      ? `Open a candidate profile and select Message Candidate to start a conversation.`
                      : `Messages from employers will appear here.`,
                }),
              ],
            })
          : (0, Z.jsxs)(`div`, {
              className: `candidate-messages-workspace`,
              children: [
                (0, Z.jsx)(`div`, {
                  className: `candidate-message-list`,
                  "aria-label": `Conversations`,
                  children: L.map(({ key: e, application: t, latest: r, messages: i }) => {
                    let a = i.some((e) => Q(e, d, B)),
                      o = r ? re(r.body) : null;
                    return (0, Z.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        className: `candidate-message-row${m === e ? ` is-open` : ``}${a ? ` is-unread` : ``}`,
                        onClick: () => h(e),
                        children: [
                          (0, Z.jsxs)(`span`, {
                            className: `candidate-message-row-main`,
                            children: [
                              le(t, n === `candidate` ? t.companyName : t.candidateName, `sm`),
                              (0, Z.jsxs)(`span`, {
                                className: `candidate-message-row-text`,
                                children: [
                                  (0, Z.jsxs)(`strong`, {
                                    children: [
                                      n === `candidate` ? t.companyName : t.candidateName,
                                      a &&
                                        (0, Z.jsx)(`span`, {
                                          className: `conversation-unread-dot`,
                                          "aria-label": `Unread messages`,
                                        }),
                                    ],
                                  }),
                                  (0, Z.jsx)(`small`, { children: t.jobTitle }),
                                  o?.blocked
                                    ? (0, Z.jsx)(`span`, {
                                        className: `candidate-message-preview is-policy-blocked`,
                                        children: `Message hidden — against our policies`,
                                      })
                                    : (0, Z.jsx)(`span`, {
                                        className: `candidate-message-preview`,
                                        children: r?.body,
                                      }),
                                ],
                              }),
                            ],
                          }),
                          (0, Z.jsxs)(`span`, {
                            className: `candidate-message-meta`,
                            children: [
                              (0, Z.jsx)(`time`, {
                                dateTime: r?.createdAt,
                                children: r ? gn(r.createdAt) : ``,
                              }),
                              a
                                ? (0, Z.jsx)(`span`, {
                                    className: `candidate-message-unread`,
                                    children: `New`,
                                  })
                                : null,
                            ],
                          }),
                        ],
                      },
                      e,
                    );
                  }),
                }),
                R
                  ? (0, Z.jsx)(`div`, {
                      className: `candidate-conversation-panel`,
                      children: (0, Z.jsxs)(`div`, {
                        className: `candidate-message-thread`,
                        children: [
                          (0, Z.jsxs)(`header`, {
                            children: [
                              le(
                                R.application,
                                n === `candidate`
                                  ? R.application.companyName
                                  : R.application.candidateName,
                                `lg`,
                              ),
                              (0, Z.jsxs)(`div`, {
                                children: [
                                  (0, Z.jsx)(`h3`, {
                                    children:
                                      n === `employer` && e
                                        ? (0, Z.jsx)(`button`, {
                                            type: `button`,
                                            className: `candidate-chat-profile-link`,
                                            onClick: () =>
                                              e({
                                                ...R.application,
                                                avatarUrl:
                                                  E[R.application.id] || R.application.avatarUrl,
                                              }),
                                            "aria-label": `Open ${R.application.candidateName} profile`,
                                            children: R.application.candidateName,
                                          })
                                        : n === `candidate`
                                          ? (0, Z.jsx)(`button`, {
                                              type: `button`,
                                              className: `candidate-chat-profile-link`,
                                              onClick: () => k(R.application),
                                              "aria-label": `Open ${R.application.companyName} company profile`,
                                              children: R.application.companyName,
                                            })
                                          : R.application.candidateName,
                                  }),
                                  (0, Z.jsx)(`p`, { children: R.application.jobTitle }),
                                ],
                              }),
                            ],
                          }),
                          (0, Z.jsx)(`div`, {
                            ref: P,
                            className: `candidate-message-bubbles`,
                            "aria-live": `polite`,
                            children: R.messages.map((e) => {
                              let t = e.senderId === d,
                                n = re(e.body);
                              return (0, Z.jsxs)(
                                `div`,
                                {
                                  className: `candidate-message-bubble${t ? ` is-mine` : ``}${n.blocked ? ` is-policy-blocked` : ``}${e.applicationStatus ? ` is-status-update` : ``}`,
                                  children: [
                                    e.applicationStatus &&
                                      (0, Z.jsxs)(`span`, {
                                        className: `candidate-status-message-label`,
                                        children: [
                                          (0, Z.jsx)(`svg`, {
                                            width: `15`,
                                            height: `15`,
                                            viewBox: `0 0 24 24`,
                                            fill: `none`,
                                            stroke: `currentColor`,
                                            strokeWidth: `2`,
                                            "aria-hidden": `true`,
                                            children: (0, Z.jsx)(`path`, { d: `m5 12 4 4L19 6` }),
                                          }),
                                          `Application update · `,
                                          e.applicationStatus,
                                        ],
                                      }),
                                    n.blocked
                                      ? (0, Z.jsxs)(Z.Fragment, {
                                          children: [
                                            (0, Z.jsx)(`p`, {
                                              className: `candidate-message-blurred`,
                                              "aria-hidden": `true`,
                                              children: n.blurredMask,
                                            }),
                                            (0, Z.jsxs)(`div`, {
                                              className: `candidate-message-policy-alert`,
                                              role: `status`,
                                              children: [
                                                (0, Z.jsx)(`strong`, {
                                                  children: `This message is against our policies.`,
                                                }),
                                                (0, Z.jsx)(`span`, { children: n.reason }),
                                                (0, Z.jsxs)(`span`, {
                                                  className: `candidate-message-policy-links`,
                                                  children: [
                                                    `View`,
                                                    ` `,
                                                    (0, Z.jsx)(`a`, {
                                                      href: `/privacy-policy`,
                                                      target: `_blank`,
                                                      rel: `noopener noreferrer`,
                                                      children: `Privacy Policy`,
                                                    }),
                                                    ` `,
                                                    `·`,
                                                    ` `,
                                                    (0, Z.jsx)(`a`, {
                                                      href: `/terms`,
                                                      target: `_blank`,
                                                      rel: `noopener noreferrer`,
                                                      children: `Terms & Conditions`,
                                                    }),
                                                  ],
                                                }),
                                              ],
                                            }),
                                          ],
                                        })
                                      : e.applicationStatus
                                        ? (0, Z.jsx)(`div`, {
                                            className: `candidate-status-copy`,
                                            children: an(e.body)
                                              .split(`
`)
                                              .filter(Boolean)
                                              .map((e, t) =>
                                                (0, Z.jsx)(
                                                  `p`,
                                                  {
                                                    className: /^Best regards/i.test(e)
                                                      ? `candidate-status-signature`
                                                      : t === 0
                                                        ? `candidate-status-greeting`
                                                        : void 0,
                                                    children: e,
                                                  },
                                                  t,
                                                ),
                                              ),
                                          })
                                        : (0, Z.jsx)(`p`, { children: e.body }),
                                    (0, Z.jsx)(`time`, {
                                      dateTime: e.createdAt,
                                      children: gn(e.createdAt),
                                    }),
                                  ],
                                },
                                e.id,
                              );
                            }),
                          }),
                          (0, Z.jsxs)(`form`, {
                            className: `candidate-message-reply`,
                            onSubmit: se,
                            children: [
                              (0, Z.jsx)(`textarea`, {
                                "aria-label": `Write a reply`,
                                value: g,
                                maxLength: 5e3,
                                rows: 1,
                                placeholder: A
                                  ? `Write a message... (Enter to send)`
                                  : `Write a message...`,
                                onChange: (e) => v(e.target.value),
                                onKeyDown: (e) => {
                                  A &&
                                    e.key === `Enter` &&
                                    !e.shiftKey &&
                                    !e.nativeEvent.isComposing &&
                                    (e.preventDefault(), oe());
                                },
                              }),
                              (0, Z.jsx)(`button`, {
                                type: `submit`,
                                disabled: S || !g.trim(),
                                children: S ? `Sending...` : `Send`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    })
                  : null,
              ],
            }),
      R &&
        (0, Z.jsxs)(`div`, {
          className: `candidate-message-policy-bar`,
          children: [
            (0, Z.jsx)(`span`, {
              children: `Keep communication on HRwala. Sharing phone/WhatsApp numbers or emails is blurred automatically — `,
            }),
            (0, Z.jsx)(`a`, {
              href: `/privacy-policy`,
              target: `_blank`,
              rel: `noopener noreferrer`,
              children: `Privacy Policy`,
            }),
            ` `,
            `·`,
            ` `,
            (0, Z.jsx)(`a`, {
              href: `/terms`,
              target: `_blank`,
              rel: `noopener noreferrer`,
              children: `Terms & Conditions`,
            }),
          ],
        }),
      w
        ? (0, Z.jsx)(`p`, { className: `candidate-messages-error`, role: `alert`, children: w })
        : null,
    ],
  });
}
function vn(e) {
  let [t, n] = (0, $.useState)([]),
    [r, i] = (0, $.useState)(``),
    [a, o] = (0, $.useState)(!0),
    s = (0, $.useRef)(``),
    c = (0, $.useRef)(null),
    l = (0, $.useCallback)(async () => {
      if (!s.current) return;
      let { data: t, error: r } = await z
        .from(`hrwala_profile_notices`)
        .select(`id,title,message,created_at,read_at,deleted_at`)
        .eq(`user_id`, s.current)
        .is(`deleted_at`, null)
        .order(`created_at`, { ascending: !1 });
      if (r) {
        (i(`Notifications could not be loaded. Please try again.`), o(!1));
        return;
      }
      let a = t || [],
        l = [];
      try {
        l = JSON.parse(localStorage.getItem(`hrwala-team-notice-sounds:${s.current}`) || `[]`);
      } catch {}
      let u = a.filter(
        (e) => !e.read_at && !l.includes(e.id) && (!c.current || !c.current.has(e.id)),
      );
      if (u.length) {
        j(e, `team`);
        try {
          localStorage.setItem(
            `hrwala-team-notice-sounds:${s.current}`,
            JSON.stringify([...new Set([...l, ...u.map((e) => e.id)])].slice(-500)),
          );
        } catch {}
      }
      ((c.current = new Set(a.map((e) => e.id))), n(a), i(``), o(!1));
    }, [e]);
  return (
    (0, $.useEffect)(() => {
      let t = !0,
        n;
      z.auth.getSession().then(async ({ data: r }) => {
        t &&
          ((s.current = r.session?.user.id || ``),
          s.current
            ? (await l(),
              t &&
                (n = z
                  .channel(`team-notices-${e}-${crypto.randomUUID()}`)
                  .on(
                    `postgres_changes`,
                    {
                      event: `*`,
                      schema: `public`,
                      table: `hrwala_profile_notices`,
                      filter: `user_id=eq.${s.current}`,
                    },
                    () => void l(),
                  )
                  .subscribe()))
            : o(!1));
      });
      let r = window.setInterval(() => {
          document.hidden || l();
        }, 3e4),
        i = () => void l();
      return (
        window.addEventListener(`focus`, i),
        () => {
          ((t = !1),
            window.clearInterval(r),
            window.removeEventListener(`focus`, i),
            n && z.removeChannel(n));
        }
      );
    }, [l, e]),
    {
      items: t,
      error: r,
      loading: a,
      refresh: l,
      markRead: async (e) => {
        let t = new Date().toISOString(),
          { error: r } = await z
            .from(`hrwala_profile_notices`)
            .update({ read_at: t })
            .eq(`id`, e)
            .eq(`user_id`, s.current);
        r || n((n) => n.map((n) => (n.id === e ? { ...n, read_at: t } : n)));
      },
      remove: async (e) => {
        let { error: t } = await z
          .from(`hrwala_profile_notices`)
          .update({ deleted_at: new Date().toISOString() })
          .eq(`id`, e)
          .eq(`user_id`, s.current);
        if (t) throw Error(`Notification could not be deleted. Please try again.`);
        n((t) => t.filter((t) => t.id !== e));
      },
      unread: t.some((e) => !e.read_at),
    }
  );
}
function yn({ feed: e }) {
  let [t, n] = (0, $.useState)(null),
    [r, i] = (0, $.useState)([]),
    [a, o] = (0, $.useState)(``),
    s = (0, $.useRef)(null);
  return (
    (0, $.useEffect)(() => {
      t && s.current?.showModal();
    }, [t]),
    (0, Z.jsxs)(`section`, {
      className: `team-notifications`,
      children: [
        (0, Z.jsx)(`header`, { children: (0, Z.jsx)(`h2`, { children: `Notifications` }) }),
        e.loading
          ? (0, Z.jsx)(`p`, { role: `status`, children: `Loading notifications...` })
          : e.error
            ? (0, Z.jsxs)(`p`, {
                role: `alert`,
                children: [
                  e.error,
                  ` `,
                  (0, Z.jsx)(`button`, { onClick: () => void e.refresh(), children: `Try again` }),
                ],
              })
            : e.items.length
              ? (0, Z.jsx)(`div`, {
                  className: `team-notice-list`,
                  children: e.items.map((t) =>
                    (0, Z.jsxs)(
                      `article`,
                      {
                        className: `team-notice-row${r.includes(t.id) ? ` is-removing` : ``}`,
                        children: [
                          (0, Z.jsxs)(`button`, {
                            className: `team-notice-open`,
                            onClick: () => {
                              (n(t), t.read_at || e.markRead(t.id));
                            },
                            children: [
                              (0, Z.jsx)(`img`, {
                                src: `/assets/portal-account/dashboard-logo.png`,
                                alt: `HRwala`,
                              }),
                              (0, Z.jsxs)(`span`, {
                                children: [
                                  (0, Z.jsxs)(`strong`, {
                                    children: [
                                      t.title || `Profile update`,
                                      !t.read_at &&
                                        (0, Z.jsx)(`i`, {
                                          className: `dashboard-nav-dot`,
                                          "aria-label": `Unread notification`,
                                        }),
                                    ],
                                  }),
                                  (0, Z.jsx)(`small`, {
                                    children: new Date(t.created_at).toLocaleDateString(`en-GB`, {
                                      day: `numeric`,
                                      month: `short`,
                                      year: `numeric`,
                                    }),
                                  }),
                                  (0, Z.jsx)(`p`, { children: t.message }),
                                ],
                              }),
                            ],
                          }),
                          (0, Z.jsx)(`button`, {
                            className: `team-notice-delete`,
                            disabled: r.includes(t.id),
                            "aria-label": `Delete ${t.title || `notification`}`,
                            onClick: async () => {
                              (o(``), i((e) => [...e, t.id]));
                              try {
                                (await new Promise((e) => setTimeout(e, 220)),
                                  await e.remove(t.id));
                              } catch (e) {
                                (o(e instanceof Error ? e.message : `Delete failed.`),
                                  i((e) => e.filter((e) => e !== t.id)));
                              }
                            },
                            children: (0, Z.jsx)(`svg`, {
                              viewBox: `0 0 24 24`,
                              fill: `none`,
                              stroke: `currentColor`,
                              strokeWidth: `1.7`,
                              children: (0, Z.jsx)(`path`, {
                                d: `M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7`,
                              }),
                            }),
                          }),
                        ],
                      },
                      t.id,
                    ),
                  ),
                })
              : (0, Z.jsx)(`div`, {
                  className: `team-notice-empty`,
                  children: `You have no notifications.`,
                }),
        a && (0, Z.jsx)(`p`, { role: `alert`, children: a }),
        (0, Z.jsxs)(`dialog`, {
          ref: s,
          className: `team-notice-dialog`,
          onClose: () => n(null),
          children: [
            (0, Z.jsx)(`header`, {
              children: (0, Z.jsx)(`button`, {
                "aria-label": `Close notification`,
                onClick: () => s.current?.close(),
                children: `×`,
              }),
            }),
            (0, Z.jsx)(`h2`, { children: t?.title || `Profile update` }),
            (0, Z.jsx)(`div`, {
              children: t?.message
                .split(/\n\s*\n/)
                .map((e, t) =>
                  /^#{1,3}\s/.test(e)
                    ? (0, Z.jsx)(`h3`, { children: e.replace(/^#{1,3}\s+/, ``) }, t)
                    : (0, Z.jsx)(`p`, { children: e }, t),
                ),
            }),
            (0, Z.jsx)(`button`, {
              className: `team-notice-close`,
              onClick: () => s.current?.close(),
              children: `Close`,
            }),
          ],
        }),
      ],
    })
  );
}
function bn({ role: e }) {
  let [t, n] = (0, $.useState)(!1),
    [r, i] = (0, $.useState)(``);
  return (0, Z.jsxs)(`section`, {
    className: `account-switch`,
    "aria-busy": t,
    children: [
      (0, Z.jsxs)(`div`, {
        children: [
          (0, Z.jsx)(`h3`, { children: `Switch account` }),
          (0, Z.jsx)(`p`, {
            children: `Link a separate email once, then switch between your accounts.`,
          }),
        ],
      }),
      (0, Z.jsx)(`div`, {
        className: `account-role-toggle`,
        role: `group`,
        "aria-label": `Account role`,
        children: [`candidate`, `employer`].map((r) =>
          (0, Z.jsx)(
            `button`,
            {
              type: `button`,
              disabled: t || r === e,
              "aria-pressed": r === e,
              onClick: async () => {
                (n(!0), i(``));
                try {
                  await w(e);
                } catch (e) {
                  i(e instanceof Error ? e.message : `Could not switch accounts.`);
                } finally {
                  n(!1);
                }
              },
              children: r === `candidate` ? `Candidate` : `Employer`,
            },
            r,
          ),
        ),
      }),
      r && (0, Z.jsx)(`p`, { className: `account-switch-error`, role: `alert`, children: r }),
      t &&
        (0, nn.createPortal)(
          (0, Z.jsx)(`div`, {
            className: `account-switch-overlay`,
            role: `status`,
            children: (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`span`, { className: `account-switch-spinner` }),
                (0, Z.jsx)(`strong`, { children: `Switching account...` }),
              ],
            }),
          }),
          document.body,
        ),
    ],
  });
}
function xn({ conversationNotifications: e, notificationSound: t, enterToSend: n, onChange: r }) {
  return (0, Z.jsxs)(`section`, {
    className: `messaging-preferences`,
    "aria-label": `Sound and messaging settings`,
    children: [
      (0, Z.jsx)(`h3`, { children: `In-app Sound & Messaging` }),
      [
        {
          key: `conversationNotifications`,
          title: `Conversation notifications`,
          description: `Show a notification when you receive a new message.`,
          checked: e,
        },
        {
          key: `notificationSound`,
          title: `Notification sound`,
          description: `Play a sound when a new notification arrives.`,
          checked: t,
        },
        {
          key: `enterToSend`,
          title: `Press Enter to send message`,
          description: `Use Shift + Enter to start a new line.`,
          checked: n,
        },
      ].map((e) =>
        (0, Z.jsxs)(
          `label`,
          {
            className: `messaging-preference-row`,
            children: [
              (0, Z.jsxs)(`span`, {
                className: `messaging-preference-copy`,
                children: [
                  (0, Z.jsx)(`strong`, { children: e.title }),
                  (0, Z.jsx)(`small`, { children: e.description }),
                ],
              }),
              (0, Z.jsxs)(`span`, {
                className: `messaging-preference-switch`,
                children: [
                  (0, Z.jsx)(`input`, {
                    type: `checkbox`,
                    role: `switch`,
                    "aria-label": e.title,
                    checked: e.checked,
                    onChange: (t) => r({ [e.key]: t.target.checked }),
                  }),
                  (0, Z.jsx)(`span`, { "aria-hidden": `true` }),
                ],
              }),
            ],
          },
          e.key,
        ),
      ),
    ],
  });
}
function Sn(e) {
  return e === `replied`
    ? { label: `HRwala Replied`, className: `is-replied` }
    : e === `closed`
      ? { label: `Resolved`, className: `is-closed` }
      : { label: `Waiting for HRwala`, className: `is-open` };
}
function Cn(e) {
  let t = new Date(e);
  return Number.isNaN(t.getTime())
    ? ``
    : new Intl.DateTimeFormat(`en-US`, {
        month: `short`,
        day: `numeric`,
        hour: `numeric`,
        minute: `2-digit`,
      }).format(t);
}
function wn({
  role: e,
  userName: t,
  userEmail: n,
  active: r,
  initialTicketId: i = ``,
  onUnreadChange: a,
}) {
  let [o, s] = (0, $.useState)([]),
    [l, u] = (0, $.useState)(i),
    [d, f] = (0, $.useState)([]),
    [p, m] = (0, $.useState)(!0),
    [h, g] = (0, $.useState)(!1),
    [_, v] = (0, $.useState)(!1),
    [y, b] = (0, $.useState)(``),
    [x, S] = (0, $.useState)(``),
    [C, w] = (0, $.useState)(``),
    [T, E] = (0, $.useState)(``),
    [D, O] = (0, $.useState)(!1),
    [k, A] = (0, $.useState)(!1),
    [j, M] = (0, $.useState)(null),
    N = (0, $.useRef)(null),
    P = (0, $.useCallback)(async () => {
      try {
        let e = await le();
        (s(e),
          a?.(me(e)),
          u((t) =>
            i && e.some((e) => e.id === i)
              ? i
              : t && e.some((e) => e.id === t)
                ? t
                : e[0]?.id || ``,
          ));
      } catch (e) {
        M({
          type: `error`,
          text: e instanceof Error ? e.message : `Unable to load support queries.`,
        });
      } finally {
        m(!1);
      }
    }, [i, a]);
  ((0, $.useEffect)(
    () => (
      P(),
      oe(() => {
        P();
      })
    ),
    [P],
  ),
    (0, $.useEffect)(() => {
      i && (u(i), v(!1));
    }, [i]));
  let F = (0, $.useMemo)(() => o.find((e) => e.id === l) || null, [o, l]);
  ((0, $.useEffect)(() => {
    if (!F) {
      f([]);
      return;
    }
    let e = !1;
    return (
      g(!0),
      ve(F.id)
        .then((t) => {
          if (!e && (f(t), r)) {
            let e = t[t.length - 1]?.createdAt || F.lastMessageAt;
            (he(F.id, e), a?.(me(o)));
          }
        })
        .catch((t) => {
          e ||
            M({ type: `error`, text: t instanceof Error ? t.message : `Unable to load messages.` });
        })
        .finally(() => {
          e || g(!1);
        }),
      () => {
        e = !0;
      }
    );
  }, [F?.id, F?.lastMessageAt, r, o, a]),
    (0, $.useEffect)(() => {
      if (!r || !F || _) return;
      let e = new URL(window.location.href);
      e.searchParams.get(`tab`) === `help` &&
        e.searchParams.get(`ticket`) !== F.id &&
        (e.searchParams.set(`ticket`, F.id),
        history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }, [r, F, _]),
    (0, $.useEffect)(() => {
      r && d.length && N.current?.scrollIntoView({ behavior: `smooth`, block: `nearest` });
    }, [r, d.length]));
  async function I(r) {
    if ((r.preventDefault(), !D)) {
      (M(null), O(!0));
      try {
        let { ticket: r, message: i } = await se({
          role: e,
          userName: t,
          userEmail: n,
          category: y,
          subject: x,
          body: C,
        });
        (S(``),
          w(``),
          v(!1),
          s((e) => [r, ...e.filter((e) => e.id !== r.id)]),
          u(r.id),
          f([i]),
          M({
            type: `success`,
            text: `Your query has been sent to HRwala Support. When HRwala replies, it will appear here and you will also receive an email notification.`,
          }));
      } catch (e) {
        M({ type: `error`, text: e instanceof Error ? e.message : `Could not submit your query.` });
      } finally {
        O(!1);
      }
    }
  }
  async function L(e) {
    if ((e?.preventDefault(), F && !k && T.trim())) {
      (M(null), A(!0));
      try {
        let { message: e } = await de({
          ticketId: F.id,
          senderType: `user`,
          senderName: t || n,
          body: T,
        });
        (E(``), f((t) => [...t, e]), await P());
      } catch (e) {
        M({ type: `error`, text: e instanceof Error ? e.message : `Unable to send reply.` });
      } finally {
        A(!1);
      }
    }
  }
  let R = fe(),
    z = _ || (!p && o.length === 0);
  return (0, Z.jsxs)(`div`, {
    className: `support-wrap dashboard-support`,
    children: [
      (0, Z.jsxs)(`section`, {
        className: `support-card`,
        "aria-label": `HRwala Help & Support`,
        children: [
          (0, Z.jsxs)(`div`, {
            className: `support-header`,
            children: [
              (0, Z.jsxs)(`div`, {
                children: [
                  (0, Z.jsx)(`h2`, { children: `Help & Support` }),
                  (0, Z.jsx)(`p`, {
                    children: `Send your query anytime. HRwala will reply in this thread and email you with a direct link back to the conversation.`,
                  }),
                ],
              }),
              (0, Z.jsx)(`button`, {
                type: `button`,
                className: `support-primary-btn`,
                onClick: () => {
                  (M(null), v((e) => !e));
                },
                children: z && o.length > 0 ? `Back to Conversations` : `+ New Query`,
              }),
            ],
          }),
          j &&
            (0, Z.jsx)(`div`, {
              className: `support-banner is-${j.type}`,
              role: `status`,
              children: j.text,
            }),
          z
            ? (0, Z.jsxs)(`form`, {
                className: `support-new-form`,
                onSubmit: I,
                children: [
                  (0, Z.jsxs)(`div`, {
                    className: `support-form-grid`,
                    children: [
                      (0, Z.jsxs)(`label`, {
                        className: `support-field`,
                        children: [
                          (0, Z.jsx)(`span`, { children: `Topic / Category` }),
                          (0, Z.jsx)(c, {
                            name: `supportCategory`,
                            label: `Topic / Category`,
                            value: y,
                            options: pe,
                            placeholder: `Select or type category`,
                            allowCustom: !0,
                            customLabel: `category`,
                            onChange: b,
                          }),
                        ],
                      }),
                      (0, Z.jsxs)(`label`, {
                        className: `support-field`,
                        children: [
                          (0, Z.jsx)(`span`, { children: `Subject` }),
                          (0, Z.jsx)(`input`, {
                            type: `text`,
                            value: x,
                            onChange: (e) => S(e.target.value),
                            placeholder: `Brief title of your question`,
                            maxLength: 240,
                            required: !0,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, Z.jsxs)(`label`, {
                    className: `support-field`,
                    children: [
                      (0, Z.jsx)(`span`, { children: `Your Query` }),
                      (0, Z.jsx)(`textarea`, {
                        value: C,
                        onChange: (e) => w(e.target.value),
                        placeholder: `Write your question or issue in detail so HRwala Support can assist you...`,
                        maxLength: 5e3,
                        required: !0,
                      }),
                    ],
                  }),
                  (0, Z.jsxs)(`div`, {
                    className: `support-form-actions`,
                    children: [
                      o.length > 0 &&
                        (0, Z.jsx)(`button`, {
                          type: `button`,
                          className: `support-outline-btn`,
                          onClick: () => v(!1),
                          children: `Cancel`,
                        }),
                      (0, Z.jsx)(`button`, {
                        type: `submit`,
                        className: `support-primary-btn`,
                        disabled: D,
                        children: D ? `Sending Query...` : `Send Query`,
                      }),
                    ],
                  }),
                ],
              })
            : p
              ? (0, Z.jsx)(`div`, {
                  className: `support-empty`,
                  children: (0, Z.jsx)(`p`, { children: `Loading your support conversations...` }),
                })
              : (0, Z.jsxs)(`div`, {
                  className: `support-inbox`,
                  children: [
                    (0, Z.jsx)(`div`, {
                      className: `support-list-pane`,
                      role: `listbox`,
                      "aria-label": `Your help queries`,
                      children: o.map((e) => {
                        let t = Sn(e.status),
                          n = ge(e, R),
                          r = e.id === F?.id;
                        return (0, Z.jsxs)(
                          `button`,
                          {
                            type: `button`,
                            role: `option`,
                            "aria-selected": r,
                            className: `support-ticket-item${r ? ` is-active` : ``}`,
                            onClick: () => {
                              (M(null), u(e.id));
                            },
                            children: [
                              (0, Z.jsxs)(`div`, {
                                className: `support-ticket-top`,
                                children: [
                                  (0, Z.jsx)(`span`, {
                                    className: `support-status-badge ${t.className}`,
                                    children: t.label,
                                  }),
                                  n &&
                                    (0, Z.jsx)(`span`, {
                                      className: `support-unread-dot`,
                                      title: `New reply from HRwala Support`,
                                    }),
                                ],
                              }),
                              (0, Z.jsx)(`div`, {
                                className: `support-ticket-subject`,
                                children: e.subject,
                              }),
                              (0, Z.jsxs)(`div`, {
                                className: `support-ticket-meta`,
                                children: [
                                  (0, Z.jsx)(`span`, { children: e.category }),
                                  (0, Z.jsx)(`span`, { children: Cn(e.lastMessageAt) }),
                                ],
                              }),
                            ],
                          },
                          e.id,
                        );
                      }),
                    }),
                    (0, Z.jsx)(`div`, {
                      className: `support-thread-pane`,
                      children: F
                        ? (0, Z.jsxs)(Z.Fragment, {
                            children: [
                              (0, Z.jsx)(`div`, {
                                className: `support-thread-head`,
                                children: (0, Z.jsxs)(`div`, {
                                  children: [
                                    (0, Z.jsx)(`h3`, { children: F.subject }),
                                    (0, Z.jsxs)(`div`, {
                                      className: `support-thread-sub`,
                                      children: [
                                        (0, Z.jsx)(`span`, {
                                          className: `support-status-badge ${Sn(F.status).className}`,
                                          children: Sn(F.status).label,
                                        }),
                                        (0, Z.jsx)(`span`, { children: F.category }),
                                        (0, Z.jsxs)(`span`, {
                                          children: [`· Started `, Cn(F.createdAt)],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              }),
                              (0, Z.jsxs)(`div`, {
                                className: `support-thread-messages`,
                                children: [
                                  h
                                    ? (0, Z.jsx)(`p`, {
                                        className: `support-contact-sub`,
                                        children: `Loading messages...`,
                                      })
                                    : d.map((e) =>
                                        (0, Z.jsxs)(
                                          `div`,
                                          {
                                            className: `support-bubble ${e.senderType === `admin` ? `is-admin` : `is-user`}`,
                                            children: [
                                              (0, Z.jsxs)(`div`, {
                                                className: `support-bubble-meta`,
                                                children: [
                                                  (0, Z.jsx)(`span`, {
                                                    className: `support-bubble-author`,
                                                    children:
                                                      e.senderType === `admin`
                                                        ? `HRwala Support`
                                                        : `You`,
                                                  }),
                                                  (0, Z.jsx)(`span`, {
                                                    className: `support-bubble-time`,
                                                    children: Cn(e.createdAt),
                                                  }),
                                                ],
                                              }),
                                              (0, Z.jsx)(`div`, { children: e.body }),
                                            ],
                                          },
                                          e.id,
                                        ),
                                      ),
                                  (0, Z.jsx)(`div`, { ref: N }),
                                ],
                              }),
                              (0, Z.jsxs)(`form`, {
                                className: `support-composer`,
                                onSubmit: L,
                                children: [
                                  (0, Z.jsx)(`textarea`, {
                                    value: T,
                                    onChange: (e) => E(e.target.value),
                                    onKeyDown: (e) => {
                                      e.key === `Enter` &&
                                        (e.ctrlKey || e.metaKey) &&
                                        (e.preventDefault(), L());
                                    },
                                    placeholder: `Write a follow-up reply to HRwala Support...`,
                                    maxLength: 5e3,
                                    rows: 2,
                                  }),
                                  (0, Z.jsx)(`button`, {
                                    type: `submit`,
                                    className: `support-primary-btn`,
                                    disabled: k || !T.trim(),
                                    children: k ? `Sending...` : `Send Reply`,
                                  }),
                                ],
                              }),
                            ],
                          })
                        : (0, Z.jsxs)(`div`, {
                            className: `support-empty`,
                            children: [
                              (0, Z.jsx)(`h3`, { children: `Select a conversation` }),
                              (0, Z.jsx)(`p`, {
                                children: `Choose any query on the left to read HRwala's reply or write a follow-up.`,
                              }),
                            ],
                          }),
                    }),
                  ],
                }),
        ],
      }),
      (0, Z.jsxs)(`section`, {
        className: `support-card support-contact-card`,
        "aria-label": `Contact HRwala Directly`,
        children: [
          (0, Z.jsx)(`h3`, { children: `Contact HRwala Directly` }),
          (0, Z.jsx)(`p`, {
            className: `support-contact-sub`,
            children: `Prefer direct contact? Click below to call, start a WhatsApp chat, or send us an email.`,
          }),
          (0, Z.jsxs)(`div`, {
            className: `support-contact-grid`,
            children: [
              (0, Z.jsxs)(`a`, {
                href: V.phoneHref,
                className: `support-contact-item is-phone`,
                children: [
                  (0, Z.jsx)(`span`, {
                    className: `support-contact-icon`,
                    "aria-hidden": `true`,
                    children: (0, Z.jsx)(`img`, {
                      src: `/assets/contact-icons/phone.svg`,
                      alt: ``,
                      width: `22`,
                      height: `22`,
                    }),
                  }),
                  (0, Z.jsxs)(`div`, {
                    children: [
                      (0, Z.jsx)(`strong`, { children: `Phone Call` }),
                      (0, Z.jsx)(`span`, { children: V.phoneDisplay }),
                    ],
                  }),
                ],
              }),
              (0, Z.jsxs)(`a`, {
                href: V.whatsappHref,
                target: `_blank`,
                rel: `noopener noreferrer`,
                className: `support-contact-item is-whatsapp`,
                children: [
                  (0, Z.jsx)(`span`, {
                    className: `support-contact-icon`,
                    "aria-hidden": `true`,
                    children: (0, Z.jsx)(`img`, {
                      src: `/assets/contact-icons/whatsapp.svg`,
                      alt: ``,
                      width: `22`,
                      height: `22`,
                    }),
                  }),
                  (0, Z.jsxs)(`div`, {
                    children: [
                      (0, Z.jsx)(`strong`, { children: `WhatsApp Chat` }),
                      (0, Z.jsx)(`span`, { children: V.whatsappDisplay }),
                    ],
                  }),
                ],
              }),
              (0, Z.jsxs)(`a`, {
                href: V.emailHref,
                className: `support-contact-item is-email`,
                children: [
                  (0, Z.jsx)(`span`, {
                    className: `support-contact-icon`,
                    "aria-hidden": `true`,
                    children: (0, Z.jsx)(`img`, {
                      src: `/assets/contact-icons/envelope.svg`,
                      alt: ``,
                      width: `22`,
                      height: `22`,
                    }),
                  }),
                  (0, Z.jsxs)(`div`, {
                    children: [
                      (0, Z.jsx)(`strong`, { children: `Email Support` }),
                      (0, Z.jsx)(`span`, { children: V.email }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Tn(e) {
  let t = new Date(e);
  return Number.isNaN(t.getTime())
    ? ``
    : new Intl.DateTimeFormat(`en-US`, {
        month: `short`,
        day: `numeric`,
        year: `numeric`,
        hour: `numeric`,
        minute: `2-digit`,
      }).format(t);
}
function En({ role: e, userName: t, userEmail: n, active: r }) {
  let [i, a] = (0, $.useState)(``),
    [o, s] = (0, $.useState)(``),
    [l, u] = (0, $.useState)(!1),
    [d, f] = (0, $.useState)([]),
    [p, m] = (0, $.useState)(!0),
    [h, g] = (0, $.useState)(null),
    _ = (0, $.useCallback)(async () => {
      try {
        let e = await ce();
        f(e);
      } catch {
      } finally {
        m(!1);
      }
    }, []);
  (0, $.useEffect)(() => {
    r && _();
  }, [r, _]);
  async function v(r) {
    if ((r.preventDefault(), !l)) {
      (g(null), u(!0));
      try {
        let r = await ue({ role: e, userName: t, userEmail: n, serviceTopic: i, message: o });
        (s(``),
          f((e) => [r, ...e]),
          g({
            type: `success`,
            text: `Thank you! Your feedback and suggestions have been sent to HRwala.`,
          }));
      } catch (e) {
        g({
          type: `error`,
          text: e instanceof Error ? e.message : `Could not send feedback right now.`,
        });
      } finally {
        u(!1);
      }
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `support-wrap dashboard-support dashboard-feedback`,
    children: [
      (0, Z.jsxs)(`section`, {
        className: `support-card`,
        "aria-label": `Feedback and Suggestions`,
        children: [
          (0, Z.jsx)(`div`, {
            className: `support-header`,
            children: (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`h2`, { children: `Feedback` }),
                (0, Z.jsx)(`p`, {
                  children: `Share your experience or suggest improvements for HRwala.net and our services. Need a reply? Use the Help tab anytime.`,
                }),
              ],
            }),
          }),
          h &&
            (0, Z.jsx)(`div`, {
              className: `support-banner is-${h.type}`,
              role: `status`,
              children: h.text,
            }),
          (0, Z.jsxs)(`form`, {
            className: `support-new-form`,
            onSubmit: v,
            children: [
              (0, Z.jsxs)(`label`, {
                className: `support-field`,
                children: [
                  (0, Z.jsx)(`span`, { children: `Regarding HRwala / Service` }),
                  (0, Z.jsx)(c, {
                    name: `feedbackTopic`,
                    label: `Regarding HRwala / Service`,
                    value: i,
                    options: _e,
                    placeholder: `Search HRwala service`,
                    allowCustom: !0,
                    customLabel: `service or topic`,
                    onChange: a,
                  }),
                ],
              }),
              (0, Z.jsxs)(`label`, {
                className: `support-field`,
                children: [
                  (0, Z.jsx)(`span`, { children: `Your Feedback or Suggestion` }),
                  (0, Z.jsx)(`textarea`, {
                    value: o,
                    onChange: (e) => s(e.target.value),
                    placeholder: `Write your feedback or suggestion for the HRwala team...`,
                    maxLength: 5e3,
                    required: !0,
                  }),
                ],
              }),
              (0, Z.jsx)(`div`, {
                className: `support-form-actions`,
                children: (0, Z.jsx)(`button`, {
                  type: `submit`,
                  className: `support-primary-btn`,
                  disabled: l || !o.trim(),
                  children: l ? `Sending Feedback...` : `Send Feedback`,
                }),
              }),
            ],
          }),
        ],
      }),
      !p &&
        d.length > 0 &&
        (0, Z.jsxs)(`section`, {
          className: `support-card`,
          "aria-label": `Your Submitted Feedback`,
          children: [
            (0, Z.jsx)(`div`, {
              className: `support-header`,
              children: (0, Z.jsxs)(`div`, {
                children: [
                  (0, Z.jsx)(`h2`, { children: `Your Sent Feedback` }),
                  (0, Z.jsx)(`p`, {
                    children: `Read-only archive of feedback and suggestions you have shared with HRwala.`,
                  }),
                ],
              }),
            }),
            (0, Z.jsx)(`div`, {
              className: `feedback-history`,
              children: d.map((e) =>
                (0, Z.jsxs)(
                  `article`,
                  {
                    className: `feedback-entry`,
                    children: [
                      (0, Z.jsxs)(`div`, {
                        className: `feedback-entry-top`,
                        children: [
                          (0, Z.jsx)(`span`, {
                            className: `feedback-topic-pill`,
                            children: e.serviceTopic,
                          }),
                          (0, Z.jsx)(`span`, {
                            className: `feedback-entry-date`,
                            children: Tn(e.createdAt),
                          }),
                        ],
                      }),
                      (0, Z.jsx)(`p`, { children: e.message }),
                    ],
                  },
                  e.id,
                ),
              ),
            }),
          ],
        }),
    ],
  });
}
function Dn({ toast: e, onOpen: t, onDismiss: n }) {
  let r = (0, $.useRef)(n);
  if (
    ((r.current = n),
    (0, $.useEffect)(() => {
      if (!e?.id) return;
      let t = window.setTimeout(() => r.current(), 6e3);
      return () => window.clearTimeout(t);
    }, [e?.id]),
    !e)
  )
    return null;
  let i =
    e.senderName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((e) => e[0])
      .join(``)
      .toUpperCase() || `HR`;
  return (0, Z.jsxs)(`div`, {
    className: `portal-message-toast`,
    role: `status`,
    "aria-live": `polite`,
    children: [
      (0, Z.jsxs)(`button`, {
        type: `button`,
        className: `portal-message-toast-body`,
        onClick: t,
        children: [
          e.photoUrl
            ? (0, Z.jsx)(`img`, {
                className: `portal-message-toast-avatar`,
                src: e.photoUrl,
                alt: `${e.senderName} profile`,
              })
            : (0, Z.jsx)(`span`, {
                className: `portal-message-toast-initials`,
                "aria-hidden": `true`,
                children: i,
              }),
          (0, Z.jsxs)(`span`, {
            className: `portal-message-toast-text`,
            children: [
              (0, Z.jsx)(`strong`, { children: e.senderName }),
              ` `,
              e.action || `messaged you`,
            ],
          }),
        ],
      }),
      (0, Z.jsx)(`button`, {
        type: `button`,
        className: `portal-message-toast-close`,
        "aria-label": `Dismiss notification`,
        onClick: n,
        children: `×`,
      }),
    ],
  });
}
var On =
  typeof Intl < `u` && `DisplayNames` in Intl
    ? new Intl.DisplayNames([`en`], { type: `region` })
    : null;
function kn(e) {
  return On?.of(e) || e;
}
function An(e, t = `PK`) {
  let n = e.trim();
  if (!n) return ``;
  if (!n.startsWith(`+`) && !n.startsWith(`00`)) {
    let e = C(n, t);
    if (e?.isValid()) return e.formatInternational();
  }
  let r = n.startsWith(`+`)
      ? n
      : n.startsWith(`00`)
        ? `+` + n.replace(/\D/g, ``).slice(2)
        : `+` + A(t) + n.replace(/\D/g, ``).replace(/^0+/, ``),
    i = C(r);
  return i?.isValid() ? i.formatInternational() : r;
}
function jn(e, t) {
  let n = An(e, t),
    r = `+` + A(t);
  return n.startsWith(r) ? n.slice(r.length).trim() : n;
}
function Mn(e) {
  return !!(e && C(e)?.isValid());
}
function Nn({
  name: e,
  value: t,
  country: n,
  onChange: r,
  placeholder: i,
  required: a,
  disabled: o,
}) {
  let s = $t();
  function l(e) {
    let i = C(t, n)?.nationalNumber || jn(t, n).replace(/\D/g, ``),
      a = A(e);
    r(i ? new X(e).input(`+${a}${i}`) : ``, e);
  }
  function u(e) {
    let t = e.replace(/\D/g, ``);
    if (!t) {
      r(``, n);
      return;
    }
    if (e.trim().startsWith(`+`) || e.trim().startsWith(`00`)) {
      let t = C(e.trim());
      if (t?.isValid()) {
        r(t.formatInternational(), t.country || n);
        return;
      }
    }
    let i = C(e.trim(), n);
    if (i?.isValid()) {
      r(i.formatInternational(), i.country || n);
      return;
    }
    let a = A(n),
      o = t.startsWith(a) && t.length > 10 ? C(`+` + t) : void 0;
    if (o?.isValid()) {
      r(o.formatInternational(), o.country || n);
      return;
    }
    let s = a + t.replace(/^0+/, ``),
      c = new X(n).input(`+${s}`),
      l = C(c, n);
    r(l?.isValid() ? l.formatInternational() : c, n);
  }
  return (0, Z.jsxs)(`div`, {
    className: `international-phone-field`,
    children: [
      (0, Z.jsxs)(`div`, {
        className: `international-phone-country`,
        children: [
          (0, Z.jsx)(`img`, {
            className: `international-phone-flag`,
            src: `/assets/country-flags/${n}.svg`,
            alt: ``,
            width: `24`,
            height: `16`,
          }),
          (0, Z.jsx)(c, {
            name: `${e}-country`,
            label: `Country code for ${e}`,
            value: n,
            options: s.map((e) => ({ value: e, label: `${kn(e)} +${A(e)}` })),
            selectionLabel: (e) => `+${A(e)}`,
            renderOption: (e) => {
              let t = typeof e == `string` ? e : e.value;
              return (0, Z.jsxs)(`span`, {
                className: `international-phone-option`,
                children: [
                  (0, Z.jsx)(`img`, {
                    src: `/assets/country-flags/${t}.svg`,
                    alt: ``,
                    width: `22`,
                    height: `15`,
                    loading: `lazy`,
                  }),
                  (0, Z.jsx)(`span`, { children: kn(t) }),
                  (0, Z.jsxs)(`small`, { children: [`+`, A(t)] }),
                ],
              });
            },
            placeholder: `Country or code`,
            allowCustom: !1,
            portalMenu: !0,
            menuMinWidth: 280,
            disabled: o,
            onChange: (e) => {
              s.includes(e) && l(e);
            },
          }),
        ],
      }),
      (0, Z.jsx)(`input`, {
        className: `international-phone-number`,
        type: `tel`,
        name: e,
        inputMode: `tel`,
        autoComplete: `tel-national`,
        value: jn(t, n),
        placeholder: i ? jn(i, n) : `300 1234567`,
        required: a,
        disabled: o,
        onChange: (e) => u(e.target.value),
      }),
    ],
  });
}
function Pn({ src: e, name: t, onClose: n, onSave: r, portrait: i = !0 }) {
  let a = (0, $.useRef)(null),
    o = (0, $.useRef)(null),
    s = (0, $.useRef)(null),
    c = (0, $.useRef)(!1),
    l = (0, $.useRef)(0),
    [u, d] = (0, $.useState)({ width: 0, height: 0 }),
    [f, p] = (0, $.useState)({ x: 0, y: 0, side: 1 }),
    [m, h] = (0, $.useState)(320),
    [g, _] = (0, $.useState)(!1),
    [v, b] = (0, $.useState)(!1),
    [x, S] = (0, $.useState)(``),
    C = u.width ? Math.min(u.width, u.height) / f.side : 1,
    w = m / f.side;
  (0, $.useEffect)(() => {
    let e = a.current;
    if (!e) return;
    let t = () => h(e.clientWidth);
    t();
    let n = new ResizeObserver(t);
    return (
      n.observe(e),
      () => {
        (n.disconnect(), l.current++);
      }
    );
  }, []);
  async function E(e = !1) {
    let t = o.current;
    if (!t?.naturalWidth) return;
    let n = ++l.current,
      r = t.naturalWidth,
      a = t.naturalHeight;
    (d({ width: r, height: a }), e && (c.current = !1), b(i), p(y(r, a, void 0, i)));
    let s = i ? await T(t) : void 0;
    n === l.current && (c.current || p(y(r, a, s, i)), b(!1));
  }
  function D(e) {
    u.width &&
      !g &&
      e.button === 0 &&
      (e.preventDefault(),
      (c.current = !0),
      e.currentTarget.setPointerCapture(e.pointerId),
      (s.current = {
        x: e.clientX,
        y: e.clientY,
        crop: f,
        ratio: f.side / e.currentTarget.getBoundingClientRect().width,
      }));
  }
  function O(e) {
    let t = s.current;
    t &&
      p({
        ...t.crop,
        x: P(t.crop.x - (e.clientX - t.x) * t.ratio, 0, u.width - t.crop.side),
        y: P(t.crop.y - (e.clientY - t.y) * t.ratio, 0, u.height - t.crop.side),
      });
  }
  function k(e, t) {
    ((c.current = !0),
      p((n) => ({
        ...n,
        [e]: (t / 100) * Math.max(0, (e === `x` ? u.width : u.height) - n.side),
      })));
  }
  async function A() {
    if (o.current && u.width && !g) {
      (_(!0), S(``));
      try {
        let e = document.createElement(`canvas`);
        e.width = e.height = Math.min(1200, Math.round(f.side));
        let i = e.getContext(`2d`);
        if (!i) throw Error(`Image editing is unavailable in this browser.`);
        i.drawImage(o.current, f.x, f.y, f.side, f.side, 0, 0, e.width, e.height);
        let a = await new Promise((t, n) =>
          e.toBlob(
            (e) => (e ? t(e) : n(Error(`The crop could not be saved.`))),
            `image/jpeg`,
            0.92,
          ),
        );
        (await r(
          new File([a], `${t.replace(/\.[^.]+$/, ``) || `profile-image`}.jpg`, {
            type: `image/jpeg`,
          }),
        ),
          n());
      } catch (e) {
        S(e instanceof Error ? e.message : `The crop could not be saved. Please try again.`);
      } finally {
        _(!1);
      }
    }
  }
  return (0, Z.jsx)(`div`, {
    className: `square-image-editor-backdrop`,
    role: `presentation`,
    onMouseDown: (e) => {
      e.target === e.currentTarget && !g && n();
    },
    children: (0, Z.jsxs)(`section`, {
      className: `square-image-editor`,
      role: `dialog`,
      "aria-modal": `true`,
      "aria-labelledby": `square-image-editor-title`,
      onKeyDown: (e) => {
        e.key === `Escape` && !g && (e.stopPropagation(), n());
      },
      children: [
        (0, Z.jsxs)(`header`, {
          children: [
            (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`h2`, { id: `square-image-editor-title`, children: `Adjust image` }),
                (0, Z.jsx)(`p`, {
                  children: `Drag the photo or use the position controls to adjust your square crop.`,
                }),
              ],
            }),
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-close`,
              "aria-label": `Close image editor`,
              disabled: g,
              onClick: n,
              children: `×`,
            }),
          ],
        }),
        (0, Z.jsxs)(`div`, {
          ref: a,
          className: `square-image-editor-crop`,
          onPointerDown: D,
          onPointerMove: O,
          onPointerUp: () => {
            s.current = null;
          },
          onPointerCancel: () => {
            s.current = null;
          },
          onLostPointerCapture: () => {
            s.current = null;
          },
          children: [
            (0, Z.jsx)(`img`, {
              ref: o,
              src: e,
              alt: `Image crop preview`,
              draggable: !1,
              onLoad: () => void E(),
              style: { width: u.width * w, height: u.height * w, left: -f.x * w, top: -f.y * w },
            }),
            (0, Z.jsx)(`span`, { className: `square-image-editor-frame`, "aria-hidden": `true` }),
          ],
        }),
        v &&
          (0, Z.jsx)(`p`, {
            className: `square-image-editor-status`,
            role: `status`,
            children: `Adjusting face position…`,
          }),
        (0, Z.jsxs)(`label`, {
          className: `square-image-editor-zoom`,
          children: [
            `Zoom`,
            (0, Z.jsx)(`input`, {
              "aria-label": `Zoom crop`,
              type: `range`,
              min: `1`,
              max: `3`,
              step: `0.01`,
              disabled: !u.width || g,
              value: C,
              onChange: (e) => {
                ((c.current = !0), p((t) => N(t, u.width, u.height, Number(e.target.value))));
              },
            }),
          ],
        }),
        (0, Z.jsxs)(`label`, {
          className: `square-image-editor-zoom`,
          children: [
            `Horizontal`,
            (0, Z.jsx)(`input`, {
              "aria-label": `Horizontal crop position`,
              type: `range`,
              min: `0`,
              max: `100`,
              step: `0.1`,
              disabled: u.width <= f.side + 0.01 || g,
              value: u.width > f.side ? (100 * f.x) / (u.width - f.side) : 50,
              onChange: (e) => k(`x`, Number(e.target.value)),
            }),
          ],
        }),
        (0, Z.jsxs)(`label`, {
          className: `square-image-editor-zoom`,
          children: [
            `Vertical`,
            (0, Z.jsx)(`input`, {
              "aria-label": `Vertical crop position`,
              type: `range`,
              min: `0`,
              max: `100`,
              step: `0.1`,
              disabled: u.height <= f.side + 0.01 || g,
              value: u.height > f.side ? (100 * f.y) / (u.height - f.side) : 50,
              onChange: (e) => k(`y`, Number(e.target.value)),
            }),
          ],
        }),
        (0, Z.jsx)(`button`, {
          type: `button`,
          className: `square-image-editor-reset`,
          disabled: g || v || !u.width,
          onClick: () => void E(!0),
          children: i ? `Auto-fit face` : `Reset crop`,
        }),
        x &&
          (0, Z.jsx)(`p`, { className: `square-image-editor-error`, role: `alert`, children: x }),
        (0, Z.jsxs)(`footer`, {
          children: [
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-cancel`,
              disabled: g,
              onClick: n,
              children: `Cancel`,
            }),
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-save`,
              disabled: !u.width || g || v,
              onClick: () => void A(),
              children: g ? `Saving…` : `Save crop`,
            }),
          ],
        }),
      ],
    }),
  });
}
export {
  en as _,
  En as a,
  bn as c,
  _n as d,
  dn as f,
  Q as g,
  rn as h,
  Dn as i,
  yn as l,
  hn as m,
  Nn as n,
  wn as o,
  mn as p,
  Mn as r,
  xn as s,
  Pn as t,
  vn as u,
};
