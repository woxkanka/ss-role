require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

// Cooldown sistemi
const cooldown = new Set();

// Bot durum döngüsü
client.on('ready', () => {
    console.log(`Bot Aktif: ${client.user.tag}`);

    let durumlar = [
        "Developed By Wox",
        "Hatanra Cheat TR#2"
    ];
    let i = 0;

    setInterval(() => {
        client.user.setActivity(durumlar[i], { type: 3 }); 
        i = (i + 1) % durumlar.length;
    }, 5000);
});

// MESAJ KOMUTLARI
client.on("messageCreate", async message => {
    if (message.author.bot) return;

    // --- Ortak Kontroller ---
    const kanalID = process.env.KANAL_ID;
    const yetkiliRol = process.env.YETKILI_ROL_ID;
    const uyeRol = process.env.UYE_ROL_ID;
    const aboneRol = process.env.ABONE_ROL_ID;

    function ortakKontroller() {
        if (!message.member.roles.cache.has(yetkiliRol))
            return "❌ Bu komutu sadece yetkililer kullanabilir.";
        if (message.channel.id !== kanalID)
            return "❌ Bu komut sadece abone-ss kanalında kullanılabilir.";
        if (cooldown.has(message.author.id))
            return "⚠️ Bu komutu 10 saniyede bir kullanabilirsin.";
        return null;
    }

    // Kullanıcı hedefleme (etiket veya reply)
    async function hedefKullanici() {
        let target = message.mentions.members.first();
        if (!target && message.reference) {
            const replied = await message.channel.messages.fetch(message.reference.messageId);
            target = replied.member;
        }
        return target;
    }

    // -------------------------------
    //        .rol  KOMUTU
    // -------------------------------
    if (message.content.startsWith(".rol")) {
        let hata = ortakKontroller();
        if (hata) return message.reply(hata);

        cooldown.add(message.author.id);
        setTimeout(() => cooldown.delete(message.author.id), 10000);

        const target = await hedefKullanici();
        if (!target) return message.reply("❌ Bir kullanıcı etiketlemelisin veya yanıt vermelisin.");

        try {
            if (target.roles.cache.has(uyeRol)) await target.roles.remove(uyeRol);
            await target.roles.add(aboneRol);

            message.reply(
                `✅ <@${target.id}> (**${target.user.username}**) kullanıcısına **Abone** rolü verildi ve **Member** rolü alındı.`
            );
        } catch (err) {
            message.reply("❌ Roller değiştirilemedi. Bot yetkilerini kontrol et.");
        }
    }

    // -------------------------------
    //        .rolal  KOMUTU
    // -------------------------------
    if (message.content.startsWith(".rolal")) {
        let hata = ortakKontroller();
        if (hata) return message.reply(hata);

        cooldown.add(message.author.id);
        setTimeout(() => cooldown.delete(message.author.id), 10000);

        const target = await hedefKullanici();
        if (!target) return message.reply("❌ Bir kullanıcı etiketlemelisin veya yanıt vermelisin.");

        try {
            if (target.roles.cache.has(aboneRol)) await target.roles.remove(aboneRol);
            await target.roles.add(uyeRol);

            message.reply(
                `✅ <@${target.id}> (**${target.user.username}**) kullanıcısından **Abone** rolü alındı ve **Member** rolü verildi.`
            );
        } catch (err) {
            message.reply("❌ Roller değiştirilemedi. Bot yetkilerini kontrol et.");
        }
    }
});

client.login(process.env.TOKEN);
