import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        // console.log(`${process.env.MONGODB_URI}/?appName=${DB_NAME}`)
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`\n MongoDB connected !! DB HOST : ${connectionInstance.connection.host}`)      
                                                                                // iss connectionInstance
                                                                                // ko console karake dekho
                                                                                // bhut knowledge milegi
                                                        // mongoose.connect ek object return krta hai

    } catch (error) {
        console.log("MongoDB connection error ",error)
        process.exit(1)         // read about process
    }
}


export default connectDB