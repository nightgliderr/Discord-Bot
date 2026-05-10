require('dotenv').config();
const { Client, GatewayIntentBits, Partials, PermissionFlagsBits } = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Message, Partials.Channel]
});

const TARGET_USER_ID = "user id here";
const SLEEP_MS = 1100; // Slightly over 1s to stay safely under the delete limit
const FILER_TOKEN = process.env.FILER_TOKEN;

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

client.on("messageCreate", async (message) => {
    if (!message.content.startsWith("!purgeUser")) return;
    
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return console.log("Need to be administrator");
    }

    console.log(`Starting Deep Purge for User: ${TARGET_USER_ID}`);
    const channels = await message.guild.channels.fetch();

    for (const [channelId, channel] of channels) {
        if (!channel.isTextBased() || channel.isThread()) continue;

        console.log(`>Entering Channel: #${channel.name}`);
        let lastMessageId = null;
        let totalDeletedInChannel = 0;

        while (true) {
            try {
                //100 messages at a time
                const options = { limit: 100 };
                if (lastMessageId) options.before = lastMessageId;

                const messages = await channel.messages.fetch(options);
                if (messages.size === 0) break;

                //Update tracker to oldest message in batch
                lastMessageId = messages.last().id;

                const batchDate = messages.last().createdAt.toDateString();
                console.log(`Scanning #${channel.name} around date: ${batchDate}`);

                const userMessages = messages.filter(m => m.author.id === TARGET_USER_ID);

                for (const msg of userMessages.values()) {
                    try {
                        await msg.delete();
                        totalDeletedInChannel++;
                        console.log(`[DELETE] #${channel.name} | Total: ${totalDeletedInChannel} | ID: ${msg.id}`);
                        
                        //sleep to prevent rate limit
                        await sleep(SLEEP_MS);
                    } catch (e) {
                        if (e.code === 429) {
                            console.log("RATE LIMITED. Sleeping for 5 seconds...");
                            await sleep(5000);
                        } else {
                            console.error("Delete error:", e.message);
                        }
                    }
                }
            } catch (err) {
                console.error(`Fetch error in #${channel.name}:`, err.message);
                // Wait instead of giving up on channel
                await sleep(5000); 
                continue;
            }
        }
        console.log(`Finished #${channel.name}. Total deleted: ${totalDeletedInChannel}`);
    }
    console.log("FULL SERVER PURGE COMPLETE");
});

client.login(FILER_TOKEN);