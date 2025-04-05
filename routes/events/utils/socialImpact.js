const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createSocialImpact, getSocialImpactList, updateSocialImpact, getSingleSocialImpact, getUserSocialImpact } = require("../../../controllers/events/utils/socialImpact");

const router = express.Router();

const uploadFields = uploadAWS.fields([
    { name: "thumbnailImage", maxCount: 5 }
]);


// social impact Event List routes
router.route("/create").post(uploadFields, createSocialImpact);
router.route("/all").get(getSocialImpactList);
router.route("/update/:impactId").put(uploadFields, updateSocialImpact);
router.route("/get/:impactId").get(getSingleSocialImpact);
router.route("/user/get/:eventId").get(getUserSocialImpact);

module.exports = router;