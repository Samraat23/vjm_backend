const express = require("express");
const { createSocialImpact, getSocialImpactList, updateSocialImpact, getSingleSocialImpact, getUserSocialImpact } = require("../../../../controllers/events/monthly/utils/socialImpact");
const uploadAWS = require("../../../../middlewares/s3Config");

const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 }
]);


// social impact Event List routes
router.route("/create").post(uploadFields, createSocialImpact);
router.route("/all/:eventId").get(getSocialImpactList);
router.route("/update/:impactId").put(uploadFields, updateSocialImpact);
router.route("/get/:impactId").get(getSingleSocialImpact);
router.route("/user/get/:slug").get(getUserSocialImpact);

module.exports = router;