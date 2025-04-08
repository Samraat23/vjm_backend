const express = require("express");
const { createSpecialCompetition, getSpecialCompetitionList, getSingleSpecialCompetition, updateSpecialCompetition } = require("../../../../controllers/events/special/utils/competition");
const uploadAWS = require("../../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createSpecialCompetition);
router.route("/all").get(getSpecialCompetitionList);
router.route("/update/:competitionId").put(uploadFields, updateSpecialCompetition);
router.route("/get/:competitionId").get(getSingleSpecialCompetition);
// router.route("/user/get/:slug").get(getUserGallery)

module.exports = router;