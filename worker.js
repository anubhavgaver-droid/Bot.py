import os
import asyncio
import threading
import uvicorn
from fastapi import FastAPI
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, CopyTextButton
from telegram.ext import Application, CommandHandler, ContextTypes

BOT_TOKEN = os.environ.get("BOT_TOKEN", "YOUR_BOT_TOKEN_HERE")

# --- Render Web Server (Port Binding) ---
web_app = FastAPI()

@web_app.get("/")
async def home():
    return {"status": "Bot is running!"}

def run_web_server():
    port = int(os.environ.get("PORT", 8080))
    uvicorn.run(web_app, host="0.0.0.0", port=port)

# --- Telegram Bot Handler ---
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    bot_username = context.bot.username
    referral_link = f"https://t.me/{bot_username}?start=ref_{user_id}"

    keyboard = InlineKeyboardMarkup([
        [
            InlineKeyboardButton(
                text="Copy Referral Link",
                copy_text=CopyTextButton(text=referral_link)
            )
        ]
    ])

    await update.message.reply_text(
        text="नीचे दिए गए बटन पर क्लिक करके अपना लिंक कॉपी करें 👇",
        reply_markup=keyboard
    )

def main():
    # Python 3.14+ के लिए MainThread पर event loop सेट करें
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    # बैकग्राउंड में FastAPI पोर्ट सर्वर चालू करें
    threading.Thread(target=run_web_server, daemon=True).start()

    # Telegram बॉट स्टार्ट करें
    app = Application.builder().token(BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.run_polling(drop_pending_updates=True)

if __name__ == "__main__":
    main()
