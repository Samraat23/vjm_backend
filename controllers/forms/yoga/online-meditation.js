const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { ContactForm } = require("../../../models/forms/yoga/online-meditation");

const createContact = catchAsyncErrors(async (req, res, next) => {
  console.log("req.body", req.body);

  const { firstName, lastName, email, phoneNumber, country, yogaEventId } = req.body;

  // Basic validation
  if (!firstName) {
    return res.status(400).json({
      success: false,
      error: "First name is required",
    });
  }

  if (!lastName) {
    return res.status(400).json({
      success: false,
      error: "Last name is required",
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

  if (!country) {
    return res.status(400).json({
      success: false,
      error: "Country is required",
    });
  }

  const newContact = await ContactForm.create({
    firstName,
    lastName,
    email,
    phoneNumber,
    country,
    yogaEventId,
  });

  res.status(201).json({
    success: true,
    message: "Contact form submitted successfully!",
    data: newContact,
  });
});

const getContacts = catchAsyncErrors(async (req, res) => {
  const contacts = await ContactForm.find()
    .populate("yogaEventId")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: contacts,
  });
});

const getContactById = catchAsyncErrors(async (req, res) => {
  const contact = await ContactForm.findById(req.params.id).populate(
    "yogaEventId"
  );

  if (!contact) {
    return res.status(404).json({ success: false, error: "Contact not found" });
  }

  res.status(200).json({ success: true, data: contact });
});

module.exports = { createContact, getContacts, getContactById };
