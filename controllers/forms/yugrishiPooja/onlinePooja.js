const catchAsyncErrors = require("../../../middlewares/catchAsyncErrors");
const { ContactForm } = require("../../../models/forms/yugrishiPooja/onlinePooja");

const createContact = catchAsyncErrors(async (req, res, next) => {
  try {
    console.log("req.body", req.body);

    const { fullName, email, phoneNumber, message, occasion, yugrishiPoojaId } = req.body;

    // Basic validation
    if (!fullName || !email || !phoneNumber || !message || !occasion) {
      return res.status(400).json({
        success: false,
        error: "All fields are required",
      });
    }

    const newContact = await ContactForm.create({
      fullName,
      email,
      phoneNumber,
      message,
      occasion,
      yugrishiPoojaId,
    });

    res.status(201).json({
      success: true,
      message: "Contact form submitted successfully!",
      data: newContact,
    });
  } catch (error) {
    console.error("Error creating contact form:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


const getContacts = catchAsyncErrors(async (req, res) => {
  try {
    const contacts = await ContactForm.find()
      .populate("yugrishiPoojaId") 
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error("Error fetching contacts:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


const getContactById = catchAsyncErrors(async (req, res) => {
  const contact = await ContactForm.findById(req.params.id).populate("yugrishiPoojaId");

  if (!contact) {
    return res.status(404).json({ success: false, error: "Contact not found" });
  }

  res.status(200).json({ success: true, data: contact });
});


module.exports = { createContact, getContacts, getContactById };
