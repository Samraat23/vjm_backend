const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/yoga/online-meditation");

const router = express.Router();


router.post("/create", createContact);
router.get("/all", getContacts);
router.get("/get/:id", getContactById);

module.exports = router;