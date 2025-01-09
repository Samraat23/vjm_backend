const mongoose = require("mongoose");

const wallpaperSchema = new mongoose.Schema(
    {
        thumbnail_image:{
            type:String,
            default:"https://api.drarchikadidi.com/public/images/image-1731643357647-384507168.png"
        },
        payment_type:{
            type:String,
            enum:["paid", "free"]
        },
        category:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "category"
        },
        files:[
            {
                fileType:{
                    type:String,
                    enum:['jpg','png','pdf','webp']
                },
                path:{
                    type:String
                }
            }
        ]
    }
)

module.exports = mongoose.model("wallpaper",wallpaperSchema);