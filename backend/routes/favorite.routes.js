const router = require("express").Router();
const favoriteController = require("../controllers/favorite.controller.js");
const isAuth = require("../middlewares/isAuth.js");

router.get("/", isAuth, favoriteController.getMyFavorites);

router.post("/toggle", isAuth, favoriteController.toggleFavorite);

module.exports = router;
