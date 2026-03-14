const router = require("express").Router();
const favoriteController = require("../controllers/favorite.controller");
const isAuth = require("../middleware/isAuth");

router.get("/", isAuth, favoriteController.getMyFavorites);

router.post("/toggle", isAuth, favoriteController.toggleFavorite);

module.exports = router;
