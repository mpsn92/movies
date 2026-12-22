const jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");

const signOptions = {
  algorithm: "HS256",
  expiresIn: "15m",
  issuer: "movies",
  audience: "movies-clients",
};

function signUser(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
      role: user.role,
      jti: randomUUID(),
    },
    process.env.JWT_SECRET,
    signOptions,
  );
}

function verify(token) {
  return jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: "movies",
    audience: "movies-clients",
  });
}

function requireBearer(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match =
    /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(
      authorization,
    );

  if (!match) {
    return res
      .status(401)
      .json({ error: "Cal una capçalera Authorization: Bearer TOKEN vàlida" });
  }

  try {
    req.user = verify(match[1]);
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Token invàlid o expirat" });
  }
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "No tens permís per a esta acció" });
    }
    return next();
  };
}

module.exports = { signUser, verify, requireBearer, allowRoles };
