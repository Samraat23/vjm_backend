const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        web_eng_title:{
            type:String,
            default:"This is a title"
        },
        web_eng_text:{
            type:String,
            default:"This is a English text"
        },
        web_eng_img:{
            type:String,
            default:"https://api.drarchikadidi.com/public/images/image-1731643357647-384507168.png"
        },
        web_eng_audio:{
            type:String,
            default:"this is a Url of web english audio"
        },

        
        web_hin_title:{
            type:String,
            default:'This is a hindi title'
        },
        web_hin_text:{
            type:String,
            default:'this is a Hindi Text'
        },
        web_hin_img:{
            type:String,
            default:"https://api.drarchikadidi.com/public/images/image-1731643357647-384507168.png"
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
module.exports = mongoose.model("Course", courseSchema);