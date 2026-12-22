const { randomUUID, timingSafeEqual } = require("node:crypto");

const options = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/auth/login",
};

function equal(left, right) {
  const a = Buffer.from(left || "");
  const b = Buffer.from(right || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

function setLoginCsrf(req, res, next) {
  const token = randomUUID();
  res.cookie("movies_login_csrf", token, { ...options, signed: true });
  res.locals.loginCsrfToken = token;
  return next();
}

function requireLoginCsrf(req, res, next) {
  if (!equal(req.body && req.body._csrf, req.signedCookies.movies_login_csrf)) {
    return res.status(403).render("error", {
      title: "Petició rebutjada",
      message: "El token CSRF no és vàlid.",
    });
  }
  return next();
}

module.exports = { options, setLoginCsrf, requireLoginCsrf };
