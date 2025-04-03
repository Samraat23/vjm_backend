const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createSocialImpact, getSocialImpactList, updateSocialImpact, getSingleSocialImpact } = require("../../../controllers/events/utils/socialImpact");

const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 }
]);


// social impact Event List routes
router.route("/create").post(uploadFields, createSocialImpact);
router.route("/all").get(getSocialImpactList);
router.route("/update/:eventId").put(uploadFields, updateSocialImpact);
router.route("/get/:eventId").get(getSingleSocialImpact);

module.exports = router;