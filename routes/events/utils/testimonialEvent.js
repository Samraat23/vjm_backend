const express = require("express");
const uploadAWS = require("../../../middlewares/s3Config");
const { createTestimonialEvent, getTestimonialEventList, updateTestimonialEvent, getSingleTestimonialEvent } = require("../../../controllers/events/utils/testimonialEvent");



const router = express.Router();

const uploadFields = uploadAWS.fields([]);



// testimonial Event List routes
router.route("/create").post(uploadFields,createTestimonialEvent);
router.route("/all").get(getTestimonialEventList);
router.route("/update/:testimonialId").put(uploadFields,updateTestimonialEvent);
router.route("/get/:testimonialId").get(getSingleTestimonialEvent);

module.exports = router;



