const express = require("express");
const { createEvent } = require("../controllers/eventController");
const router = express.Router();

router.route("/event/create").post(createEvent);

module.exports = router;