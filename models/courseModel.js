const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        web_eng_text:{
            type:String,
            required:true,
        },
        web_hin_text:{
            type:String,
            required:true
        },
        web_eng_img:{
            public_id:{
                type:String,
                default:"this is a id of web eng img"
            },
            url:{
                type:String,
                default:"this is a Url of web eng img"
            }
            
        },
        web_hin_img:{
            public_id:{
                type:String,
                default:"this is a id of web hindi img"
            },
            url:{
                type:String,
                default:"this is a Url of web hindi img"
            }
        },
        web_eng_audio:{
            public_id:{
                type:String,
                default:"this is a id of web english audio"
            },
            url:{
                type:String,
                default:"this is a Url of web english audio"
            }
        },
        web_hin_audio:{
            public_id:{
                type:String,
                default:"this is a id of web hindi audio"
            },
            url:{
                type:String,
                default:"this is a Url of web hindi audio"
            }
        },
    }
)

module.exports = mongoose.model("Course", courseSchema)