const express = require("express");
const router = express.Router();

const AdminRoutes = require("./adminRoutes");
const UserRoutes = require("./userRoutes");

router.use("/admin", AdminRoutes);
router.use("/user", UserRoutes);

module.exports = router;
