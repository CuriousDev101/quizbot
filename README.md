# Telegram Quiz Bot

A simple Telegram bot that asks multiple-choice quiz questions. You pick a topic
(TypeScript or General), then answer one question at a time. At the end you get
your score.

## What you need

- [Node.js](https://nodejs.org) version 20 or newer (check with `node -v`)
- a Telegram account and a bot from [@BotFather](https://t.me/BotFather)

## Setup

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Get a bot token from [@BotFather](https://t.me/BotFather) (`/newbot`).

3. Create a file named `.env` in this folder with:

   ```
   BOT_TOKEN=your_token_here
   ```

4. Start the bot:

   ```bash
   npm start
   ```

   For automatic restarts while you edit files, use `npm run dev`.

## How to use it

1. Open Telegram and find your bot.
2. Send `/start` to see a greeting.
3. Send `/quiz` and choose a topic with the buttons.
4. Tap an answer button. You will see whether it was correct.
5. Send `/stop` to quit, or `/quiz` to play again.

## Files

| File | What it does |
| --- | --- |
| `index.js` | Starts an Express web server and connects the bot to Telegram |
| `bot.js` | The bot logic: commands, quizzes, scoring |
| `questions.json` | The quiz topics and questions |
| `.env` | Holds your bot token (never share this file) |

## Add your own questions

Open `questions.json`. Each topic has a list of questions. For each question:

- `question` is the text shown to the user
- `options` is a list of answers
- `answer` is the position of the correct answer, starting from `0`

Example:

```json
"General": [
  {
    "question": "How many minutes are in 2 hours?",
    "options": ["100", "120", "200"],
    "answer": 1
  }
]
```

After editing, restart the bot.

## Deploy it (webhook)

This bot works with Telegram **webhooks**, so Telegram sends updates to a public
HTTPS URL you give it. You need a server that is running and reachable from the
internet (vercel).

1. **Put the bot on a host.** Set the environment variable `BOT_TOKEN` on the
   host (do not upload your local `.env`)

2. **Register the webhook** with Telegram. Replace `<TOKEN>` with your bot token
   and `<YOUR-APP-URL>` with your host's HTTPS address (no `/webhook` in the
   URL below, the path is added by the command):

   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<YOUR-APP-URL>/webhook&drop_pending_updates=true"
   ```

   `drop_pending_updates=true` throws away old messages that were queued before
   the webhook was set. Remove it if you do not want that.

   The URL must be `https://` and publicly reachable. `localhost` will not work.

4. **Check the webhook:**

   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
   ```

   Look at `url` (it should match yours), `last_error_message` (empty is good),
   and `pending_update_count` (should go to 0).

5. **Check the token works:**

   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/getMe"
   ```

   This returns your bot's info if the token is valid.

6. **If setting the webhook fails:**
   - `Conflict: can't use webhook in the future` or similar: another webhook may
     already be set. Clear it with
     `curl "https://api.telegram.org/bot<TOKEN>/deleteWebhook"`.
   - The server must be running and reply quickly, otherwise Telegram will retry.
   - The path must be `/webhook`, because that is where `index.js` mounts the
     webhook handler.

## Notes

- This bot uses a webhook, so it needs a public HTTPS URL to run in production.
- Keep your `BOT_TOKEN` private. It appears inside the webhook URLs above, so do
  not post those URLs publicly. If it leaks, reset it in @BotFather.
