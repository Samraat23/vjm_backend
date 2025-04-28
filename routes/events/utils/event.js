const express = require("express");
const {
  getMainEventTypeBasedOnSlug,
  getSubEventTypeBasedOnSlug,
  getCustomEventHeaderForUser,
} = require("@controllers/events/utils/event");
const router = express.Router();

router.route("/event-type/:slug").get(getMainEventTypeBasedOnSlug);
router.route("/sub-event/:slug").get(getSubEventTypeBasedOnSlug);

router.route("/header").get(getCustomEventHeaderForUser);

module.exports = router;
