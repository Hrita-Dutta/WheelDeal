const router = require("express").Router();
const isAuth = require("../middlewares/isAuth.js");
const ownerController = require("../controllers/owner.controller.js");

// Create
router.post("/vehicles", isAuth, ownerController.addVehicle);

// Read
router.get("/vehicles", isAuth, ownerController.getMyVehicles);

// Update
router.put("/vehicles/:id", isAuth, ownerController.updateVehicle);

// Delete
router.delete("/vehicles/:id", isAuth, ownerController.deleteVehicle);
module.exports = router;
