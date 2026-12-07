const { Telegraf, Markup } = require("telegraf");
const { BOT_TOKEN } = require("./config/env");
const { startHandler } = require("./handlers/start");
const { mainKeyboard, backKeyboard } = require("./keyboards/main.keyboard");
const {
  beginApplication,
  applicationHandler
} = require("./handlers/applications");

const bot = new Telegraf(BOT_TOKEN);

bot.start(startHandler);

bot.on("text", async (ctx, next) => {
  if (await applicationHandler(ctx)) return;
  return next();
});

bot.on("contact", async (ctx, next) => {
  if (await applicationHandler(ctx)) return;
  return next();
});

bot.hears("📚 Kurslar", async (ctx) => {
  try {
    const { getCourses } = require("./services/api.service");
    const result = await getCourses();
    const courses = result.data || [];

    if (!courses.length) {
      return ctx.reply(
        "📚 Hozircha kurslar mavjud emas.\n\nYangi kurslar tez orada qo‘shiladi.",
        backKeyboard()
      );
    }

    const text = courses.map((course, index) =>
      `${index + 1}. ${course.name}\n💰 ${course.price?.toLocaleString("uz-UZ") || "Narx belgilanmagan"} so‘m\n⏳ ${course.duration || "Belgilanmagan"}`
    ).join("\n\n");

    return ctx.reply(`📚 ALFRAGANUS ACADEMY KURSLARI\n\n${text}`, backKeyboard());
  } catch (error) {
    console.error(error.message);
    return ctx.reply("Kurslarni yuklashda xatolik yuz berdi.");
  }
});

bot.hears("👨‍🏫 O‘qituvchilar", async (ctx) => {
  try {
    const { getTeachers } = require("./services/api.service");
    const result = await getTeachers();
    const teachers = result.data || [];

    if (!teachers.length) {
      return ctx.reply("👨‍🏫 Hozircha o‘qituvchilar ro‘yxati mavjud emas.", backKeyboard());
    }

    const text = teachers.map((teacher, index) =>
      `${index + 1}. ${teacher.firstName} ${teacher.lastName}\n📚 ${teacher.subject}\n⭐ Tajriba: ${teacher.experience || 0} yil`
    ).join("\n\n");

    return ctx.reply(`👨‍🏫 O‘QITUVCHILAR\n\n${text}`, backKeyboard());
  } catch (error) {
    console.error(error.message);
    return ctx.reply("O‘qituvchilarni yuklashda xatolik yuz berdi.");
  }
});

bot.hears("📝 Kursga yozilish", (ctx) =>
  beginApplication(ctx, "enrollment")
);

bot.hears("🎁 Bepul sinov darsi", (ctx) =>
  beginApplication(ctx, "trial")
);

bot.hears("👤 Mening kabinetim", async (ctx) => {
  try {
    const { getMyApplications } = require("./services/api.service");
    const result = await getMyApplications(ctx.from.id);
    const applications = result.data || [];

    if (!applications.length) {
      return ctx.reply("👤 Sizda hozircha arizalar mavjud emas.", backKeyboard());
    }

    const text = applications.map((app, index) =>
      `${index + 1}. ${app.applicationType === "trial" ? "🎁 Sinov darsi" : "📝 Kursga yozilish"}\n📚 ${app.courseName || app.course?.name || "Kurs tanlanmagan"}\n📌 Holat: ${app.status}\n🗓 ${new Date(app.createdAt).toLocaleDateString("uz-UZ")}`
    ).join("\n\n");

    return ctx.reply(`👤 MENING ARIZALARIM\n\n${text}`, backKeyboard());
  } catch (error) {
    console.error(error.message);
    return ctx.reply("Kabinetni yuklashda xatolik yuz berdi.");
  }
});

bot.hears("⭐ Fikr-mulohazalar", (ctx) =>
  ctx.reply("⭐ Fikr-mulohaza tizimini keyingi bosqichda ulaymiz.", backKeyboard())
);

bot.hears("📰 Yangiliklar", (ctx) =>
  ctx.reply("📰 Hozircha yangiliklar mavjud emas.", backKeyboard())
);

bot.hears("📞 Aloqa", (ctx) =>
  ctx.reply("📞 ALFRAGANUS ACADEMY\n\nTelefon va manzil ma’lumotlari admin paneldan kiritiladi.", backKeyboard())
);

bot.hears("🌐 Tilni o‘zgartirish", (ctx) =>
  ctx.reply("🌐 Til tanlash bo‘limi keyingi bosqichda ishga tushadi.", Markup.keyboard([
    ["🇺🇿 O‘zbekcha", "🇷🇺 Русский"],
    ["🇬🇧 English"],
    ["🏠 Bosh menyu"]
  ]).resize())
);

bot.hears(["🇺🇿 O‘zbekcha", "🇷🇺 Русский", "🇬🇧 English"], (ctx) =>
  ctx.reply("Til tanlandi. Tarjima tizimi keyingi bosqichda ulanadi.", mainKeyboard())
);

bot.hears("🏠 Bosh menyu", (ctx) =>
  ctx.reply("🏠 Asosiy menyu:", mainKeyboard())
);

bot.catch((error) => {
  console.error("Telegram bot xatosi:", error);
});

bot.launch()
  .then(() => console.log("ALFRAGANUS ACADEMY BOT ishga tushdi"))
  .catch((error) => console.error("Bot ishga tushmadi:", error));

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
