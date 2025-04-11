const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/annually/ganesh");

const router = express.Router();


router.post("/create", createContact);
router.get("/all", getContacts);
router.get("/get/:id", getContactById);

module.exports = router;