const mongoose = require("mongoose");

const awsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please Provide a Valid Name"],
    },
    image: {
        type: String,
    }
})

const AWSModel = mongoose.models.awsmodels || mongoose.model("awsmodels", awsSchema);
module.exports = AWSModel;