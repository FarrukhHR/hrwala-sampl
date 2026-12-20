import {
  $t as e,
  At as t,
  Ct as n,
  Dt as r,
  Et as i,
  F as a,
  Ft as o,
  Mt as s,
  Nt as c,
  Ot as l,
  Pt as u,
  Qt as d,
  St as f,
  Tn as p,
  Tt as m,
  Y as h,
  _n as g,
  _t as _,
  a as v,
  bn as y,
  bt as b,
  f as x,
  gt as S,
  ht as C,
  jt as w,
  k as T,
  kt as E,
  rn as D,
  tn as O,
  vn as k,
  vt as A,
  w as j,
  wt as M,
  xn as N,
  xt as P,
  yt as F,
} from "./index-DVvFCWxS.js";
import { i as ee } from "./live-candidates-DoLz-HcC.js";
import { c as te, i as ne, l as I, n as re, s as ie } from "./direct-messages-KejFX6SK.js";
import {
  _ as L,
  a as R,
  d as ae,
  f as oe,
  g as se,
  h as z,
  m as B,
  n as ce,
  o as le,
  p as ue,
  r as V,
  s as de,
  t as fe,
  u as pe,
} from "./dashboard-support-Dy7S2oif.js";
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
function me(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function he(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, _e(r.key), r));
  }
}
function ge(e, t, n) {
  return (
    t && he(e.prototype, t),
    n && he(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function _e(e) {
  var t = ve(e, `string`);
  return H(t) == `symbol` ? t : t + ``;
}
function ve(e, t) {
  if (H(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (H(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var ye = (function () {
  function e(t) {
    var n = t.onCountryChange,
      r = t.onCallingCodeChange;
    (me(this, e), (this.onCountryChange = n), (this.onCallingCodeChange = r));
  }
  return ge(e, [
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
function be(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = xe(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function xe(e, t) {
  if (e) {
    if (typeof e == `string`) return Se(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? Se(e, t)
          : void 0
    );
  }
}
function Se(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
var Ce = RegExp(`x`);
function U(e, t) {
  if (t < 1) return ``;
  for (var n = ``; t > 1;) (t & 1 && (n += e), (t >>= 1), (e += e));
  return n + e;
}
function we(e, t) {
  return (e[t] === `)` && t++, Te(e.slice(0, t)));
}
function Te(e) {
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
function Ee(e, t, n) {
  for (var r = be(n.split(``)), i; !(i = r()).done;) {
    var a = i.value;
    if (e.slice(t + 1).search(Ce) < 0) return;
    ((t = e.search(Ce)), (e = e.replace(Ce, a)));
  }
  return [e, t];
}
function De(e, t, n) {
  var r = n.metadata,
    i = n.shouldTryNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix;
  if (RegExp(`^(?:${t.pattern()})$`).test(e.nationalSignificantNumber))
    return ke(e, t, {
      metadata: r,
      shouldTryNationalPrefixFormattingRule: i,
      getSeparatorAfterNationalPrefix: a,
    });
}
function Oe(e, t) {
  return w(e, void 0, t) === `IS_POSSIBLE`;
}
function ke(e, t, n) {
  var r = n.metadata,
    i = n.shouldTryNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix;
  if ((e.nationalSignificantNumber, e.international, e.nationalPrefix, e.carrierCode, i(t))) {
    var o = Ae(e, t, {
      useNationalPrefixFormattingRule: !0,
      getSeparatorAfterNationalPrefix: a,
      metadata: r,
    });
    if (o) return o;
  }
  return Ae(e, t, {
    useNationalPrefixFormattingRule: !1,
    getSeparatorAfterNationalPrefix: a,
    metadata: r,
  });
}
function Ae(e, t, n) {
  var r = n.metadata,
    i = n.useNationalPrefixFormattingRule,
    a = n.getSeparatorAfterNationalPrefix,
    o = b(e.nationalSignificantNumber, t, {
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
    je(o, e))
  )
    return o;
}
function je(e, t) {
  return _(e) === t.getNationalDigits();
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
function Me(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Ne(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Fe(r.key), r));
  }
}
function Pe(e, t, n) {
  return (
    t && Ne(e.prototype, t),
    n && Ne(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Fe(e) {
  var t = Ie(e, `string`);
  return W(t) == `symbol` ? t : t + ``;
}
function Ie(e, t) {
  if (W(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (W(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var Le = (function () {
  function e() {
    Me(this, e);
  }
  return Pe(e, [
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
        if (n) return { op: `|`, args: n.concat([Ve(r)]) };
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
        var t = e.match(Be);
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
              (a.push(Ve(this.getContext().instructions)),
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
              (this.getContext().branches.push(Ve(this.getContext().instructions)),
                (this.getContext().instructions = []));
              break;
            case `[`:
              (r && this.parsePattern(r), this.startContext({ oneOfSet: !0 }));
              break;
            case `]`:
              if (!this.getContext().oneOfSet)
                throw Error(`"]" operator must be preceded by "[" operator`);
              (this.endContext(), this.getContext().instructions.push({ op: `[]`, args: Re(r) }));
              break;
            default:
              throw Error(`Unknown operator: ${n}`);
          }
          i && this.parsePattern(i);
        } else {
          if (ze.test(e)) throw Error(`Illegal characters found in a pattern: ${e}`);
          this.getContext().instructions = this.getContext().instructions.concat(e.split(``));
        }
      },
    },
  ]);
})();
function Re(e) {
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
var ze = /[\(\)\[\]\?\:\|]/,
  Be = RegExp(`(\\||\\(\\?\\:|\\)|\\[|\\])`);
function Ve(e) {
  return e.length === 1 ? e[0] : e;
}
function He(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = Ue(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function Ue(e, t) {
  if (e) {
    if (typeof e == `string`) return We(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? We(e, t)
          : void 0
    );
  }
}
function We(e, t) {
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
function Ge(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Ke(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Je(r.key), r));
  }
}
function qe(e, t, n) {
  return (
    t && Ke(e.prototype, t),
    n && Ke(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Je(e) {
  var t = Ye(e, `string`);
  return G(t) == `symbol` ? t : t + ``;
}
function Ye(e, t) {
  if (G(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (G(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var Xe = (function () {
  function e(t) {
    (Ge(this, e), (this.matchTree = new Le().parse(t)));
  }
  return qe(e, [
    {
      key: `match`,
      value: function (e) {
        var t = (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}).allowOverflow;
        if (!e) throw Error(`String is required`);
        var n = Ze(e.split(``), this.matchTree, !0);
        if ((n && n.match && delete n.matchedChars, !(n && n.overflow && !t))) return n;
      },
    },
  ]);
})();
function Ze(e, t, n) {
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
        s = Ze(i, o, n && a === t.length - 1);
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
      for (var c, l = He(t.args), u; !(u = l()).done;) {
        var d = Ze(e, u.value, n);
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
      for (var f = He(t.args), p; !(p = f()).done;) {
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
function Qe(e, t) {
  var n = (typeof Symbol < `u` && e[Symbol.iterator]) || e[`@@iterator`];
  if (n) return (n = n.call(e)).next.bind(n);
  if (Array.isArray(e) || (n = $e(e)) || (t && e && typeof e.length == `number`)) {
    n && (e = n);
    var r = 0;
    return function () {
      return r >= e.length ? { done: !0 } : { done: !1, value: e[r++] };
    };
  }
  throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function $e(e, t) {
  if (e) {
    if (typeof e == `string`) return et(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? et(e, t)
          : void 0
    );
  }
}
function et(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function tt(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function nt(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, it(r.key), r));
  }
}
function rt(e, t, n) {
  return (
    t && nt(e.prototype, t),
    n && nt(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function it(e) {
  var t = at(e, `string`);
  return K(t) == `symbol` ? t : t + ``;
}
function at(e, t) {
  if (K(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (K(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var ot = `9`,
  st = U(ot, 15),
  ct = /[- ]/,
  q = !0,
  lt =
    q &&
    function () {
      return /\[([^\[\]])*\]/g;
    },
  ut =
    q &&
    function () {
      return /\d(?=[^,}][^,}])/g;
    },
  dt = RegExp(`[` + t + `]*\\$1[` + t + `]*(\\$\\d[` + t + `]*)*$`),
  ft = 3,
  pt = (function () {
    function e(t) {
      t.state;
      var n = t.metadata;
      (tt(this, e), (this.metadata = n), this.resetFormat());
    }
    return rt(e, [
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
          if (Oe(t.nationalSignificantNumber, this.metadata))
            for (var r = Qe(this.matchingFormats), i; !(i = r()).done;) {
              var a = i.value,
                o = De(t, a, {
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
            o = a.length - ft;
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
          if (t.length < ft)
            try {
              return new Xe(i).match(t, { allowOverflow: !0 }) !== void 0;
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
                  : dt.test(t.getFormatFormat(n, e.international))
                    ? t.createTemplateForFormat(n, e)
                      ? ((t.chosenFormat = n), 0)
                      : ((t.matchingFormats = t.matchingFormats.filter(function (e) {
                          return e !== n;
                        })),
                        1)
                    : 1;
              },
              r,
              i = Qe(this.matchingFormats.slice()),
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
            (e && e.nationalPrefixFormattingRule() && ct.test(e.nationalPrefixFormattingRule()))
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
            return we(this.template, t + 1);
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
          q && (o = o.replace(lt(), `\\d`).replace(ut(), `\\d`));
          var s = st.match(o)[0];
          if (!(n.length > s.length)) {
            var c = RegExp(`^` + o + `$`),
              l = n.replace(/\d/g, ot);
            c.test(l) && (s = l);
            var u = this.getFormatFormat(e, r),
              d;
            if (
              this.shouldTryNationalPrefixFormattingRule(e, { international: r, nationalPrefix: i })
            ) {
              var f = u.replace(F, e.nationalPrefixFormattingRule());
              if (
                _(e.nationalPrefixFormattingRule()) === (i || ``) + _(`$1`) &&
                ((u = f), (d = !0), i)
              )
                for (var p = i.length; p > 0;) ((u = u.replace(/\d/, `x`)), p--);
            }
            var m = s.replace(new RegExp(o), u).replace(new RegExp(ot, `g`), `x`);
            return (
              d ||
                (a
                  ? (m = U(`x`, a.length) + ` ` + m)
                  : i && (m = U(`x`, i.length) + this.getSeparatorAfterNationalPrefix(e) + m)),
              r && (m = P(m)),
              m
            );
          }
        },
      },
      {
        key: `formatNextNationalNumberDigits`,
        value: function (e) {
          var t = Ee(
            this.populatedNationalNumberTemplate,
            this.populatedNationalNumberTemplatePosition,
            e,
          );
          if (!t) this.resetFormat();
          else
            return (
              (this.populatedNationalNumberTemplate = t[0]),
              (this.populatedNationalNumberTemplatePosition = t[1]),
              we(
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
function mt(e, t) {
  return yt(e) || vt(e, t) || gt(e, t) || ht();
}
function ht() {
  throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function gt(e, t) {
  if (e) {
    if (typeof e == `string`) return _t(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? _t(e, t)
          : void 0
    );
  }
}
function _t(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function vt(e, t) {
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
function yt(e) {
  if (Array.isArray(e)) return e;
}
function bt(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function xt(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Ct(r.key), r));
  }
}
function St(e, t, n) {
  return (
    t && xt(e.prototype, t),
    n && xt(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Ct(e) {
  var t = wt(e, `string`);
  return J(t) == `symbol` ? t : t + ``;
}
function wt(e, t) {
  if (J(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (J(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var Tt = `[` + t + E + `]+`,
  Et = RegExp(`^` + Tt + `$`, `i`),
  Dt = `(?:[` + l + `][` + t + E + `]*|[` + t + E + `]+)`,
  Ot = RegExp(`[^` + t + E + `]+.*$`),
  kt = /[^\d\[\]]/,
  At = (function () {
    function e(t) {
      var n = t.defaultCountry,
        r = t.defaultCallingCode,
        i = t.metadata,
        a = t.onNationalSignificantNumberChange;
      (bt(this, e),
        (this.defaultCountry = n),
        (this.defaultCallingCode = r),
        (this.metadata = i),
        (this.onNationalSignificantNumberChange = a));
    }
    return St(e, [
      {
        key: `input`,
        value: function (e, t) {
          var n = mt(Nt(e), 2),
            r = n[0],
            i = n[1],
            a = _(r),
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
          var t = f(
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
            this.couldPossiblyExtractAnotherNationalSignificantNumber = t && kt.test(t);
          } else
            ((this.hasSelectedNumberingPlan = void 0),
              (this.couldPossiblyExtractAnotherNationalSignificantNumber = void 0));
        },
      },
      {
        key: `extractNationalSignificantNumber`,
        value: function (e, t) {
          if (this.hasSelectedNumberingPlan) {
            var n = i(e, this.metadata),
              r = n.nationalPrefix,
              a = n.nationalNumber,
              o = n.carrierCode;
            if (a !== e) return (this.onExtractedNationalNumber(r, o, a, e, t), !0);
          }
        },
      },
      {
        key: `extractAnotherNationalSignificantNumber`,
        value: function (e, t, n) {
          if (!this.hasExtractedNationalSignificantNumber)
            return this.extractNationalSignificantNumber(e, n);
          if (this.couldPossiblyExtractAnotherNationalSignificantNumber) {
            var r = i(e, this.metadata),
              a = r.nationalPrefix,
              o = r.nationalNumber,
              s = r.carrierCode;
            if (o !== t) return (this.onExtractedNationalNumber(a, s, o, e, n), !0);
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
            i = e.digits;
          if ((e.nationalSignificantNumber, !(t || n))) {
            var a = r(i, this.defaultCountry, this.defaultCallingCode, this.metadata.metadata);
            if (a !== void 0 && a !== i)
              return (
                e.update({ IDDPrefix: i.slice(0, i.length - a.length) }),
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
            var t = n(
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
function jt(e) {
  var t = e.search(Dt);
  if (!(t < 0)) {
    e = e.slice(t);
    var n;
    return (
      e[0] === `+` && ((n = !0), (e = e.slice(1))), (e = e.replace(Ot, ``)), n && (e = `+` + e), e
    );
  }
}
function Mt(e) {
  var t = jt(e) || ``;
  return t[0] === `+` ? [t.slice(1), !0] : [t];
}
function Nt(e) {
  var t = mt(Mt(e), 2),
    n = t[0],
    r = t[1];
  return (Et.test(n) || (n = ``), [n, r]);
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
function Pt(e, t) {
  return zt(e) || Rt(e, t) || It(e, t) || Ft();
}
function Ft() {
  throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function It(e, t) {
  if (e) {
    if (typeof e == `string`) return Lt(e, t);
    var n = {}.toString.call(e).slice(8, -1);
    return (
      n === `Object` && e.constructor && (n = e.constructor.name),
      n === `Map` || n === `Set`
        ? Array.from(e)
        : n === `Arguments` || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)
          ? Lt(e, t)
          : void 0
    );
  }
}
function Lt(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
  return r;
}
function Rt(e, t) {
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
function zt(e) {
  if (Array.isArray(e)) return e;
}
function Bt(e, t) {
  if (!(e instanceof t)) throw TypeError(`Cannot call a class as a function`);
}
function Vt(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, Ut(r.key), r));
  }
}
function Ht(e, t, n) {
  return (
    t && Vt(e.prototype, t),
    n && Vt(e, n),
    Object.defineProperty(e, "prototype", { writable: !1 }),
    e
  );
}
function Ut(e) {
  var t = Wt(e, `string`);
  return Y(t) == `symbol` ? t : t + ``;
}
function Wt(e, t) {
  if (Y(e) != `object` || !e) return e;
  var n = e[Symbol.toPrimitive];
  if (n !== void 0) {
    var r = n.call(e, t || `default`);
    if (Y(r) != `object`) return r;
    throw TypeError(`@@toPrimitive must return a primitive value.`);
  }
  return (t === `string` ? String : Number)(e);
}
var Gt = (function () {
  function e(t, n) {
    (Bt(this, e), (this.metadata = new s(n)));
    var r = Pt(this.getCountryAndCallingCode(t), 2),
      i = r[0],
      a = r[1];
    ((this.defaultCountry = i), (this.defaultCallingCode = a), this.reset());
  }
  return Ht(e, [
    {
      key: `getCountryAndCallingCode`,
      value: function (e) {
        var t, n;
        return (
          e && (c(e) ? ((t = e.defaultCountry), (n = e.defaultCallingCode)) : (t = e)),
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
          (this.state = new ye({
            onCountryChange: function (t) {
              e.country = t;
            },
            onCallingCodeChange: function (t, n) {
              (e.metadata.selectNumberingPlan(n || t),
                e.formatter.reset(e.metadata.numberingPlan, e.state),
                e.parser.reset(e.metadata.numberingPlan));
            },
          })),
          (this.formatter = new pt({ state: this.state, metadata: this.metadata })),
          (this.parser = new At({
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
        var e = M(this.isInternational() ? this.state.callingCode : this.defaultCallingCode, {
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
              var a = Kt(this.metadata.numberingPlan.callingCode(), t, this.metadata);
              a && (i = a);
            }
            var o = new A(i || r, t, this.metadata.metadata);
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
        var e = this.state,
          t = e.digits,
          n = e.nationalSignificantNumber;
        if (!t) return `NOT_A_NUMBER`;
        if (!this.metadata.numberingPlan) return `INVALID_COUNTRY`;
        if (!n) return `TOO_SHORT`;
        var r = w(n, void 0, this.metadata);
        if (r !== `IS_POSSIBLE`) return r;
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
function Kt(e, t, n) {
  var r = n.getCountryCodesForCallingCode(e);
  if (r.length > 1) return m(t, r, n.metadata);
}
function qt(e) {
  return new s(e).getCountries();
}
function X(e) {
  return Gt.call(this, e, o);
}
((X.prototype = Object.create(Gt.prototype, {})), (X.prototype.constructor = X));
function Jt() {
  return u(qt, arguments);
}
var Z = k();
function Yt({ value: e, onChange: t, name: n, filter: r = !1, required: i = !1 }) {
  return (0, Z.jsx)(T, {
    name: n,
    label: `Country`,
    value: e,
    onChange: t,
    options: a,
    placeholder: r ? `Any country` : `Search country`,
    allowEmptyOption: r ? `Any country` : void 0,
    allowCustom: !0,
    required: i,
    autoComplete: `country-name`,
  });
}
function Xt(e) {
  return e
    .replace(/\r/g, ``)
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
var Zt = new Map();
function Qt() {
  try {
    let e = new URL(`https://tuoefnaaroqhguyuwson.supabase.co`).hostname.split(`.`)[0];
    return JSON.parse(localStorage.getItem(`sb-${e}-auth-token`) || `null`)?.user?.id || ``;
  } catch {
    return ``;
  }
}
var $t = (e, t) => `hrwala-conversations:v1:${e}:${t}`;
function en(e) {
  let t = Qt();
  if (!t) return null;
  let n = $t(e, t);
  try {
    let e = Zt.get(n) || JSON.parse(localStorage.getItem(n) || `null`);
    return e?.userId === t && Array.isArray(e.applications) && Array.isArray(e.messages) ? e : null;
  } catch {
    return null;
  }
}
function tn(e, t, n, r) {
  if (!t || t !== Qt()) return;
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
  Zt.set($t(e, t), o);
  try {
    localStorage.setItem($t(e, t), JSON.stringify(o));
  } catch {}
}
var Q = p(N(), 1),
  $ = `hrwala-prefs-updated`,
  nn = {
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
  rn = {
    newApplications: !0,
    candidateMessages: !0,
    conversationNotifications: !0,
    interviewUpdates: !0,
    jobListingExpiry: !0,
    enterToSend: !0,
    notificationSound: !0,
    companyVisibility: `everyone`,
  };
function an() {
  try {
    return { ...nn, ...JSON.parse(localStorage.getItem(`hrwala-settings`) || `{}`) };
  } catch {
    return nn;
  }
}
function on() {
  try {
    let e = JSON.parse(localStorage.getItem(`hrwala-employer-settings`) || `{}`),
      t = { ...rn, ...(e && typeof e == `object` ? e : {}) };
    return {
      ...t,
      companyVisibility: t.companyVisibility === `candidates` ? `candidates` : `everyone`,
    };
  } catch {
    return rn;
  }
}
function sn(e) {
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
function cn({ mode: t = `candidate`, applications: n, active: r = !0 }) {
  let [i] = (0, Q.useState)(() => en(t)),
    [a, o] = (0, Q.useState)(n?.length ? n : i?.applications || []),
    [s, c] = (0, Q.useState)(i?.messages || []),
    [l, u] = (0, Q.useState)(i?.userId || ``),
    [f, p] = (0, Q.useState)(() => new URLSearchParams(window.location.search).get(`conversation`)),
    [m, _] = (0, Q.useState)(``),
    [v, y] = (0, Q.useState)(!i),
    [b, S] = (0, Q.useState)(!1),
    [C, w] = (0, Q.useState)(``),
    [T, E] = (0, Q.useState)({}),
    [k, A] = (0, Q.useState)(() => (t === `candidate` ? an().enterToSend : on().enterToSend)),
    M = (0, Q.useRef)(!1),
    N = (0, Q.useRef)(null);
  (0, Q.useEffect)(() => {
    let e = () => {
      A(t === `candidate` ? an().enterToSend : on().enterToSend);
    };
    return (e(), window.addEventListener($, e), () => window.removeEventListener($, e));
  }, [t]);
  let P = (0, Q.useRef)(null);
  ((0, Q.useEffect)(() => {
    n && o((e) => [...n, ...e.filter((e) => e.id.startsWith(`direct:`))]);
  }, [n]),
    (0, Q.useEffect)(() => {
      let n = !0;
      async function r() {
        let r = {};
        if (t === `employer`) {
          let e = await ee().catch(() => []),
            t = new Map(e.map((e) => [e.email.toLowerCase(), e.photoUrl]));
          for (let e of a) {
            let n = e.avatarUrl || e.profile?.photoUrl || ``,
              i = (e.candidateEmail && t.get(e.candidateEmail.toLowerCase())) || ``,
              a = n || i;
            a && (r[e.id] = a);
          }
        } else
          try {
            (await Promise.all(
              a.map(async (t) => {
                let n = `conversation-logo:${l}:${t.id}`,
                  i = await e(n).catch(() => void 0);
                i && (r[t.id] = await O(i));
              }),
            ),
              n && E((e) => ({ ...e, ...r })));
            let t = await x(),
              i = new Map(t.map((e) => [e.id, e.logoUrl])),
              o = new Map(
                t
                  .filter((e) => e.logoUrl)
                  .map((e) => [e.companyName.trim().toLowerCase(), e.logoUrl]),
              );
            for (let e of a) {
              let t = s.find((t) => t.applicationId === e.id && t.senderId !== l)?.senderId,
                n = (t ? i.get(t) : ``) || o.get(e.companyName.trim().toLowerCase());
              if (n) {
                if (((r[e.id] = n), n.startsWith(`data:`))) {
                  let t = d(n, `employer-logo`);
                  t && D(`conversation-logo:${l}:${e.id}`, t).catch(() => {});
                } else
                  fetch(n)
                    .then((e) => e.blob())
                    .then((t) =>
                      D(
                        `conversation-logo:${l}:${e.id}`,
                        new File([t], `employer-logo`, { type: t.type }),
                      ),
                    )
                    .catch(() => {});
              }
            }
            let c = JSON.parse(localStorage.getItem(`hrwala-employer-draft`) || `{}`),
              u = typeof c?.email == `string` ? c.email.toLowerCase() : ``,
              f = typeof c?.companyName == `string` ? c.companyName.trim().toLowerCase() : ``,
              p = await e(`employer-logo:${u || `default`}`).catch(() => void 0),
              m = p ? await O(p).catch(() => ``) : ``;
            if (m)
              for (let e of a)
                !r[e.id] && f && e.companyName.trim().toLowerCase() === f && (r[e.id] = m);
          } catch {}
        n && E(r);
      }
      return (
        a.length && r(),
        () => {
          n = !1;
        }
      );
    }, [a, s, t, l]),
    (0, Q.useEffect)(() => {
      let e = !0,
        t = 0;
      async function n() {
        let n = ++t;
        try {
          w(``);
          let [{ data: r, error: i }, a, s] = await Promise.all([g.auth.getSession(), h(), re()]);
          if (i || !r.session?.user) throw Error(`Please sign in again to view messages.`);
          if (!e || n !== t) return;
          u(r.session.user.id);
          let l = [...a, ...s];
          o(l);
          let d = await ne(l.map((e) => e.id));
          if (e && n === t) {
            let e = new Set(d.map((e) => e.id));
            (P.current, (P.current = e), c(d));
          }
        } catch (r) {
          e && n === t && w(r instanceof Error ? r.message : `Messages could not be loaded.`);
        } finally {
          e && n === t && y(!1);
        }
      }
      n();
      let r = te(() => void n()),
        i = j(() => void n()),
        a = () => void n();
      return (
        window.addEventListener(`focus`, a),
        () => {
          ((e = !1), r(), i(), window.removeEventListener(`focus`, a));
        }
      );
    }, [t]),
    (0, Q.useEffect)(() => {
      v || tn(t, l, a, s);
    }, [t, l, a, s, v]),
    (0, Q.useEffect)(() => {
      let { data: e } = g.auth.onAuthStateChange((e, t) => {
        (!t || (l && t.user.id !== l)) && (o([]), c([]), E({}), u(``));
      });
      return () => e.subscription.unsubscribe();
    }, [l]));
  let F = (0, Q.useMemo)(() => {
    let e = new Map();
    for (let n of a) {
      let r = s.filter((e) => e.applicationId === n.id);
      if (!r.length) continue;
      let i = r.find((e) => e.senderId !== l)?.senderId,
        a = `${t}:${t === `candidate` ? i || (n.companyName.trim() ? `company:${n.companyName.trim().toLowerCase()}` : n.id) : n.candidateId || (n.candidateEmail.trim() ? `email:${n.candidateEmail.trim().toLowerCase()}` : n.id)}`,
        o = e.get(a) || { application: n, applicationIds: new Set(), messages: [] };
      (o.applicationIds.add(n.id), o.messages.push(...r), e.set(a, o));
    }
    return [...e.entries()]
      .map(([e, t]) => {
        let n = t.messages.sort(
            (e, t) => e.createdAt.localeCompare(t.createdAt) || e.id.localeCompare(t.id),
          ),
          r = n[n.length - 1];
        return {
          key: e,
          application: a.find((e) => e.id === r.applicationId) || t.application,
          applicationIds: [...t.applicationIds],
          replyApplicationId: r.applicationId,
          messages: n,
          latest: r,
        };
      })
      .sort((e, t) => t.latest.createdAt.localeCompare(e.latest.createdAt));
  }, [a, s, t, l]);
  (0, Q.useEffect)(() => {
    if (v) return;
    let e = F.find((e) => e.key === f || e.applicationIds.includes(f || ``));
    e ? e.key !== f && p(e.key) : p(F[0]?.key || null);
  }, [F, f, v]);
  let L = F.find((e) => e.key === f || e.applicationIds.includes(f || ``)) || null,
    [R, ae] = (0, Q.useState)(() => {
      try {
        return JSON.parse(localStorage.getItem(`hrwala-read-messages`) || `{}`);
      } catch {
        return {};
      }
    });
  ((0, Q.useEffect)(() => {
    if (!r || !L?.latest || !l) return;
    let e = R[L.key] || ``;
    if (L.latest.senderId === l || L.latest.createdAt <= e) return;
    let t = { ...R, [L.key]: L.latest.createdAt };
    (localStorage.setItem(`hrwala-read-messages`, JSON.stringify(t)),
      ae(t),
      window.dispatchEvent(new CustomEvent(`hrwala-messages-read`)));
  }, [r, R, L, l]),
    (0, Q.useEffect)(() => {
      let e = N.current;
      e && (e.scrollTop = e.scrollHeight);
    }, [f, L?.latest?.id]));
  async function oe() {
    if (L && !M.current && m.trim()) {
      ((M.current = !0), S(!0), w(``));
      try {
        let e = await ie(L.replyApplicationId, m);
        (c((t) => [...t.filter((t) => t.id !== e.id), e]), _(``));
      } catch (e) {
        w(e instanceof Error ? e.message : `Your message could not be sent.`);
      } finally {
        ((M.current = !1), S(!1));
      }
    }
  }
  async function se(e) {
    (e.preventDefault(), await oe());
  }
  let z = t === `candidate` ? `Employer Conversations` : `Candidate Conversations`;
  function B(e, n, r = `sm`) {
    let i = T[e.id] || (t === `employer` ? e.avatarUrl || e.profile?.photoUrl : ``),
      a =
        n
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
          alt: `${n} profile`,
        })
      : (0, Z.jsx)(`span`, {
          className: `candidate-message-initials is-${r}`,
          "aria-hidden": `true`,
          children: a,
        });
  }
  return (0, Z.jsxs)(`section`, {
    className: `candidate-messages`,
    "aria-label": z,
    children: [
      (0, Z.jsx)(`h2`, { children: z }),
      (0, Z.jsx)(`div`, { className: `candidate-messages-divider` }),
      v
        ? (0, Z.jsx)(`div`, {
            className: `candidate-conversations-placeholder`,
            "aria-busy": `true`,
            "aria-label": `Conversations`,
            children: [0, 1, 2].map((e) =>
              (0, Z.jsxs)(`div`, { children: [(0, Z.jsx)(`span`, {}), (0, Z.jsx)(`span`, {})] }, e),
            ),
          })
        : F.length === 0
          ? (0, Z.jsxs)(`div`, {
              className: `candidate-messages-empty`,
              children: [
                (0, Z.jsx)(`h3`, { children: `No messages yet` }),
                (0, Z.jsx)(`p`, {
                  children:
                    t === `employer`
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
                  children: F.map(({ key: e, application: n, latest: r }) => {
                    let i = !!r && r.senderId !== l && r.createdAt > (R[e] || ``),
                      a = r ? I(r.body) : null;
                    return (0, Z.jsxs)(
                      `button`,
                      {
                        type: `button`,
                        className: `candidate-message-row${f === e ? ` is-open` : ``}${i ? ` is-unread` : ``}`,
                        onClick: () => p(e),
                        children: [
                          (0, Z.jsxs)(`span`, {
                            className: `candidate-message-row-main`,
                            children: [
                              B(n, t === `candidate` ? n.companyName : n.candidateName, `sm`),
                              (0, Z.jsxs)(`span`, {
                                className: `candidate-message-row-text`,
                                children: [
                                  (0, Z.jsx)(`strong`, {
                                    children: t === `candidate` ? n.companyName : n.candidateName,
                                  }),
                                  (0, Z.jsx)(`small`, { children: n.jobTitle }),
                                  a?.blocked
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
                                children: r ? sn(r.createdAt) : ``,
                              }),
                              i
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
                L
                  ? (0, Z.jsx)(`div`, {
                      className: `candidate-conversation-panel`,
                      children: (0, Z.jsxs)(`div`, {
                        className: `candidate-message-thread`,
                        children: [
                          (0, Z.jsxs)(`header`, {
                            children: [
                              B(
                                L.application,
                                t === `candidate`
                                  ? L.application.companyName
                                  : L.application.candidateName,
                                `lg`,
                              ),
                              (0, Z.jsxs)(`div`, {
                                children: [
                                  (0, Z.jsx)(`h3`, {
                                    children:
                                      t === `candidate`
                                        ? L.application.companyName
                                        : L.application.candidateName,
                                  }),
                                  (0, Z.jsx)(`p`, { children: L.application.jobTitle }),
                                ],
                              }),
                            ],
                          }),
                          (0, Z.jsx)(`div`, {
                            ref: N,
                            className: `candidate-message-bubbles`,
                            "aria-live": `polite`,
                            children: L.messages.map((e) => {
                              let t = e.senderId === l,
                                n = I(e.body);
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
                                            children: Xt(e.body)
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
                                      children: sn(e.createdAt),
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
                                value: m,
                                maxLength: 5e3,
                                rows: 1,
                                placeholder: k
                                  ? `Write a message... (Enter to send)`
                                  : `Write a message...`,
                                onChange: (e) => _(e.target.value),
                                onKeyDown: (e) => {
                                  k &&
                                    e.key === `Enter` &&
                                    !e.shiftKey &&
                                    !e.nativeEvent.isComposing &&
                                    (e.preventDefault(), oe());
                                },
                              }),
                              (0, Z.jsx)(`button`, {
                                type: `submit`,
                                disabled: b || !m.trim(),
                                children: b ? `Sending...` : `Send`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    })
                  : null,
              ],
            }),
      L &&
        (0, Z.jsxs)(`div`, {
          className: `candidate-message-policy-bar`,
          children: [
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
      C
        ? (0, Z.jsx)(`p`, { className: `candidate-messages-error`, role: `alert`, children: C })
        : null,
    ],
  });
}
var ln = y();
function un({ role: e }) {
  let [t, n] = (0, Q.useState)(!1),
    [r, i] = (0, Q.useState)(``);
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
                  await v(e);
                } catch (e) {
                  (i(e instanceof Error ? e.message : `Could not switch accounts.`), n(!1));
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
        (0, ln.createPortal)(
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
function dn({ conversationNotifications: e, notificationSound: t, enterToSend: n, onChange: r }) {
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
function fn(e) {
  return e === `replied`
    ? { label: `HRwala Replied`, className: `is-replied` }
    : e === `closed`
      ? { label: `Resolved`, className: `is-closed` }
      : { label: `Waiting for HRwala`, className: `is-open` };
}
function pn(e) {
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
function mn({
  role: e,
  userName: t,
  userEmail: n,
  active: r,
  initialTicketId: i = ``,
  onUnreadChange: a,
}) {
  let [o, s] = (0, Q.useState)([]),
    [c, l] = (0, Q.useState)(i),
    [u, d] = (0, Q.useState)([]),
    [f, p] = (0, Q.useState)(!0),
    [m, h] = (0, Q.useState)(!1),
    [g, _] = (0, Q.useState)(!1),
    [v, y] = (0, Q.useState)(ce[0]),
    [b, x] = (0, Q.useState)(``),
    [S, C] = (0, Q.useState)(``),
    [w, E] = (0, Q.useState)(``),
    [D, O] = (0, Q.useState)(!1),
    [k, A] = (0, Q.useState)(!1),
    [j, M] = (0, Q.useState)(null),
    N = (0, Q.useRef)(null),
    P = (0, Q.useCallback)(async () => {
      try {
        let e = await oe();
        (s(e),
          a?.(le(e)),
          l((t) =>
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
        p(!1);
      }
    }, [i, a]);
  ((0, Q.useEffect)(
    () => (
      P(),
      L(() => {
        P();
      })
    ),
    [P],
  ),
    (0, Q.useEffect)(() => {
      i && (l(i), _(!1));
    }, [i]));
  let F = (0, Q.useMemo)(() => o.find((e) => e.id === c) || null, [o, c]);
  ((0, Q.useEffect)(() => {
    if (!F) {
      d([]);
      return;
    }
    let e = !1;
    return (
      h(!0),
      pe(F.id)
        .then((t) => {
          if (!e && (d(t), r)) {
            let e = t[t.length - 1]?.createdAt || F.lastMessageAt;
            (ue(F.id, e), a?.(le(o)));
          }
        })
        .catch((t) => {
          e ||
            M({ type: `error`, text: t instanceof Error ? t.message : `Unable to load messages.` });
        })
        .finally(() => {
          e || h(!1);
        }),
      () => {
        e = !0;
      }
    );
  }, [F?.id, F?.lastMessageAt, r, o, a]),
    (0, Q.useEffect)(() => {
      if (!r || !F || g) return;
      let e = new URL(window.location.href);
      e.searchParams.get(`tab`) === `help` &&
        e.searchParams.get(`ticket`) !== F.id &&
        (e.searchParams.set(`ticket`, F.id),
        history.replaceState({}, ``, e.pathname + e.search + e.hash));
    }, [r, F, g]),
    (0, Q.useEffect)(() => {
      r && u.length && N.current?.scrollIntoView({ behavior: `smooth`, block: `nearest` });
    }, [r, u.length]));
  async function ee(r) {
    if ((r.preventDefault(), !D)) {
      (M(null), O(!0));
      try {
        let { ticket: r, message: i } = await R({
          role: e,
          userName: t,
          userEmail: n,
          category: v,
          subject: b,
          body: S,
        });
        (x(``),
          C(``),
          _(!1),
          s((e) => [r, ...e.filter((e) => e.id !== r.id)]),
          l(r.id),
          d([i]),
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
  async function te(e) {
    if ((e?.preventDefault(), F && !k && w.trim())) {
      (M(null), A(!0));
      try {
        let { message: e } = await z({
          ticketId: F.id,
          senderType: `user`,
          senderName: t || n,
          body: w,
        });
        (E(``), d((t) => [...t, e]), await P());
      } catch (e) {
        M({ type: `error`, text: e instanceof Error ? e.message : `Unable to send reply.` });
      } finally {
        A(!1);
      }
    }
  }
  let ne = B(),
    I = g || (!f && o.length === 0);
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
                  (M(null), _((e) => !e));
                },
                children: I && o.length > 0 ? `Back to Conversations` : `+ New Query`,
              }),
            ],
          }),
          j &&
            (0, Z.jsx)(`div`, {
              className: `support-banner is-${j.type}`,
              role: `status`,
              children: j.text,
            }),
          I
            ? (0, Z.jsxs)(`form`, {
                className: `support-new-form`,
                onSubmit: ee,
                children: [
                  (0, Z.jsxs)(`div`, {
                    className: `support-form-grid`,
                    children: [
                      (0, Z.jsxs)(`label`, {
                        className: `support-field`,
                        children: [
                          (0, Z.jsx)(`span`, { children: `Topic / Category` }),
                          (0, Z.jsx)(T, {
                            name: `supportCategory`,
                            label: `Topic / Category`,
                            value: v,
                            options: ce,
                            placeholder: `Select or type category`,
                            allowCustom: !0,
                            customLabel: `category`,
                            onChange: y,
                          }),
                        ],
                      }),
                      (0, Z.jsxs)(`label`, {
                        className: `support-field`,
                        children: [
                          (0, Z.jsx)(`span`, { children: `Subject` }),
                          (0, Z.jsx)(`input`, {
                            type: `text`,
                            value: b,
                            onChange: (e) => x(e.target.value),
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
                        value: S,
                        onChange: (e) => C(e.target.value),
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
                          onClick: () => _(!1),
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
            : f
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
                        let t = fn(e.status),
                          n = de(e, ne),
                          r = e.id === F?.id;
                        return (0, Z.jsxs)(
                          `button`,
                          {
                            type: `button`,
                            role: `option`,
                            "aria-selected": r,
                            className: `support-ticket-item${r ? ` is-active` : ``}`,
                            onClick: () => {
                              (M(null), l(e.id));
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
                                  (0, Z.jsx)(`span`, { children: pn(e.lastMessageAt) }),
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
                                          className: `support-status-badge ${fn(F.status).className}`,
                                          children: fn(F.status).label,
                                        }),
                                        (0, Z.jsx)(`span`, { children: F.category }),
                                        (0, Z.jsxs)(`span`, {
                                          children: [`· Started `, pn(F.createdAt)],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              }),
                              (0, Z.jsxs)(`div`, {
                                className: `support-thread-messages`,
                                children: [
                                  m
                                    ? (0, Z.jsx)(`p`, {
                                        className: `support-contact-sub`,
                                        children: `Loading messages...`,
                                      })
                                    : u.map((e) =>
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
                                                    children: pn(e.createdAt),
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
                                onSubmit: te,
                                children: [
                                  (0, Z.jsx)(`textarea`, {
                                    value: w,
                                    onChange: (e) => E(e.target.value),
                                    onKeyDown: (e) => {
                                      e.key === `Enter` &&
                                        (e.ctrlKey || e.metaKey) &&
                                        (e.preventDefault(), te());
                                    },
                                    placeholder: `Write a follow-up reply to HRwala Support...`,
                                    maxLength: 5e3,
                                    rows: 2,
                                  }),
                                  (0, Z.jsx)(`button`, {
                                    type: `submit`,
                                    className: `support-primary-btn`,
                                    disabled: k || !w.trim(),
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
function hn(e) {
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
function gn({ role: e, userName: t, userEmail: n, active: r }) {
  let [i, a] = (0, Q.useState)(fe[0]),
    [o, s] = (0, Q.useState)(``),
    [c, l] = (0, Q.useState)(!1),
    [u, d] = (0, Q.useState)([]),
    [f, p] = (0, Q.useState)(!0),
    [m, h] = (0, Q.useState)(null),
    g = (0, Q.useCallback)(async () => {
      try {
        let e = await ae();
        d(e);
      } catch {
      } finally {
        p(!1);
      }
    }, []);
  (0, Q.useEffect)(() => {
    r && g();
  }, [r, g]);
  async function _(r) {
    if ((r.preventDefault(), !c)) {
      (h(null), l(!0));
      try {
        let r = await se({ role: e, userName: t, userEmail: n, serviceTopic: i, message: o });
        (s(``),
          d((e) => [r, ...e]),
          h({
            type: `success`,
            text: `Thank you! Your feedback and suggestions have been sent to HRwala.`,
          }));
      } catch (e) {
        h({
          type: `error`,
          text: e instanceof Error ? e.message : `Could not send feedback right now.`,
        });
      } finally {
        l(!1);
      }
    }
  }
  return (0, Z.jsxs)(`div`, {
    className: `support-wrap dashboard-support`,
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
          m &&
            (0, Z.jsx)(`div`, {
              className: `support-banner is-${m.type}`,
              role: `status`,
              children: m.text,
            }),
          (0, Z.jsxs)(`form`, {
            className: `support-new-form`,
            onSubmit: _,
            children: [
              (0, Z.jsxs)(`label`, {
                className: `support-field`,
                children: [
                  (0, Z.jsx)(`span`, { children: `Regarding HRwala / Service` }),
                  (0, Z.jsx)(T, {
                    name: `feedbackTopic`,
                    label: `Regarding HRwala / Service`,
                    value: i,
                    options: fe,
                    placeholder: `Select or type HRwala service`,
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
                  disabled: c || !o.trim(),
                  children: c ? `Sending Feedback...` : `Send Feedback`,
                }),
              }),
            ],
          }),
        ],
      }),
      !f &&
        u.length > 0 &&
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
              children: u.map((e) =>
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
                            children: hn(e.createdAt),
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
function _n({ toast: e, onOpen: t, onDismiss: n }) {
  let r = (0, Q.useRef)(n);
  if (
    ((r.current = n),
    (0, Q.useEffect)(() => {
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
var vn =
  typeof Intl < `u` && `DisplayNames` in Intl
    ? new Intl.DisplayNames([`en`], { type: `region` })
    : null;
function yn(e) {
  return vn?.of(e) || e;
}
function bn(e, t = `PK`) {
  let n = e.trim();
  if (!n) return ``;
  if (!n.startsWith(`+`) && !n.startsWith(`00`)) {
    let e = S(n, t);
    if (e?.isValid()) return e.formatInternational();
  }
  let r = n.startsWith(`+`)
      ? n
      : n.startsWith(`00`)
        ? `+` + n.replace(/\D/g, ``).slice(2)
        : `+` + C(t) + n.replace(/\D/g, ``).replace(/^0+/, ``),
    i = S(r);
  return i?.isValid() ? i.formatInternational() : r;
}
function xn(e, t) {
  let n = bn(e, t),
    r = `+` + C(t);
  return n.startsWith(r) ? n.slice(r.length).trim() : n;
}
function Sn(e) {
  return !!(e && S(e)?.isValid());
}
function Cn({
  name: e,
  value: t,
  country: n,
  onChange: r,
  placeholder: i,
  required: a,
  disabled: o,
}) {
  let s = Jt();
  function c(e) {
    let i = S(t, n)?.nationalNumber || xn(t, n).replace(/\D/g, ``),
      a = C(e);
    r(i ? new X(e).input(`+${a}${i}`) : ``, e);
  }
  function l(e) {
    let t = e.replace(/\D/g, ``);
    if (!t) {
      r(``, n);
      return;
    }
    if (e.trim().startsWith(`+`) || e.trim().startsWith(`00`)) {
      let t = S(e.trim());
      if (t?.isValid()) {
        r(t.formatInternational(), t.country || n);
        return;
      }
    }
    let i = S(e.trim(), n);
    if (i?.isValid()) {
      r(i.formatInternational(), i.country || n);
      return;
    }
    let a = C(n),
      o = t.startsWith(a) && t.length > 10 ? S(`+` + t) : void 0;
    if (o?.isValid()) {
      r(o.formatInternational(), o.country || n);
      return;
    }
    let s = a + t.replace(/^0+/, ``),
      c = new X(n).input(`+${s}`),
      l = S(c, n);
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
          (0, Z.jsx)(T, {
            name: `${e}-country`,
            label: `Country code for ${e}`,
            value: n,
            options: s.map((e) => ({ value: e, label: `${yn(e)} +${C(e)}` })),
            selectionLabel: (e) => `+${C(e)}`,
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
                  (0, Z.jsx)(`span`, { children: yn(t) }),
                  (0, Z.jsxs)(`small`, { children: [`+`, C(t)] }),
                ],
              });
            },
            placeholder: `Country or code`,
            allowCustom: !1,
            portalMenu: !0,
            menuMinWidth: 280,
            disabled: o,
            onChange: (e) => {
              s.includes(e) && c(e);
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
        value: xn(t, n),
        placeholder: i ? xn(i, n) : `300 1234567`,
        required: a,
        disabled: o,
        onChange: (e) => l(e.target.value),
      }),
    ],
  });
}
function wn({ src: e, name: t, onClose: n, onSave: r }) {
  let i = (0, Q.useRef)(null),
    a = (0, Q.useRef)(null),
    [o, s] = (0, Q.useState)({ width: 0, height: 0 }),
    [c, l] = (0, Q.useState)(1),
    [u, d] = (0, Q.useState)({ x: 0, y: 0 }),
    [f, p] = (0, Q.useState)(!1),
    [m, h] = (0, Q.useState)(``),
    [g, _] = (0, Q.useState)(320),
    v = o.width && o.height ? Math.max(g / o.width, g / o.height) : 1,
    y = o.width * v * c,
    b = o.height * v * c,
    x = Math.min(0, Math.max(g - y, u.x)),
    S = Math.min(0, Math.max(g - b, u.y));
  function C(e) {
    o.width &&
      (e.currentTarget.setPointerCapture(e.pointerId),
      (a.current = { x: e.clientX, y: e.clientY, left: x, top: S }));
  }
  function w(e) {
    a.current &&
      d({
        x: Math.min(0, Math.max(g - y, a.current.left + e.clientX - a.current.x)),
        y: Math.min(0, Math.max(g - b, a.current.top + e.clientY - a.current.y)),
      });
  }
  function T() {
    a.current = null;
  }
  async function E() {
    let e = i.current?.querySelector(`img`);
    if (e && o.width && !f) {
      (p(!0), h(``));
      try {
        let i = 1e3,
          a = v * c,
          o = Math.max(0, -x / a),
          s = Math.max(0, -S / a),
          l = g / a,
          u = document.createElement(`canvas`);
        ((u.width = i), (u.height = i));
        let d = u.getContext(`2d`);
        if (!d) throw Error(`Image editing is unavailable in this browser.`);
        d.drawImage(e, o, s, l, l, 0, 0, i, i);
        let f = await new Promise((e, t) =>
          u.toBlob(
            (n) => (n ? e(n) : t(Error(`The crop could not be saved.`))),
            `image/jpeg`,
            0.92,
          ),
        );
        (await r(
          new File([f], `${t.replace(/\.[^.]+$/, ``) || `profile-image`}.jpg`, {
            type: `image/jpeg`,
          }),
        ),
          n());
      } catch (e) {
        h(e instanceof Error ? e.message : `The crop could not be saved. Please try again.`);
      } finally {
        p(!1);
      }
    }
  }
  return (0, Z.jsx)(`div`, {
    className: `square-image-editor-backdrop`,
    role: `presentation`,
    onMouseDown: (e) => {
      e.target === e.currentTarget && !f && n();
    },
    children: (0, Z.jsxs)(`section`, {
      className: `square-image-editor`,
      role: `dialog`,
      "aria-modal": `true`,
      "aria-labelledby": `square-image-editor-title`,
      children: [
        (0, Z.jsxs)(`header`, {
          children: [
            (0, Z.jsxs)(`div`, {
              children: [
                (0, Z.jsx)(`h2`, { id: `square-image-editor-title`, children: `Adjust image` }),
                (0, Z.jsx)(`p`, { children: `Drag to position, then set the 1:1 crop.` }),
              ],
            }),
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-close`,
              "aria-label": `Close image editor`,
              disabled: f,
              onClick: n,
              children: `×`,
            }),
          ],
        }),
        (0, Z.jsxs)(`div`, {
          ref: i,
          className: `square-image-editor-crop`,
          onPointerDown: C,
          onPointerMove: w,
          onPointerUp: T,
          onPointerCancel: T,
          style: { width: g, height: g },
          children: [
            (0, Z.jsx)(`img`, {
              src: e,
              alt: `Image crop preview`,
              draggable: !1,
              onLoad: (e) => {
                let t = e.currentTarget;
                s({ width: t.naturalWidth, height: t.naturalHeight });
                let n = Math.min(420, Math.max(240, Math.floor(window.innerWidth * 0.78)));
                _(n);
                let r = Math.max(n / t.naturalWidth, n / t.naturalHeight);
                d({ x: (n - t.naturalWidth * r) / 2, y: (n - t.naturalHeight * r) / 2 });
              },
              style: { width: y, height: b, left: x, top: S },
            }),
            (0, Z.jsx)(`span`, { className: `square-image-editor-frame`, "aria-hidden": `true` }),
          ],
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
              value: c,
              onChange: (e) => {
                let t = Number(e.target.value),
                  n = o.width * v * c,
                  r = o.height * v * c,
                  i = Math.min(0, Math.max(g - n, u.x)),
                  a = Math.min(0, Math.max(g - r, u.y)),
                  s = o.width * v * t,
                  f = o.height * v * t;
                (l(t),
                  d({
                    x: Math.min(0, Math.max(g - s, i + (n - s) / 2)),
                    y: Math.min(0, Math.max(g - f, a + (r - f) / 2)),
                  }));
              },
            }),
          ],
        }),
        m &&
          (0, Z.jsx)(`p`, { className: `square-image-editor-error`, role: `alert`, children: m }),
        (0, Z.jsxs)(`footer`, {
          children: [
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-cancel`,
              disabled: f,
              onClick: n,
              children: `Cancel`,
            }),
            (0, Z.jsx)(`button`, {
              type: `button`,
              className: `square-image-editor-save`,
              disabled: !o.width || f,
              onClick: () => void E(),
              children: f ? `Saving…` : `Save crop`,
            }),
          ],
        }),
      ],
    }),
  });
}
export {
  gn as a,
  un as c,
  an as d,
  on as f,
  _n as i,
  cn as l,
  Cn as n,
  mn as o,
  Yt as p,
  Sn as r,
  dn as s,
  wn as t,
  $ as u,
};
