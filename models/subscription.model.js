import mongoose,{schema} from "mongoose"

const subcriptionsSchema = new Schema({
    subcriber:{
        type:Schema.Types.ObjectId, //one who os subcribing
        ref: "User"

    },

    channel:{
        type:Schema.Types.ObjectId, // one who is subcribing
        ref: "User"
    }


},{timestamps:true})


export const Subscription = mongoose.model("Subcription",subcriptionSchema)
    
   
  
 
 
    
        
    