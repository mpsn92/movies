const express = require("express");
const authApi = require("../controllers/auth-api");

const router = express.Router();
router.post("/login", authApi.login);

module.exports = router;
