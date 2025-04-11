const catchAsyncErrors = require("../../../../middlewares/catchAsyncErrors");
const {
  EventSectionModel,
} = require("../../../../models/events/annually/utils/sections");

// Create a new event section
const createEventSection = catchAsyncErrors(async (req, res) => {
  try {
    const newSection = new EventSectionModel(req.body);
    console.log("new sections data is....", newSection);
    await newSection.save();
    res.status(201).json(newSection);
  } catch (error) {
    res.status(500).json({ message: "Error creating section", error });
  }
});

// Get an event section by ID
const getEventSection = async (req, res) => {
  try {
    const section = await EventSectionModel.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }
    res.status(200).json(section);
  } catch (error) {
    res.status(500).json({ message: "Error fetching section", error });
  }
};
// Get an event section by ID
const getAnnuallyEventSections = async (req, res) => {
  const eventId = req.params.eventId;
  console.log("event id data is.....", eventId);
  try {
    const section = await EventSectionModel.find({ eventId: eventId });
    if (!section) {
      return res
        .status(404)
        .json({ message: "Section With this event not found" });
    }
    res.status(200).json(section);
  } catch (error) {
    res.status(500).json({ message: "Error fetching section", error });
  }
};

// Update an event section by ID
const updateEventSection = async (req, res) => {
  try {
    const updatedSection = await EventSectionModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedSection) {
      return res.status(404).json({ message: "Section not found" });
    }
    res.status(200).json(updatedSection);
  } catch (error) {
    res.status(500).json({ message: "Error updating section", error });
  }
};

module.exports = {
  createEventSection,
  getEventSection,
  updateEventSection,
  getAnnuallyEventSections,
};
