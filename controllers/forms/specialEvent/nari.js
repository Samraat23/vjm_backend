const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { ContactForm } = require("../../../models/forms/specialEvent/nari");

const createContact = catchAsyncErrors(async (req, res, next) => {
  console.log("req.body", req.body);

  const { fullName, email, phoneNumber, competition, section, specialEventId } =
    req.body;

  // Basic validation
  if (!fullName) {
    return res.status(400).json({
      success: false,
      error: "Full name is required",
    });
  }

  if (!email) {
    return res.status(400).json({
      success: false,
      error: "Email is required",
    });
  }

  if (!phoneNumber) {
    return res.status(400).json({
      success: false,
      error: "Phone number is required",
    });
  }

  if (!competition) {
    return res.status(400).json({
      success: false,
      error: "Competition is required",
    });
  }

  if (!section) {
    return res.status(400).json({
      success: false,
      error: "Section is required",
    });
  }

  const newContact = await ContactForm.create({
    fullName,
    email,
    phoneNumber,
    competition,
    section,
    specialEventId,
  });

  res.status(201).json({
    success: true,
    message: "Contact form submitted successfully!",
    data: newContact,
  });
});

const getContacts = catchAsyncErrors(async (req, res) => {
  const contacts = await ContactForm.find()
    .populate("specialEventId")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: contacts,
  });
});

const getContactById = catchAsyncErrors(async (req, res) => {
  const contact = await ContactForm.findById(req.params.id).populate(
    "specialEventId"
  );

  if (!contact) {
    return res.status(404).json({ success: false, error: "Contact not found" });
  }

  res.status(200).json({ success: true, data: contact });
});

module.exports = { createContact, getContacts, getContactById };
