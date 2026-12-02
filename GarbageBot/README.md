# GarbageBot <kbd>🟢 ACTIVE (24/7)</kbd>

A high-performance, parallelized Discord moderation utility bot built with `discord.js` v14. GarbageBot is designed to execute deep, server-wide message purges targeting specific users, efficiently bypassing the standard Discord 14-day bulk-delete limitation.

> **Deployment Status:** Currently hosted and running 24/7 via **Discloud**.

## Features

* **Deep Server Purging:** Scans all accessible text channels in a guild to remove history from a targeted user.
* **Parallel Channel Processing:** Processes multiple channels concurrently (default: 3) to dramatically reduce execution time.
* **Dynamic Targeting:** Automatically detects the target user via an `@mention` in the command.
* **Smart Rate-Limit Management:** Automatically switches between `bulkDelete` (for messages under 14 days old) and rapid-fire parallelized single deletions (for messages over 14 days old), complete with anti-abuse pausing buffers.
* **Permission Safeguards:** Restricts execution exclusively to Server Administrators and automatically skips channels where the bot lacks proper reading/managing access.

## Repository Structure
```text
DiscordBots/ (Root)
├── .gitignore
├── MortBot/
└── GarbageBot/
    ├── main.js
    ├── package.json
    ├── .env.example
    └── README.md

```

## Setup and Installation

### 1. Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v16.11.0 or higher) installed on your system.

### 2. Install Dependencies

Navigate into the GarbageBot directory and install the required npm packages:

```bash
cd GarbageBot
npm install

```

### 3. Environment Configuration

Create a `.env` file inside the GarbageBot directory based on the provided `.env.example`:

```text
BOT_TOKEN=your_discord_bot_token_here

```

## Discord Bot Token and Permissions

To function correctly, your bot application must be configured with specific intents and permissions in the Discord Developer Portal:

### Privileged Gateway Intents

You must enable the following toggles under the **Bot** tab:

* **Presence Intent**
* **Server Members Intent**
* **Message Content Intent**

### Required OAuth2 Bot Permissions

When inviting the bot to your server, it requires an Invite Link generated with the following permissions:

* `View Channels`
* `Read Message History`
* `Manage Messages`

### Command Execution

With the bot active in your server, a **Server Administrator** can trigger a full purge in any text channel by running:

```text
!purgeUser @username
```

## Local startup (Optional)

If self-hosting locally rather than using the active Discloud deployment,

```bash
npm start

```

### System Logs

The console will display real-time progress as it concurrently fetches histories and executes batches:

```text
Starting Deep Purge for User: xxxxxxxxxx
> Entering Channel: #general
> Entering Channel: #lounge
Scanning #general around date: Mon Jun 08 2026
Bulk deleted 14 messages in #general
[DELETE] #lounge | Total: 1 | ID: xxxxxxxx
Finished #general. Total deleted: 14

```
