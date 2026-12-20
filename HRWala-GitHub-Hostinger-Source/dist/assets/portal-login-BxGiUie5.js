var e = `Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol.`;
function t(e) {
  return (
    e.length >= 6 &&
    /[A-Z]/.test(e) &&
    /[a-z]/.test(e) &&
    /[0-9]/.test(e) &&
    /[^A-Za-z0-9\s]/.test(e)
  );
}
function n(e) {
  return e.code === `weak_password`
    ? e.reasons?.includes(`pwned`) || /leaked|breach|pwned/i.test(e.message)
      ? `This password was rejected by the account service's leaked-password check. Please choose a different combination.`
      : e.message ||
        `Use at least 6 characters with an uppercase letter, a lowercase letter, a number and a symbol.`
    : e.message;
}
export { n, t as r, e as t };
