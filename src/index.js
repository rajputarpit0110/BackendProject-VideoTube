// require('dotenv').config({path: './env'})

import dotenv from "dotenv"
import connectDB from "./db/index.js";
import {app} from "./app.js"

dotenv.config({
    path : './env'
})

connectDB()
.then(()=>{
    app.listen(process.env.PORT || 8000,()=>{
        console.log("App is listening to the port : ",process.env.PORT)
    })
})
.catch((err)=>{console.log("MongoDb connection error : ",err)})




















/*
First way to connect database but it is not industry way to connect

const app = express();

( async () => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        app.on("Express Error",(error)=>{
            console.log(error)
            throw error
        })

        app.listen(process.env.PORT, ()=>{
            console.log(`App is listening to the port ${process.env.PORT}`)
        })
        
    } catch (error) {
        console.log(`Error : ${error}`)
        throw error
    }
} )()


*/