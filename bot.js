import { Bot, InlineKeyboard } from "grammy";
import { createConversation, conversations } from "@grammyjs/conversations";
import quizzes from "./questions.json" with { type: "json" };
import "dotenv/config";

const BOT_TOKEN = process.env.BOT_TOKEN;

if (!BOT_TOKEN)
  throw new Error("BOT_TOKEN is missing. Add it to your .env file.");

export const bot = new Bot(BOT_TOKEN);

async function quiz(conversation, ctx, topic) {
  const questions = quizzes[topic] ?? [];
  let score = 0;

  for (const [number, q] of questions.entries()) {
    const keyboard = new InlineKeyboard();
    const choices = q.options.map((_, i) => `answer:${number}:${i}`);
    q.options.forEach((option, i) =>
      keyboard.text(option, `answer:${number}:${i}`).row(),
    );

    await ctx.reply(
      `${topic} ${number + 1}/${questions.length}\n\n${q.question}`,
      {
        reply_markup: keyboard,
      },
    );

    const click = await conversation.waitForCallbackQuery(choices, {
      otherwise: (other) =>
        other.reply("Tap one of the buttons, or send /stop."),
    });

    const picked = Number(click.callbackQuery.data.split(":")[2]);
    const correct = picked === q.answer;
    if (correct) score++;

    await click.answerCallbackQuery();
    await click.editMessageText(
      `${q.question}\n\nYou chose: ${q.options[picked]}\n` +
      (correct ? "✅ Correct!" : `❌ Correct answer: ${q.options[q.answer]}`),
    );
  }

  await ctx.reply(
    `Finished! Score: ${score}/${questions.length}\nPlay again: /quiz`,
  );
}

bot.use(conversations());

bot.command("stop", async (ctx) => {
  await ctx.conversation.exitAll();
  await ctx.reply("quiz stopped, send /quiz to start again");
});

bot.use(createConversation(quiz));

bot.command("start", async (ctx) => await ctx.reply("Hi! Send /quiz to play."));

bot.command("quiz", async (ctx) => {
  const keyboard = new InlineKeyboard();

  for (const topic of Object.keys(quizzes)) {
    keyboard.text(topic, `topic: ${topic}`).row();
  }

  await ctx.reply("Choose a topic:", { reply_markup: keyboard });
});

bot.callbackQuery(/^topic:(.+)$/, async (ctx) => {
  await ctx.answerCallbackQuery();

  await ctx.conversation.enter("quiz", ctx.match[1].trim());
});
