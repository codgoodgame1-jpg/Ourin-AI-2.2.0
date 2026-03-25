const axios = require('axios')
const cheerio = require('cheerio')
const {
    generateWAMessageFromContent,
    prepareWAMessageMedia
} = require('ourin')
const config = require('../../config')
const { f } = require('../../src/lib/undici')

const pluginConfig = {
    name: ['tiktok', 'tt', 'ttmp4'],
    alias: ['tiktokdl', 'ttdown'],
    category: 'download',
    description: 'Download video/slide TikTok tanpa watermark',
    usage: '.tiktok <url>',
    example: '.tiktok https://vt.tiktok.com/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const text = m.text?.trim()
    const prefix = m.prefix
    const command = 'tiktok'
    if (!text) {
        m.react('❌')
        return m.reply(`📌 Contoh: *${prefix + command} https://vt.tiktok.com/...*`)
    }
    m.react('🕕')
    try {
        const data = await f(
                `https://api.nexray.web.id/downloader/tiktok?url=${encodeURIComponent(text)}`
            )
        if (!data?.status) return m.reply('❌ Gagal mengambil data TikTok.')
        const result = data.result
        if (typeof result.data === 'string') {
            await sock.sendMedia(m.chat, result.data, result.title, m, {
                type: 'video',
                contextInfo: {
                    forwardingScore: 99,
                    isForwarded: true
                }
            })
        } else if (Array.isArray(result.data)) {
            await sock.sendMessage(m.chat, {
                albumMessage: result.data.map(url => ({
                    image: { url }
                }))
            }, { quoted: m })
        }
        m.react('✅')

    } catch (e) {
        console.error(e)
        m.react('❌')
        m.reply('Coba lagi nanti, atau bisa coba ' + m.prefix + 'tt2')
    }
}

module.exports = {
    config: pluginConfig,
    handler
}
