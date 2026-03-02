const router = require("express").Router();
const vehicleController = require("../controllers/vehicle.controller");

// Public: list + detail
router.get("/", vehicleController.getAllVehicles);
router.get("/:id", vehicleController.getVehicleByIdPublic);
router.get("/:id/availability", vehicleController.checkVehicleAvailability);

module.exports = router;
