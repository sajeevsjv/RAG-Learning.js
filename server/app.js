import "dotenv/config";
import express from 'express'
import mongoConnect from "./db/mongoConnect.js";
import { saveChunks } from "./services/savingChunks.js";
import messageRouter from "./routes/messageRoutes.js"

const PORT = process.env.PORT || 3000

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    return res.send("its ready to fire!")
})



const startServer = async () => {
    try {

        await mongoConnect();

        


        app.use(messageRouter);

        app.listen(PORT, () => {
            console.log(`server live at http://localhost:${PORT}`)
        })

    }
    catch (err) {
        console.error("SERVER ERR :", err)
    }
}

startServer();
