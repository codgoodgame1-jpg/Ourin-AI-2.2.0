const {
    getRandomItem, createSession, getSession, endSession,
    checkAnswerAdvanced, getHint, hasActiveSession, setSessionTimer,
    getRemainingTime, formatRemainingTime, isSurrender, isReplyToGame,
    GAME_REWARD,
    getRandomReward,
    getProgressiveHint
} = require('../../src/lib/gameData');
const { getDatabase } = require('../../src/lib/database');
const { addExpWithLevelCheck } = require('../../src/lib/levelHelper');
const { getGameContextInfo, getWinnerContextInfo, checkFastAnswer } = require('../../src/lib/contextHelper');

const pluginConfig = {
    name: 'tebaknegara',
    alias: ['tn', 'guesscountry'],
    category: 'game',
    description: 'Tebak negara dari fakta menarik',
    usage: '.tebaknegara',
    example: '.tebaknegara',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
};

async function handler(m, { sock }) {
    const chatId = m.chat;

    if (hasActiveSession(chatId)) {
        const session = getSession(chatId);
        if (session && session.gameType === 'tebaknegara') {
            const remaining = getRemainingTime(chatId);
            let text = `⚠️ *ᴍᴀsɪʜ ᴀᴅᴀ ɢᴀᴍᴇ*\n\n\`\`\`${session.question.soal}\`\`\`\n\n💡 Hint: *${getHint(session.question.jawaban, 2)}*\n⏱️ Sisa: *${formatRemainingTime(remaining)}*\n\n_Reply pesan soal untuk menjawab atau ketik "nyerah"_`;
            await m.reply(text);
            return;
        }
    }

    const question = getRandomItem('tebaknegara.json');
    if (!question) {
        await m.reply('❌ *ᴅᴀᴛᴀ ᴛɪᴅᴀᴋ ᴛᴇʀsᴇᴅɪᴀ*\n\n> Data game tidak tersedia!');
        return;
    }

    let text = `🌍 *ᴛᴇʙᴀᴋ ɴᴇɢᴀʀᴀ*\n\n\`\`\`${question.soal}\`\`\`\n\n💡 Hint: *${getHint(question.jawaban, 2)}*\n⏱️ Waktu: *60 detik*\n🎁 Hadiah: *Limit, Koin, EXP (random)*\n\n_Reply pesan ini dengan jawabanmu atau ketik "nyerah"_`;

    const sentMsg = await sock.sendMessage(chatId, { text, contextInfo: getGameContextInfo('🌍 TEBAK NEGARA', 'Tebak negara dari fakta!') }, { quoted: m });
    createSession(chatId, 'tebaknegara', question, sentMsg.key, 60000);

    setSessionTimer(chatId, async () => {
        await m.reply(`⏱️ *Yah telat, waktu habis!*\n\nJawaban: *${question.jawaban}*\n\n_Gak ada yang bisa jawab nih~_`);
    });
}

async function answerHandler(m, sock) {
    const chatId = m.chat;
    const session = getSession(chatId);
    if (!session || session.gameType !== 'tebaknegara') return false;

    const userAnswer = (m.body || '').trim();
    if (!userAnswer || userAnswer.startsWith('.')) return false;

    if (isSurrender(userAnswer)) {
        endSession(chatId);
        await m.reply(`🏳️ *ᴍᴇɴʏᴇʀᴀʜ!*\n\nJawaban: *${session.question.jawaban}*\n\n_@${m.sender.split('@')[0]} menyerah_`, { mentions: [m.sender] });
        return true;
    }

    if (!isReplyToGame(m, session)) return false;

    session.attempts++;

    const result = checkAnswerAdvanced(session.question.jawaban, userAnswer);

    if (result.status === 'correct') {
        endSession(chatId);
        const db = getDatabase();
        const user = db.getUser(m.sender);

        const reward = getRandomReward();
        let totalLimit = reward.limit;
        let totalBalance = reward.koin;
        let totalExp = reward.exp;
        let bonusText = '';

        const fastResult = checkFastAnswer(session);
        if (fastResult.isFast) {
            totalLimit += fastResult.bonus.limit;
            totalBalance += fastResult.bonus.koin;
            totalExp += fastResult.bonus.exp;
            bonusText = `\n\n${fastResult.praise}\n⚡ *BONUS KILAT:* +${fastResult.bonus.limit} Limit, +${fastResult.bonus.koin} Koin\n⏱️ Waktu: *${(fastResult.elapsed / 1000).toFixed(1)}s*`;
        }

        db.updateEnergi(m.sender, totalLimit);
        db.updateKoin(m.sender, totalBalance);
        if (!user.rpg) user.rpg = {};
        await addExpWithLevelCheck(sock, m, db, user, totalExp);
        db.save();

        let text = `🔥 *SABI COY! Jawabanmu tepat!*\n\nJawaban: *${session.question.jawaban}*\nPemenang: *@${m.sender.split('@')[0]}*\nPercobaan: *${session.attempts}x*\n\n`;
        text += `🎁 +${totalLimit} Limit, +${totalBalance} Koin, +${totalExp} EXP`;
        text += bonusText;

        await m.reply(text, { mentions: [m.sender] });
        return true;
    }

    if (result.status === 'close') {
        const remaining = getRemainingTime(chatId);
        await m.react('🔥');
        await m.reply(`🔥 *Hampir!* Jawabanmu *${Math.round(result.similarity * 100)}%* mirip!\n_Sisa waktu: *${formatRemainingTime(remaining)}*_`);
        return false;
    }

    const remaining = getRemainingTime(chatId);
    if (remaining > 0 && session.attempts < 10) {
        await m.react('❌');
        const hint = getProgressiveHint(session.question.jawaban, session.attempts);
        await m.reply(`❌ Belum bener! Hint: *${hint}*\n_Sisa: *${formatRemainingTime(remaining)}*_`);
    }
    return false;
}

module.exports = { config: pluginConfig, handler, answerHandler };
