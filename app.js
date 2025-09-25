import express from "express";
import bodyParser from "body-parser";
import passport from "passport";
import session from "express-session";
import dotenv from "dotenv";
import fs from "fs";
import https from "https";
import { SpeechClient } from "@google-cloud/speech";
import path from "path";


import db from "./config/db.js";
import "./config/passport.js";
import diaryRoutes from "./routes/diaryRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const sslOptions = {
    key:  fs.readFileSync("./ssl/key.pem"),
    cert: fs.readFileSync("./ssl/cert.pem"),
  };

dotenv.config();
const app = express();
const HTTPS_PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, 
      },
  })
);

app.get("/", (req, res) => {
    res.render("home.ejs");
  });


app.use(passport.initialize());
app.use(passport.session());


app.use("/", authRoutes);
app.use("/", diaryRoutes);

app.use(bodyParser.json({ limit: '10mb' }));

const client= new SpeechClient({
  keyFilename: './sa_speech.json'
});


app.post('/transcribe', async (req, res) => {
  const base64Audio = req.body.audio;     
  if (!base64Audio) return res.status(400).json({ error: 'No audio provided' });

  const request = {
    audio: { content: base64Audio },      
    config: {
      encoding: 'WEBM_OPUS',
      sampleRateHertz: 48000,
      languageCode: 'lt-LT',
    },
  };

  try {
    const [response] = await client.recognize(request);
    const transcription = response.results
      .map(r => r.alternatives[0].transcript)
      .join('\n');
    res.json({ transcription });
  } catch (err) {
    console.error('Speech error:', err);
    res.status(500).send('Speech recognition failed');
  }
});

https
  .createServer(sslOptions, app)
  .listen(HTTPS_PORT, () => {
    console.log(`Server running at https://localhost:${HTTPS_PORT}`);
  });