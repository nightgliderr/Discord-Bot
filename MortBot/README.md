# Mort-Discord-Bot <kbd>⚫ INACTIVE</kbd>
Mort Discord Bot is a character-driven social and entertainment Discord bot built with Node.js and discord.js. Inspired by the character Mort from Madagascar, the bot focuses on personality, interaction, and lightweight game-style mechanics rather than moderation.    
Mort maintains internal hunger and energy stats that decay over time, reacts to user commands and keywords, and becomes temporarily unresponsive if neglected. 

## Features
Stateful Character System  
- Hunger and energy start at 100%.  
- Stats decrease automatically at fixed intervals.  
- Warning messages trigger when Mort is starving or exhausted.  
- If both hunger and energy reach 0, Mort becomes temporarily unresponsive.  
- !feedmort restores hunger.  
- !napmort restores energy after a timed delay.  
  
## Commands  
- !mortinfo – Lists all available commands  
- !mortstatus – Displays hunger, energy, and current state  
- !feedmort [item] – Feeds Mort and restores hunger  
- !napmort – Puts Mort to sleep for 10 seconds  
- !mortscream – Triggers a scream response  
- !mortslap @user – Slaps a mentioned user   
- !strikepose – Sends a pose GIF  
- !mortcrashout – Sends crashout GIF  
- !quote – Returns a random Mort quote  
- !mortcompliment – Sends a compliment  
  
## Passive Message Triggers  
- Responds when users mention “King Julien”  
- Responds to certain keywords  
- Limits interaction when fully depleted
- Random events every 30 minutes
  
## Technical Overview  
- Node.js runtime  
- discord.js for Discord API interaction  
- dotenv for secure environment variable management  
- Event-driven architecture using messageCreate  
- In-memory state management  
- Timed stat decay using setInterval  
- Local media file attachments (GIF responses)  

Mort maintains a simple internal state object:  
```javascript
let mort = {  
  hunger: 100,  
  energy: 100,  
  isNapping: false,  
  hungerWarningSent: false,  
  energyWarningSent: false  
};
``` 

A recurring interval reduces hunger and energy over time. Flag variables prevent repeated warning spam. When both stats reach zero, Mort restricts most commands until revived.  

## Installation  

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a `.env` file:**
   ```env
   DISCORD_TOKEN=your_bot_token_here
   ```

3. **Run the bot:**
   ```bash
   node index.js
   ```

## Project Structure

```text
MortBot/
├── images/
├── index.js
├── package.json
└── .env
``` 
  
Learning Outcomes
This project demonstrates:  
- Working with Discord Gateway Intents  
- Asynchronous event handling  
- Designing a stateful system  
- Preventing repeated event spam with control flags  
- Secure environment variable management  
- Building interactive, personality-driven software    

Disclaimer  
This project is inspired by the character Mort from Madagascar. All character rights belong to DreamWorks. This is a non-commercial student project created for educational purposes.  
