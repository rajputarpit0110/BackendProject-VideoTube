import cors from "cors"
import cookieParser from "cookie-parser"

import express from "express"

const app = express()

app.use(cors({
    origin:process.env.CORS_ORIGIN,
    credentials : true
}))

app.use(express.json({limit:"16kb"}))   //pehle express parse nhi krr paata tha json data tbb body-parser
                                        // use hota tha
                                        // here we can give limit , ki isse jaada data eksath naa allow 
                                        // kre, to protect from crashing
                                        // abb body-parser default hai in express
                                        // ek multer bhi hota hai similar

app.use(express.urlencoded({
    extended:true,                  // extended true - isse ham url me object k andar object pass krr skte hai
                                    // kam hi use hota hai
    limit:"16kb"            // ye limit de rakhi hai ki isse jaada data naa accept kre
}))

app.use(express.static("public"))   // static files serve krne k liye

app.use(cookieParser())         // to set or control the cookies of user's browser with the help of server



// routes import
import userRouter from './routes/user.routes.js'     // yahi import krte hai generally (industry code me)





// routes declaration
app.use("/api/v1/users", userRouter)       // agar routes alag likhi hai aur controllers alag to ham app.get
                                    // se route handle nhi krte (nhi krr skte) , ham middleware ki help
                                    // se route handle krte hai 
                                    // yahi industry prctice hai ham middlewares se route hanldle krte hai
                                    // ye middleware userRouter ko control paas krdega
// industrial api aisi hoti hai - http://localhost:8000/api/v1/users/register
// agar ye socho ki request kispe jaayegi /users pe ya /register pe kyuki user.routes.js me /register
// likh rakha hai - to request jaayegi /users/register prr , agar waha ek aur route define krdoge suppose
// login then - for login api-request be like - /users/login





export {app}