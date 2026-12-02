# DiscordBots Multi-Bot Workspace

This repository contains separate, specialized Discord bot applications managed as sub-projects within a single unified workspace.

## Deployment Status

| Bot | Status | Hosting | Primary Role |
| :--- | :--- | :--- | :--- |
| **GarbageBot** | <kbd>🟢 ACTIVE (24/7)</kbd> | Discloud | Server moderation & deep message purging |
| **MortBot** | <kbd>⚫ INACTIVE</kbd> | Local Only | Virtual pet simulator |

## Repository Layout

```text
DiscordBots/ (Root Directory)
├── .gitignore          (Global ignore rules for credentials and node_modules)
├── .env.example        (Template for global or cross-bot environment variables)
├── README.md           (This workspace overview file)
├── MortBot/            (Virtual pet simulator application)
└── GarbageBot/          (High-performance parallelized server moderation utility)

```

## Contained Applications

### GarbageBot <kbd>🟢 ACTIVE (24/7)</kbd>

A high-performance moderation utility focused on server administration. Its core feature is a deep, parallelized server-wide message purge designed to target specific users and clean up message histories while bypassing Discord's 14-day bulk-deletion restriction.

* **Documentation:** See [`GarbageBot/README.md`](./GarbageBot/README.md) for commands, required permissions, and setup details.

### MortBot

An interactive virtual pet simulator based on Mort. This application features a real-time state engine tracking physical statistics alongside dynamic messaging and automated background events.
* **Documentation:** See [`MortBot/README.md`](./MortBot/README.md) for commands, mechanics, and setup details.

## System Commands

### GarbageBot Command Registry

* `!purgeUser @username` - Deep scans text channels concurrently to execute combined bulk and single deletions on target histories.

### MortBot Command Registry

* `!mortinfo` - Displays the core command indexing list.
* see README in MortBot folder for more details

## Getting Started

Because each bot functions as an isolated Node.js application, configurations and dependencies are handled independently inside their respective directories.

### 1. Requirements

* Node.js (v16.11.0 or higher) installed globally.
* NPM (comes packaged with Node.js).

### 2. General Setup Flow

To run any bot contained in this workspace, follow the standard localized lifecycle:

1. **Prerequisites:** Ensure [Node.js](https://nodejs.org) (v16.11.0 or higher) and NPM are installed.
2. **Change into the target application directory:**
```bash
cd <BotDirectory>

```


3. **Install the necessary localized node modules:**
```bash
npm install

```
4. **Configure environment variables:** Copy `.env.example` to `.env` and fill in the required credentials listed in that bot's individual `README.md`.
  
5. **Run the bot:**
   ```bash
   npm start
   ```
```

## Security Best Practices

The root directory contains a global `.gitignore` file designed to protect the repository from accidental data leaks.

Always ensure that `.env` files and `node_modules/` directories remain untracked. Never commit live production tokens, client secrets, or private configurations to GitHub. If a token is leaked, rotate the credential immediately via the Discord Developer Portal.
