require('dotenv').config();

const { Client, GatewayIntentBits, ChannelType } = require('discord.js');
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

const token = process.env.DISCORD_TOKEN;
const TARGET_CHANNEL_ID = '1472046293504360510';

let mort = {
    hunger: 100,
    energy: 100,
    isNapping: false,
    hungerWarningSent: false, // Prevent spam
    energyWarningSent: false
};

client.once('ready', () => {
    console.log('Mort is online!');
    decreaseStats();
});

const decreaseStats = () => {
    setInterval(() => {
        if (!mort.isNapping) {
            mort.hunger -= 2;
            mort.energy -= 2;
        }

        if (mort.hunger < 0) mort.hunger = 0;
        if (mort.energy < 0) mort.energy = 0;

        // Reset warning flags if he is fed/rested
        if (mort.hunger > 0) mort.hungerWarningSent = false;
        if (mort.energy > 0) mort.energyWarningSent = false;

        const channel = client.channels.cache.get(TARGET_CHANNEL_ID);
        if (!channel) return;

        // Notify once when starving
        if (mort.hunger === 0 && !mort.hungerWarningSent) {
            channel.send(`Mort is starving! "Feed me shiny things!"`);
            mort.hungerWarningSent = true;
        }

        // Notify once when exhausted
        if (mort.energy === 0 && !mort.energyWarningSent) {
            channel.send(`Mort is exhausted! "I need a nap!"`);
            mort.energyWarningSent = true;
        }

    }, 60000); // 600 seconds
};

