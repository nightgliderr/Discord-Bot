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
const SLEEP_MS = 1100;
const FILER_TOKEN = process.env.FILER_TOKEN;

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

client.on("messageCreate", async (message) => {
    if (!message.content.startsWith("!purgeUser")) return;
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return console.log("Need to be administrator");

    console.log(`Starting Deep Purge for User: ${TARGET_USER_ID}`);
    const channels = await message.guild.channels.fetch();
    const textChannels = Array.from(channels.values()).filter(c => c.isTextBased() && !c.isThread())

    for(const channel of textChannels) {
        console.log(`>Entering Channel: #${channel.name}`);
        let lastMessageId = null;
        let totalDeletedInChannel = 0;

        while (true) {
            try {
                const options = { limit: 100 }; //rate limit
                if (lastMessageId) options.before = lastMessageId;

                const messages = await channel.messages.fetch(options);
                if (messages.size === 0) break;

                //Update tracker to oldest message in batch
                lastMessageId = messages.last().id;

                const batchDate = messages.last().createdAt.toDateString();
                console.log(`Scanning #${channel.name} around date: ${batchDate}`);

                const userMessages = messages.filter(m => m.author.id === TARGET_USER_ID);
                if (userMessages.size > 0) {

                    const fourteenDaysAgo = Date.now() - 14 * 24 * 60 * 60 * 1000
                    const recentMessages = userMessages.filter(m => m.createdTimestamp > fourteenDaysAgo)
                    const oldMessages = userMessages.filter(m => m.createdTimestamp <= fourteenDaysAgo)

                    if(recentMessages.size > 0) {
                        await channel.bulkDelete(recentMessages, true).catch("Bulk error: ", e.message)
                        totalDeletedInChannel += recentMessages.size
                        console.log(`Bulk deleted ${recentMessages.size} messages in ${channel.name}`)
                    }
                    for (const msg of oldMessages.values()) {
                        await msg.delete().catch(e => console.error("Single delete error: ", e.message))
                        totalDeletedInChannel++;
                        console.log(`[DELETE] #${channel.name} | Total: ${totalDeletedInChannel} | ID: ${msg.id}`);      
                        await sleep(SLEEP_MS);
                    }
                }
                await sleep(200)
            } catch (err) {
                console.error(`Error in #${channel.name}:`, err.message);
                break;
            }
        }
        console.log(`Finished #${channel.name}. Total deleted: ${totalDeletedInChannel}`);
    }
    console.log("FULL SERVER PURGE FOR USER COMPLETE");
});

client.login(FILER_TOKEN);