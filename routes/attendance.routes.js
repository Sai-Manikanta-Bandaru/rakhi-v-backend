const express = require("express");
const router = express.Router();
const controller = require("../controllers/attendance.controller");

router.post("/", controller.createOrUpdateAttendance);
router.get("/", controller.getAttendanceByDate);
router.put("/", controller.updateAttendanceByDate);
router.get("/report", controller.getMonthlyReport);

module.exports = router;
