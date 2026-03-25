const axios = require("axios");
const path = require("path");
const fs = require("fs");
const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
const { uploadToTmpFiles } = require("../../src/lib/zann");

const pluginConfig = {
  name: "faketele",
  alias: ["faketelegram"],
  category: "canvas",
  description: "Membuat telegram profile card",
  usage: ".faketelegram",
  example: ".faketelegram",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const [ nama, number, bio, username ] = m.text?.split(',')

  if (!nama || !number || !bio || !username) {
    return m.reply(
      `🎮 *FAKE TELEGRAM*\n\n` +
        `> Lengkapi biodata\n\n` +
        `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
        `> 1. Kirim foto + caption \`${m.prefix}faketelegram <nama>,<nomor>,<bio>,<username>\`\n` +
        `> 2. Reply foto dengan \`${m.prefix}faketelegram Zann,6273828382,Zan zin zun,zann\``,
    );
  }

  let buffer = null;

  if (
    m.quoted &&
    (m.quoted.type === "imageMessage" || m.quoted.mtype === "imageMessage")
  ) {
    try {
      buffer = await m.quoted.download();
    } catch (e) {
      return m.reply(`❌ Gagal download gambar: ${e.message}`);
    }
  } else if (m.isMedia && m.type === "imageMessage") {
    try {
      buffer = await m.download();
    } catch (e) {
      return m.reply(`❌ Gagal download gambar: ${e.message}`);
    }
  } else {
    try {
      let te = await sock.profilePictureUrl(m.sender, "image")
      buffer = Buffer.from((await axios.get(te, { responseType: "arraybuffer" })).data)
    } catch (error) {
      buffer = fs.readFileSync('./assets/images/pp-kosong.jpg')
    }
  }

  if (!buffer) {
    return m.reply(`❌ Kirim/reply gambar untuk dijadikan avatar!`);
  }

  m.react("🕕");

  try {
    const gmbr = await uploadToTmpFiles(buffer, {
      filename: "image.jpg",
      contentType: "image/jpeg",
    });

    await sock.sendMedia(m.chat, `https://kazztzyy.my.id/api/maker/faketelegram?name=${encodeURIComponent(nama)}&number=${encodeURIComponent(number)}&bio=${encodeURIComponent(bio)}&username=${encodeURIComponent(username)}&image=${encodeURIComponent(gmbr.directUrl)}`, null, m, {
      type: 'image',
    });

    m.react("✅");
  } catch (error) {
    m.react("❌");
    m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`);
  }
}

module.exports = {
  config: pluginConfig,
  handler,
};