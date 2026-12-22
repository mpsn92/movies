const express = require("express");
const moviesController = require("../controllers/movies");
const {
  requireWebUser,
  requireCsrf,
  allowWebRoles,
} = require("../middleware/web-auth");

// Aquest router només publica les accions HTML del controlador.
const router = express.Router();

router.get("/", moviesController.listWeb);
// La ruta literal ha d'anar abans de /:id perquè "new" no siga un id.
router.get(
  "/new",
  requireWebUser,
  allowWebRoles("editor", "admin"),
  moviesController.newWeb,
);
router.post(
  "/",
  requireWebUser,
  requireCsrf,
  allowWebRoles("editor", "admin"),
  moviesController.createWeb,
);
router.get(
  "/:id/edit",
  requireWebUser,
  allowWebRoles("editor", "admin"),
  moviesController.editWeb,
);
// Els formularis HTML usen POST per modificar o eliminar dades.
router.post(
  "/:id",
  requireWebUser,
  requireCsrf,
  allowWebRoles("editor", "admin"),
  moviesController.updateWeb,
);
router.post(
  "/:id/delete",
  requireWebUser,
  requireCsrf,
  allowWebRoles("admin"),
  moviesController.removeWeb,
);
router.get("/:id", moviesController.showWeb);
router.post("/:id/favorite", moviesController.toggleFavoriteWeb);
// app.js el munta amb el prefix /movies.
module.exports = router;
