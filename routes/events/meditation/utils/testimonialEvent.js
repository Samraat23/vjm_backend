const express = require("express");
const { createTestimonialEvent, getTestimonialEventList, updateTestimonialEvent, getSingleTestimonialEvent, getUserTestimonialEvent } = require("../../../../controllers/events/meditation/utils/testimonialEvent");
const uploadAWS = require("../../../../middlewares/s3Config");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);



// testimonial Event List routes
router.route("/create").post(uploadFields,createTestimonialEvent);
router.route("/all/:eventId").get(getTestimonialEventList);
router.route("/update/:testimonialId").put(uploadFields,updateTestimonialEvent);
router.route("/get/:testimonialId").get(getSingleTestimonialEvent);
router.route("/user/get/:slug").get(getUserTestimonialEvent);

module.exports = router;



