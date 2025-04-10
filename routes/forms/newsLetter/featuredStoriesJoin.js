const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/newsLetter/featuredStoriesJoin");

const router = express.Router();


router.post("/create", createContact);
router.get("/all", getContacts);
router.get("/get/:id", getContactById);

module.exports = router;