require("dotenv").config();
const { once } = require("node:events");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user");

async function createUser() {
  const [username, role = "editor"] = process.argv.slice(2);

  if (!username || !["editor", "admin"].includes(role)) {
    throw new Error("Ús: node scripts/create-user.js usuari [editor|admin]");
  }
  const password = await readPassword("Contrasenya: ");
  if (!password) throw new Error("La contrasenya no pot estar buida");

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ username, passwordHash, role });
    console.log(`Usuari ${username} creat amb rol ${role}`);
  } finally {
    await mongoose.disconnect();
  }
}

async function readPassword(prompt) {
  if (!process.stdin.isTTY)
    throw new Error("Executa el script des d’un terminal interactiu");

  process.stdout.write(prompt);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  let password = "";

  while (true) {
    const [chunk] = await once(process.stdin, "data");
    const key = chunk.toString("utf8");
    if (key === "\r" || key === "\n") break;
    if (key === "\u0003") process.exit(130);
    if (key === "\u007f") password = password.slice(0, -1);
    else password += key;
  }

  process.stdin.setRawMode(false);
  process.stdin.pause();
  process.stdout.write("\n");
  return password;
}

createUser().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
