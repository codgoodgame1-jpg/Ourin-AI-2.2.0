const fs = require('fs')
const path = require('path')

const pluginConfig = {
    name: 'ganti-ourin-otp.jpg',
    alias: ['gantiourinotp', 'setourinotp'],
    category: 'owner',
    description: 'Ganti gambar ourin-otp.jpg',
    usage: '.ganti-ourin-otp.jpg (reply/kirim gambar)',
    example: '.ganti-ourin-otp.jpg',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    if (!isImage) return m.reply(`🖼️ *ɢᴀɴᴛɪ OURIN-OTP.JPG*\n\n> Kirim/reply gambar untuk mengganti\n> File: assets/images/ourin-otp.jpg`)
    try {
        let buffer = m.quoted && m.quoted.isMedia ? await m.quoted.download() : await m.download()
        if (!buffer) return m.reply('❌ Gagal mendownload gambar')
        const targetPath = path.join(process.cwd(), 'assets', 'images', 'ourin-otp.jpg')
        fs.writeFileSync(targetPath, buffer)
        m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Gambar ourin-otp.jpg telah diganti`)
    } catch (error) {
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}