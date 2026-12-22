const { createHmac, timingSafeEqual } = require("node:crypto");
const { verify } = require("./auth");

function csrfToken(user) {
  return createHmac("sha256", process.env.CSRF_SECRET)
    .update(`${user.jti}:${user.sub}`)
    .digest("base64url");
}

function equal(left, right) {
  const a = Buffer.from(left || "");
  const b = Buffer.from(right || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

function tokenCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60 * 1000,
    path: "/",
  };
}

function clearTokenCookieOptions() {
  const { maxAge, ...options } = tokenCookieOptions();
  return options;
}

function loadWebUser(req, res, next) {
  res.locals.user = null;
  res.locals.csrfToken = null;
  const token = req.cookies.movies_token;

  if (token) {
    try {
      req.user = verify(token);
      res.locals.user = req.user;
      res.locals.csrfToken = csrfToken(req.user);
    } catch (error) {
      res.clearCookie("movies_token", clearTokenCookieOptions());
    }
  }
  return next();
}

function requireWebUser(req, res, next) {
  if (!req.user) return res.redirect("/auth/login");
  return next();
}

function requireCsrf(req, res, next) {
  if (!req.user || !equal(req.body && req.body._csrf, csrfToken(req.user))) {
    return res.status(403).render("error", {
      title: "Petició rebutjada",
      message: "El token CSRF no és vàlid.",
    });
  }
  return next();
}

function allowWebRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).render("error", {
        title: "Accés denegat",
        message: "No tens permís per a esta acció.",
      });
    }
    return next();
  };
}

module.exports = {
  tokenCookieOptions,
  clearTokenCookieOptions,
  loadWebUser,
  requireWebUser,
  requireCsrf,
  allowWebRoles,
};
