const { Markup } = require("telegraf");

const mainKeyboard = () =>
  Markup.keyboard([
    ["📚 Kurslar", "👨‍🏫 O‘qituvchilar"],
    ["📝 Kursga yozilish", "🎁 Bepul sinov darsi"],
    ["⭐ Fikr-mulohazalar", "📰 Yangiliklar"],
    ["👤 Mening kabinetim", "📞 Aloqa"],
    ["🌐 Tilni o‘zgartirish"]
  ]).resize();

const backKeyboard = () =>
  Markup.keyboard([["🏠 Bosh menyu"]]).resize();

module.exports = { mainKeyboard, backKeyboard };
