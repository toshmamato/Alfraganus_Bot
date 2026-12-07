const { mainKeyboard } = require("../keyboards/main.keyboard");

async function startHandler(ctx) {
  const firstName = ctx.from.first_name || "O‘quvchi";

  await ctx.reply(
    `Assalomu alaykum, ${firstName}! 👋\n\nALFRAGANUS ACADEMY rasmiy botiga xush kelibsiz!\n\nBu yerda kurslar, o‘qituvchilar va ta’lim imkoniyatlari bilan tanishishingiz mumkin.`,
    mainKeyboard()
  );
}

module.exports = { startHandler };
