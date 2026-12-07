require("dotenv").config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const API_URL = process.env.API_URL || "http://localhost:4001";

if (!BOT_TOKEN) {
  throw new Error("BOT_TOKEN .env faylida sozlanmagan");
}

module.exports = { BOT_TOKEN, API_URL };
