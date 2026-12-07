const { Markup } = require("telegraf");
const { createApplication } = require("../services/api.service");

const sessions = new Map();

function clearSession(id) {
  sessions.delete(id);
}

async function beginApplication(ctx, type) {
  const id = ctx.from.id;
  sessions.set(id, {
    step: "firstName",
    type,
    telegramId: String(id),
    telegramUsername: ctx.from.username || "",
    firstName: "",
    lastName: "",
    phone: "",
    courseName: "",
    message: ""
  });

  await ctx.reply(
    "📝 ARIZA TOPSHIRISH\n\nIsmingizni kiriting:",
    Markup.keyboard([["❌ Bekor qilish"]]).resize()
  );
}

async function applicationHandler(ctx) {
  const id = ctx.from.id;
  const session = sessions.get(id);

  if (!session) return false;

  const value = ctx.message?.text?.trim() || "";

  if (value === "❌ Bekor qilish") {
    clearSession(id);
    await ctx.reply("Ariza bekor qilindi.", Markup.removeKeyboard());
    return true;
  }

  if (!value) {
    await ctx.reply("Iltimos, matn ko‘rinishida javob yuboring.");
    return true;
  }

  if (session.step === "firstName") {
    if (value.length < 2 || value.length > 60) {
      await ctx.reply("Ismingizni to‘g‘ri kiriting.");
      return true;
    }
    session.firstName = value;
    session.step = "lastName";
    await ctx.reply("Familiyangizni kiriting:");
    return true;
  }

  if (session.step === "lastName") {
    if (value.length < 2 || value.length > 60) {
      await ctx.reply("Familiyangizni to‘g‘ri kiriting.");
      return true;
    }
    session.lastName = value;
    session.step = "phone";
    await ctx.reply(
      "Telefon raqamingizni yuboring:",
      Markup.keyboard([
        [Markup.button.contactRequest("📱 Telefon raqamni yuborish")]
      ]).resize()
    );
    return true;
  }

  if (session.step === "phone") {
    const phone = ctx.message.contact?.phone_number || value;
    if (!/^\+?[\d\s()-]{9,20}$/.test(phone)) {
      await ctx.reply("Telefon raqamini to‘g‘ri kiriting yoki tugma orqali yuboring.");
      return true;
    }
    session.phone = phone;
    session.step = "courseName";
    await ctx.reply(
      "Qaysi kursga yozilmoqchisiz? Kurs nomini kiriting:",
      Markup.keyboard([["Hozircha tanlamadim"], ["❌ Bekor qilish"]]).resize()
    );
    return true;
  }

  if (session.step === "courseName") {
    session.courseName = value === "Hozircha tanlamadim" ? "" : value;
    session.step = "message";
    await ctx.reply(
      "Qo‘shimcha izoh yoki savolingiz bormi?\n\nBo‘lmasa «Yo‘q» deb yozing:"
    );
    return true;
  }

  if (session.step === "message") {
    session.message = value === "Yo‘q" ? "" : value;
    session.step = "confirm";

    await ctx.reply(
      "📋 ARIZANGIZNI TEKSHIRING\n\n" +
      `👤 Ism: ${session.firstName} ${session.lastName}\n` +
      `📞 Telefon: ${session.phone}\n` +
      `📚 Kurs: ${session.courseName || "Hozircha tanlanmagan"}\n` +
      `💬 Izoh: ${session.message || "Yo‘q"}\n\n` +
      "Arizani yuborasizmi?",
      Markup.keyboard([
        ["✅ Arizani yuborish"],
        ["❌ Bekor qilish"]
      ]).resize()
    );
    return true;
  }

  if (session.step === "confirm") {
    if (value !== "✅ Arizani yuborish") {
      await ctx.reply("Quyidagi tugmalardan birini tanlang.");
      return true;
    }

    try {
      await ctx.reply("⏳ Arizangiz yuborilmoqda...");

      const result = await createApplication({
        firstName: session.firstName,
        lastName: session.lastName,
        phone: session.phone,
        courseName: session.courseName,
        message: session.message,
        applicationType: session.type,
        telegramId: session.telegramId,
        telegramUsername: session.telegramUsername
      });

      clearSession(id);

      await ctx.reply(
        `✅ Arizangiz muvaffaqiyatli qabul qilindi!\n\n` +
        `🧾 Ariza ID: ${result.data.id}\n` +
        "📌 Administratorlarimiz tez orada siz bilan bog‘lanadi.",
        Markup.removeKeyboard()
      );
    } catch (error) {
      console.error("Ariza yuborish xatosi:", error.response?.data || error.message);
      await ctx.reply(
        "❌ Arizani yuborishda xatolik yuz berdi. Ma’lumotlaringiz saqlanmadi. Iltimos, qayta urinib ko‘ring yoki keyinroq murojaat qiling.",
        Markup.removeKeyboard()
      );
      clearSession(id);
    }
    return true;
  }

  return true;
}

module.exports = { beginApplication, applicationHandler };
