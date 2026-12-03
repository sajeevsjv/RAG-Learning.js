import express from 'express'
import { sendQuery } from '../controllers.js/messageController.jsr'

const router = express.Router()


router.post("/add", sendQuery);


export default router;