const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/yugrishiPooja/onlinePooja");

const router = express.Router();


router.post("/online/create", createContact);
router.get("/online/all", getContacts);
router.get("/online/get/:id", getContactById);

module.exports = router;