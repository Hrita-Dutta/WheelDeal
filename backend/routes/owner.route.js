const router = require("express").Router();
const isAuth = require("../middlewares/isAuth.js");
const ownerController = require("../controllers/owner.controller.js");

// Create
router.post("/vehicles", isAuth, ownerController.addVehicle);

// Get All
router.get("/vehicles", isAuth, ownerController.getMyVehicles);

// Get By Id
router.get("/vehicles/:id", isAuth, ownerController.getVehicleById);

// Update
router.put("/vehicles/:id", isAuth, ownerController.updateVehicle);

// Delete
router.delete("/vehicles/:id", isAuth, ownerController.deleteVehicle);
module.exports = router;
