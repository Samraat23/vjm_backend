const express = require("express");
const { createContact, getContacts, getContactById } = require("../../../controllers/forms/yugrishiPooja/consultyourpandit");

const router = express.Router();


router.post("/consult-pandit/create", createContact);
router.get("/consult-pandit/all", getContacts);
router.get("/consult-pandit/get/:id", getContactById);

module.exports = router;