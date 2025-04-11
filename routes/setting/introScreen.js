const express = require("express");
const { createIntroScreen, getIntroScreens, getSingleIntroScreen, deleteIntroScreen, updateIntroScreen, getIntroScreenForUser } = require("../../controllers/setting/introScreen");
const uploadAWS = require("../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([
    {name: "image", maxCount: 5}
]);



// testimonial Event List routes
router.route("/create").post(uploadFields,createIntroScreen);
router.route("/all").get(getIntroScreens);
router.route("/all/user").get(getIntroScreenForUser);
router.route("/update/:id").put(uploadFields,updateIntroScreen);
router.route("/get/:id").get(uploadFields,getSingleIntroScreen);
router.route("/delete/:id").get(deleteIntroScreen);

module.exports = router;



