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
const BOT_TOKEN = process.env.BOT_TOKEN;
const CONCURRENT_CHANNELS = 3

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


    const validChannels = textChannels.filter(channel => {
        const botPermissions = channel.permissionsFor(message.guild.members.me);
        return botPermissions && botPermissions.has([
            PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages
        ])
    })

    for (let i = 0; i < validChannels.length; i += CONCURRENT_CHANNELS) {
        const chunk = validChannels.slice(i, i + CONCURRENT_CHANNELS);

        await Promise.all(chunk.map(channel => purgeChannel(channel, TARGET_USER_ID)));
    }
    console.log("FULL SERVER PURGE FOR USER COMPLETE");
})

async function purgeChannel(channel, targetUserId){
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

            const userMessages = messages.filter(m => m.author.id === targetUserId);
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
                if (oldMessages.size > 0) {
                    const deletePromises = []
                
                    for (const msg of oldMessages.values()) {
                        const p = msg.delete()
                            .then(() => { totalDeletedInChannel++; })
                            .catch(e => console.error(`[ERROR] Single delete error in #${channel.name}: `, e.message));
                        
                        deletePromises.push(p);

                        //prevent abuse limits
                        if (deletePromises.length % 5 === 0) {      
                            await sleep(SLEEP_MS);
                        }
                    }
                    await Promise.all(deletePromises)
                    console.log(`[PROGRESS] #${channel.name} | Total deleted so far: ${totalDeletedInChannel}`)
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

client.login(BOT_TOKEN);

process.on('unhandledRejection', (error) => {
    console.error('Unhandled promise rejection:', error);
});