setInterval(() => {
    const randomEvents = [
        "Mort tried to eat a shiny rock, but it was too hard. Now he's crying.",
        "Mort tried to organize a party, but no one showed up. He was sad... for about 2 seconds.",
        "Mort just found a new shiny thing! But it's... a potato.",
        "Mort decided to take a nap... in the middle of a stampede. He didn't seem to mind.",
        "Mort tried to talk to a tree today. The tree was very rude. Mort is now upset.",
        "Mort got into a staring contest with a rock. He lost. Mort's self-esteem is fragile.",
        "Mort tried to solve a puzzle today. He got frustrated and ate it.",
        "Mort discovered a mirror today. He spent 2 hours admiring himself. What a diva.",
        "Mort just realized he doesn't know how to count. It’s fine. He’ll work it out later.",
        "Mort tried to write a letter to King Julien... but he ate the paper instead.",
        "Mort tried to hug a cactus today. He’s now questioning his life choices.",
        "Mort attempted to meditate today. He fell asleep within 3 minutes."
    ];
    const channel = client.channels.cache.get(TARGET_CHANNEL_ID);
    if (channel) {
        channel.send(randomEvents[Math.floor(Math.random() * randomEvents.length)]);
    }
}, 1800000); // Every 30 minutes

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const content = message.content.toLowerCase();

    // If Mort is completely depleted
    if (mort.hunger === 0 && mort.energy === 0) {
        if (!['!feedmort', '!napmort', '!mortstatus'].some(cmd => content.startsWith(cmd))) {
            return message.channel.send(`Mort is too weak to do anything... "Mort can't move..."`);
        }
    }

    // --- COMMANDS ---
    if (content === '!mortinfo') {
        const list = `**Mort's Commands:**,
- **!mortinfo**: Summon this list
- **!mortstatus**: See Mort's hunger and energy levels
- **!feedmort [item]**: Give Mort food
- **!napmort**: Let Mort nap
- **!mortscream**: Mort's favorite pastime
- **!mortslap**: Mort slaps whoever you desire
- **!strikepose**: Mort poses for you
- **!mortcrashout**: Mort crashes out with you
- **!quote**: One of Mort's rare pieces of wisdom
- **!mortcompliment**: Mort compliments you for once
`;

        message.channel.send(list);
    }

    if (content.startsWith('!feedmort')) {
        if (mort.hunger >= 100) 
            return message.channel.send('Mort is full of shiny things!');
        
        const args = message.content.split(' ');
        if (args.length < 2) 
            return message.channel.send('Give Mort a shiny thing to eat!');

        mort.hunger = Math.min(mort.hunger + 20, 100);
        message.channel.send(`Mort eats the shiny thing! Hunger: ${mort.hunger}%`);
    }

    if (content === '!napmort') {
        if (mort.isNapping) 
            return message.channel.send(`Mort is already napping!`);
        
        mort.isNapping = true;
        message.channel.send(`Mort is now napping...`);
        message.channel.send({ files: ['./images/MortSleep.gif'] }).catch(console.error);

        setTimeout(() => {
            mort.isNapping = false;
            mort.energy = 100;
            message.channel.send(`Mort woke up! He's feeling energetic!`);
        }, 10000);
    }

    if (content === '!mortstatus') {
        message.channel.send(`**Mort Status:**\n- Hunger: ${mort.hunger}%\n- Energy: ${mort.energy}%\n- State: ${mort.isNapping ? 'Napping 💤' : 'Awake'}`);
    }

    if (content === '!strikepose') {
        message.channel.send("Just for you baby");
        message.channel.send({ files: ['./images/MortPose.gif'] }).catch(console.error);
    }

    if (content === '!quote') {
        const quotes = [
            "Secrets are what the voices in my head say never to tell until I'm sure no one can stop me.",
            "I don't like King Julien! I LOVE him!",
            "The children we will sell and the women... oh the women, we will always treat with respect.",
            "It's a mircale. King Julien has cured my drinking problem!",
            "You never really know someone until they explode.",
            "I like beans.",
            "I like computers.",
            "I artichoked a ukele hamster.",
            "POTATO!!",
            "Yehaa, I'm a basooka cowboy.",
            "I write about anger! Back off, danger! Never talk to strangers! Sometimes I just want to hit things with a coat hanger! YEAAAAAAAAAAHHHHHHH!",
            "Mmm, my finger smells funny! You wanna smell it?",
            "Stupid bunnies!",
            "I don't like drowning.",
            "Hello, you ran out of juice.",
            "Mango!!!!!!!",
            "I'm gonna bite the people!!!",
            "FEEEEEEEETTT!!!!!"
        ];
        message.channel.send(quotes[Math.floor(Math.random() * quotes.length)]);
    }

    if(content === 'awkward') {
        message.channel.send("Yeah that was awkward...");
        const imageUrl = './images/MortAwkward.gif';
    
        message.channel.send({ files: [imageUrl] }).then(() => {
        console.log('Image sent successfully!');
        }).catch(err => {
        console.error('Error sending image:', err);
        });
    }

    if (content === '!mortscream') {
        message.channel.send('AHHHHHHHHHHHHHH');
    }

    if(content === '!mortcompliment') {
        message.channel.send("You are as beautiful as King Julien's feet!")
        const imageUrl = "./images/MortWink.gif"
        message.channel.send({ files: [imageUrl] }).then(() => {
        console.log('Image sent successfully!');
        }).catch(err => {
        console.error('Error sending image:', err);
        });
    }

    if(content === '!mortcrashout') {
        const imageUrl = "./images/MortCrashout.gif"
        message.channel.send({ files: [imageUrl] }).then(() => {
        console.log('Image sent successfully!');
        }).catch(err => {
        console.error('Error sending image:', err);
        });
    } else if(message.content.toLowerCase().includes('crashout')){
        message.channel.send("Same twin")
        const imageUrl = "./images/MortCrashout.gif"
        message.channel.send({ files: [imageUrl] }).then(() => {
        console.log('Image sent successfully!');
        }).catch(err => {
        console.error('Error sending image:', err);
        });
    }

    if(content.includes("king julien") || content.includes("king julian")) { //regex to include both julien and julian variants
        //.test is to check if matches string
        console.log('triggered julien');
        message.reply('Did someone say King Julian?? All hail King Julien!');
        const imageUrl = './images/MortPink.gif';
        console.log('King Julien test triggered with message:', message.content);
        message.channel.send({ files: [imageUrl] }).then(() => {
        console.log('Image sent successfully!');
        }).catch(err => {
        console.error('Error sending image:', err);
        });
    }

    if (content.startsWith('!mortslap')) {
        console.log('Triggered slap');
        const mort_id = '1472047835263537172';
        const mention = message.mentions.users.first();

        console.log('Mentioned user:', mention);
        console.log('Message content:', message.content);

        if (!mention) {
            message.channel.send("Mort slaps you, in a very loving way of course.");
        } else if (mention.id === mort_id) {
            message.channel.send('Mort refuses to slap himself and instead slaps you!');
        } else {
            message.channel.send(`Mort slaps <@${mention.id}>, in a very loving way of course.`);
        }
        message.channel.send({ files: ["./images/MortSlap.gif"] }).catch(console.error);
    }
});

client.login(token);