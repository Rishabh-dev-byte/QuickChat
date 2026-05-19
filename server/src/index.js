import connectDB from "./db/index.js";
import dotenv from "dotenv"
import app, { server } from "./app.js"

dotenv.config({ path:'./.env'})// It loads environment variables from your .env file into process.env

connectDB().then(()=>{
    server.listen(process.env.PORT,()=>{
        console.log(`server is running on port ${process.env.PORT}`)
    })
})

.catch((error)=>{
    console.log("mongoDB connection failed",error)
})