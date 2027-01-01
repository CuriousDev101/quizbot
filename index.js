import express from "express";
import { webhookCallback } from "grammy";
import { bot } from "./bot.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Telegram bot is running!",
  });
});

app.use("/webhook", webhookCallback(bot, "express"));

export default app;
