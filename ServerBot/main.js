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
const SLEEP_MS = 1100;
const FILER_TOKEN = process.env.FILER_TOKEN;

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

client.on("messageCreate", async (message) => {
    if (!message.content.startsWith("!purgeUser")) return;
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator))     
        return console.log("User is not an administrator");

    const targetUser = message.mentions.users.first()

    if(!targetUser) {
        return message.reply("Error: Please mention a user to purge. Example: `!purgeUser @username`")
    }

    const TARGET_USER_ID = targetUser.id
    
    console.log(`Starting Deep Purge for User: ${TARGET_USER_ID}`);
    const channels = await message.guild.channels.fetch();
    const textChannels = Array.from(channels.values()).filter(c => c.isTextBased() && !c.isThread())

    for(const channel of textChannels) {
        const botPermissions = channel.permissionsFor(message.guild.members.me);
        if (!botPermissions.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages])) {
            console.log(`> Skipping Channel: #${channel.name} (Missing Bot Permissions)`);
            continue;
        }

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

                    //bulk delete
                    if(recentMessages.size > 0) {
                        await channel.bulkDelete(recentMessages, true).then(deleted => {
                            totalDeletedInChannel += deleted.size
                            console.log(`Bulk deleted ${deleted.size} messages in ${channel.name}`)
                        })
                        .catch(e => console.error(`Bulk Error in ${channel.name}: `, e.message))
                    }
                    //individual 
                    for (const msg of oldMessages.values()) {
                        await msg.delete().catch(e => console.error("Single delete error: ", e.message))
                        totalDeletedInChannel++;
                        console.log(`[DELETE] #${channel.name} | Total: ${totalDeletedInChannel} | ID: ${msg.id}`);      
                        await sleep(SLEEP_MS);
                    }
                }

                if(messages.size < 100) break;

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