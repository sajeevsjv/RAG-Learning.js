import mongoose from 'mongoose'
import dns from "node:dns"


dns.setServers(["8.8.8.8","8.8.4.4"])

const mongoConnect = async () => {

    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("MONGODB CONNECTED!")


    }
    catch (err) {
        console.error("db connection err :", err)
        throw err // stop startup instead of letting queries buffer and time out
    }


}

export default mongoConnect;