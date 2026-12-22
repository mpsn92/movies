const bcrypt = require("bcrypt");
const User = require("../models/user");
const { signUser } = require("../middleware/auth");

// Hash bcrypt precalculat de la contrasenya fictícia «contrasenya-ficticia».
// No és un secret: només iguala el cost quan l'usuari no existix.
const DUMMY_PASSWORD_HASH =
  "$2b$12$vqfAcTR4sI5/dvlFwG3VjeKxDySejNYUORYVS7s4oIEaKMRKfoOyG";

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    const user =
      typeof username === "string"
        ? await User.findOne({ username: username.trim() }).select(
            "+passwordHash",
          )
        : null;
    const candidate = typeof password === "string" ? password : "";
    const valid = await bcrypt.compare(
      candidate,
      user ? user.passwordHash : DUMMY_PASSWORD_HASH,
    );

    if (!user || !valid)
      return res.status(401).json({ error: "Credencials incorrectes" });

    return res.json({
      token: signUser(user),
      tokenType: "Bearer",
      expiresIn: 900,
    });
  } catch (error) {
    return next(error);
  }
};
