const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        web_eng_title:{
            type:String,
            // required:[true, "Please Enter the Title"],
            default:"This is a title"
        },
        web_hin_title:{
            type:String,
            // required:[true, "Please Enter the Title"],
            default:'This is a hindi title'
        },
        web_eng_text:{
            type:String,
            required:[true, "Please Enter the English Text"],
            default:"this is text"
        },
        web_hin_text:{
            type:String,
            required:[true, "Please Enter the Hindi Text"],
            default:'this is hindi text'
        },
        web_eng_img:{
            type:String,
            default:"https://api.drarchikadidi.com/public/images/image-1731643357647-384507168.png"
        },
        web_hin_img:{
            type:String,
            default:"https://api.drarchikadidi.com/public/images/image-1731643357647-384507168.png"
        },
        web_eng_audio:{
            type:String,
            default:"this is a Url of web english audio"
        },
        web_hin_audio:{
            type:String,
            default:"this is a Url of web hindi audio"
        },
        active:{
            type:Boolean,
            default:false,
        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
        },
    },
    {
        timestamps:true,
    }
)

module.exports = mongoose.model("Course", courseSchema)