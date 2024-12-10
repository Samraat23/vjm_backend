const express = require("express");
const { createEvent, updateEvent, getAllEvent, getSingleEvent, deleteEvent, createEventUser, updateEventUser, getSingleEventUser, getAllEventUser, deleteEventUser } = require("../controllers/eventController");
const router = express.Router();

// Event Routes
router.route("/event/create").post(createEvent);
router.route("/event/update/:id").put(updateEvent)
router.route("/event/:id").get(getSingleEvent);
router.route("/events/all").get(getAllEvent);
router.route("/events/delete/:id").delete(deleteEvent);

// Event User Routes
router.route("/event/user/create").post(createEventUser)
router.route("/event/update/:id").put(updateEventUser)
router.route("/event/:id").get(getSingleEventUser);
router.route("/events/all").get(getAllEventUser);
router.route("/events/delete/:id").delete(deleteEventUser);

module.exports = router;