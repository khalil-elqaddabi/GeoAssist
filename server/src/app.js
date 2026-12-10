import express from "express"
import cors from "cors"
import authRoutes from "./routes/authRoutes.js";
import errorMiddleware from "./middlewares/errorMiddleware.js";
import secteurRoutes from "./routes/secteurRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";


const app = express() 
app.use(cors({
    origin:"http://localhost:5173",
    methods:["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders:["Content-Type", "Authorization"]
}))


app.use(express.json());


app.get("/", (req, res) => {
    res.status(200).json({
        message : "welcome",
    })
})

app.use("/api/auth", authRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/sites", siteRoutes);
app.use(errorMiddleware);


export default app