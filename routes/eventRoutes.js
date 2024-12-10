const express = require("express");
const { createEvent, updateEvent } = require("../controllers/eventController");
const router = express.Router();

router.route("/event/create").post(createEvent);
router.route("/event/update/:id").put(updateEvent)

module.exports = router;