const express = require("express");
const { createSpecialCompetition, getSpecialCompetitionList, getSingleSpecialCompetition, updateSpecialCompetition, getForUSerSpecialCompetition } = require("../../../../controllers/events/special/utils/competition");
const uploadAWS = require("../../../../middlewares/s3Config");


const router = express.Router();

const uploadFields = uploadAWS.fields([
    {name: "iconImage", maxCount: 5},
    {name: "competitionImage", maxCount: 5},
]);


// Gallery Event List routes
router.route("/create").post(uploadFields, createSpecialCompetition);
router.route("/all/:eventId").get(getSpecialCompetitionList);
router.route("/update/:competitionId").put(uploadFields, updateSpecialCompetition);
router.route("/get/:competitionId").get(getSingleSpecialCompetition);
router.route("/user/get/:slug").get(getForUSerSpecialCompetition)

module.exports = router;