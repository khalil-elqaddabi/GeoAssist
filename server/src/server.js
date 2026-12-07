import dotenv from "dotenv"
import app from "./app.js"
import connectDB from "./config/database.js"

dotenv.config()

const PORT = process.env.POR || 5000

const startServer = async () => {
    await connectDB()
}
app.listen(PORT, () => {
    console.log(`GeoAssist API is running on port ${PORT}`)
})
startServer()