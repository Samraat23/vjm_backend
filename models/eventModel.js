const mongoose= require("mongoose")

const eventsSchema = new mongoose.Schema({
    title:{
        type:String,
    },
    status:{
        type:Boolean,
        default:true,
    },
    shortdescription:{
        type:String
    },
    eventType:{
        type:String,
        enum:["online", "Offline"]
    },
    start_Date:{
      type:Date,
      default:Date.now(),  
    },
    end_Date:{
        type:Date,
        default:Date.now(),
    },
    createdAt:{
        type:Date,
        default:Date.now(),
    },
    isPaid:{
        type:Boolean,
        default:false,
    },
    image:{
        type:String,
        default:"Image....",
    }
})


const userDataSchema = new mongoose.Schema({
    name:String,
    email:String,
    address:String,
    phoneNo:String,
    country:String,
    state:String,
    city:String,
    pinCode:String,
    panNo:String,
    amount:{
        type:Number,
        default:0,
    },
    dob:{
        type:Date,
        default:Date.now(),
    },
    gender:{
        type:String,
        enum:["m","f","Other"]
    }
})


module.exports = {
    Events:mongoose.model("Events",eventsSchema),
    UserData:mongoose.model("UserData", userDataSchema),
};