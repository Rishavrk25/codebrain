import express from "express";
import 'dotenv/config';
import { main } from "./config/db.js";
import cookieParser from 'cookie-parser';
import { authRouter } from "./routes/userAuth.js";
import { redisClient } from "./config/redis.js";

const app = express();

app.use(express.json()); // Parse incoming JSON request bodies
app.use(cookieParser()); // Parses cookies from the Cookie header, populates req.cookies with an object containing cookie key-value pairs

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.use('/user', authRouter);

const InitializeConnection = async()=>{
  try{
    await Promise.all([main(), redisClient.connect()]);
    console.log("All connections initialized successfully.");
    app.listen(process.env.PORT, () => {
      console.log(`Server is listening on port ${process.env.PORT}`);
    });
  }
  catch(err){
    console.error("Error occurred while initializing connection:", err);
  }
}
InitializeConnection();
