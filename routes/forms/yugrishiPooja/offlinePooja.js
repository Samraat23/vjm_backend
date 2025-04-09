const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/yugrishiPooja/offlinePoojs");

const router = express.Router();


router.post("/offline/create", createContact);
router.get("/offline/all", getContacts);
router.get("/offline/get/:id", getContactById);

module.exports = router;