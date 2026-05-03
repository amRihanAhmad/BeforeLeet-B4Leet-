const express = require('express')
const app = express();
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const main =  require('./config/db')
const cookieParser =  require('cookie-parser');
const authRouter = require("./routes/userAuth");
const redisClient = require('./config/redis');
const problemRouter = require("./routes/problemCreator");
const submitRouter = require("./routes/submit")
const aiRouter = require("./routes/aiChatting")
const videoRouter = require("./routes/videoCreator");
const cors = require('cors')

// CORS configuration - handles preflight requests properly
const corsOptions = {
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser());

app.use('/user',authRouter);
app.use('/problem',problemRouter);
app.use('/submission',submitRouter);
app.use('/ai',aiRouter);
app.use("/video",videoRouter);


const InitalizeConnection = async ()=>{
    try{
        console.log("Starting server initialization...");

        await Promise.all([main(),redisClient.connect()]);
        console.log("DB and Redis Connected Successfully");

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, ()=>{
            console.log(`Server listening at http://localhost:${PORT}`);
            console.log("CORS enabled for: http://localhost:5173");
        })

    }
    catch(err){
        console.error("Failed to initialize server:", err);
        process.exit(1);
    }
}


InitalizeConnection();

