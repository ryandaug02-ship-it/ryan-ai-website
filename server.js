import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

dotenv.config();
const app = express();
app.use(express.json({limit:"30kb"}));
app.use(cors({origin: process.env.ALLOWED_ORIGIN || false}));
app.use("/api/", rateLimit({windowMs:60_000,limit:20,standardHeaders:true,legacyHeaders:false}));

const client = process.env.OPENAI_API_KEY ? new OpenAI({apiKey:process.env.OPENAI_API_KEY}) : null;
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

const instructions = `You are Ryan AI, a helpful coding and cybersecurity assistant.
Help explain, write, and debug code. Never ask users to share passwords, one-time codes, backup codes, private keys, or API secrets.
For hacked-account situations, provide legitimate recovery guidance for accounts the user owns and direct them to official platform recovery channels. Never help bypass authentication, steal credentials, access someone else's account, or evade platform security.
For suspicious links, encourage safe handling; do not instruct users to visit or execute potentially malicious URLs. Be clear when advice needs verification.`;

app.get("/health",(_req,res)=>res.json({ok:true,service:"Ryan AI API"}));
app.post("/api/chat",async(req,res)=>{
  try{
    const {message,mode="general"}=req.body||{};
    if(typeof message!=="string" || !message.trim() || message.length>12000)
      return res.status(400).json({error:"Message must be 1–12000 characters."});
    if(!client) return res.status(503).json({error:"AI service is not configured. Add OPENAI_API_KEY on the server."});
    const response=await client.responses.create({
      model,
      instructions: instructions + `\nCurrent workspace: ${String(mode).slice(0,30)}.`,
      input: message.trim()
    });
    res.json({reply:response.output_text || "I couldn't generate a response."});
  }catch(err){
    console.error("Chat request failed:",err?.message||"unknown error");
    res.status(500).json({error:"Ryan AI couldn't complete that request. Please try again."});
  }
});
const port=Number(process.env.PORT||3000);
app.listen(port,()=>console.log(`Ryan AI API listening on ${port}`));
