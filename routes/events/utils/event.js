const express = require("express");
const {
  getMainEventTypeBasedOnSlug,
  getSubEventTypeBasedOnSlug,
} = require("../../../controllers/events/utils/event");
const router = express.Router();

router.route("/event-type/:slug").get(getMainEventTypeBasedOnSlug);
router.route("/sub-event/:slug").get(getSubEventTypeBasedOnSlug);

module.exports = router;
