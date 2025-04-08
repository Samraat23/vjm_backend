const mongoose = require("mongoose");
const { languageSchema } = require("../../../../utils/schema");

const competitionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, "Name field is required"],
    },
    sequence: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: false,
    },
    title: languageSchema,
    desciption: languageSchema,
    mainSection: {
      icon: {
        type: String,
        default: "",
      },
      title:languageSchema,
      serialNo: {
        type: Number,
        default: 0,
      },
      competitonTitle: languageSchema,
      competitonDesciption: languageSchema,
      topic: languageSchema,
      topicDesciption: languageSchema,
      buttonText:languageSchema,
      link:{
        type:String,
      },
      buttonTextColor:{
        type:String,
        default:"#f5f5f5"
      },
      buttonBgColor:{
        type:String,
      },
      competitionImage:{
        type:String
      }

    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SpecialEvent",
    },
  },
  {
    timestamps: true,
  }
);

const specialCompetitionModel =
  mongoose.models.specialCompetitionModel ||
  mongoose.model(
    "specialCompetitionModel",
    competitionSchema,
    "special_competition_event_list"
  );

module.exports = { specialCompetitionModel };
