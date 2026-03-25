const chalk = require("chalk")
const gradient = require("gradient-string")
const figlet = require("figlet")
const timeHelper = require("./timeHelper")

const g = gradient(["#A855F7", "#06B6D4", "#10B981"])

const t = {
  p: chalk.hex("#06B6D4"),
  s: chalk.hex("#A855F7"),
  a: chalk.hex("#F59E0B"),
  t: chalk.hex("#E5E7EB"),
  d: chalk.hex("#6B7280"),
  m: chalk.hex("#4B5563"),
  ok: chalk.hex("#34D399"),
  no: chalk.hex("#F87171"),
  wn: chalk.hex("#FBBF24"),
  in: chalk.hex("#60A5FA"),
  db: chalk.hex("#6B7280"),
  bd: chalk.hex("#374151"),
  tg: chalk.hex("#C084FC"),
}

function ts() {
  return t.d(`${timeHelper.formatTime("HH:mm")}`)
}

function pad(label) {
  return t.d(label.toLowerCase().padEnd(12))
}

const logger = {
  info: (label, detail = "") => {
    console.log(`  ${t.in("›")} ${pad(label)} ${t.t(detail)}`)
  },

  success: (label, detail = "") => {
    console.log(`  ${t.ok("✓")} ${pad(label)} ${t.t(detail)}`)
  },

  warn: (label, detail = "") => {
    console.log(`  ${t.wn("!")} ${pad(label)} ${t.wn(detail)}`)
  },

  error: (label, detail = "") => {
    console.log(`  ${t.no("✗")} ${pad(label)} ${t.no(detail)}`)
  },

  system: (label, detail = "") => {
    console.log(`  ${t.d("·")} ${pad(label)} ${t.d(detail)}`)
  },

  debug: (label, detail = "") => {
    console.log(`  ${t.db("·")} ${pad(label)} ${t.db(detail)}`)
  },

  tag: (label, msg, detail = "") => {
    console.log(`  ${t.in("›")} ${pad(label)} ${t.t(msg)} ${t.d(detail)}`)
  },
}

function getTypeLabel(msgType, isNewsletter) {
  if (isNewsletter) return chalk.hex('#F59E0B')('[Saluran]')
  const map = {
    imageMessage: ['[Gambar]', '#34D399'],
    videoMessage: ['[Video]', '#60A5FA'],
    audioMessage: ['[Audio]', '#C084FC'],
    stickerMessage: ['[Stiker]', '#FBBF24'],
    documentMessage: ['[Dokumen]', '#F87171'],
    contactMessage: ['[Kontak]', '#A855F7'],
    locationMessage: ['[Lokasi]', '#10B981'],
    liveLocationMessage: ['[Live Lokasi]', '#10B981'],
    viewOnceMessageV2: ['[Sekali Lihat]', '#F59E0B'],
  }
  const entry = map[msgType]
  if (entry) return chalk.hex(entry[1])(entry[0])
  return chalk.hex('#6B7280')('[Teks]')
}

function logMessage(info) {
  if (typeof info === "string") {
    const [chatType, sender, message] = arguments
    info = {
      chatType,
      sender,
      message,
      pushName: sender,
      groupName: chatType === "group" ? "Unknown" : "Private",
    }
  }

  const { chatType, groupName, pushName, sender, message, messageType, isNewsletter } = info
  if (!message || message.trim() === "" || !sender) return

  const isGroup = chatType === "group"
  const senderNumber = sender.replace("@s.whatsapp.net", "")
  const cleanMsg = message.replace(/\n/g, " ").substring(0, 60) + (message.length > 60 ? "..." : "")
  const time = timeHelper.formatTime("HH:mm:ss")
  const typeTag = getTypeLabel(messageType, isNewsletter)

  const chatLabel = isGroup
    ? chalk.hex("#FBBF24").bold(`[Grup] ${groupName}`)
    : chalk.hex("#34D399").bold("[Pribadi]")

  console.log(``)
  console.log(`  ${t.d(time)} ${chatLabel} ${t.bd("|")} ${t.t(pushName)} ${t.d(`(${senderNumber})`)}`)
  console.log(`  ${t.d("         ")}${typeTag} ${chalk.white(cleanMsg)}`)
}

function logCommand(command, user, chatType) {
  const isGroup = chatType === "group"
  const time = timeHelper.formatTime("HH:mm:ss")
  const type = isGroup
    ? chalk.hex("#A855F7").bold("[Grup]")
    : chalk.hex("#34D399").bold("[Pribadi]")

  console.log(`  ${t.d(time)} ${chalk.hex("#C084FC").bold(">>")} ${type} ${chalk.cyan(user)} ${t.bd("->")} ${chalk.hex("#06B6D4").bold(command)}`)
}

function logPlugin(name, category) {
  console.log(`  ${t.d("  ├─")} ${t.p(name)} ${t.d(`[${category}]`)}`)
}

function logConnection(status, info = "") {
  const w = 44
  const label =
    status === "connected"
      ? chalk.hex("#10B981").bold("● Connected")
      : status === "connecting"
        ? chalk.hex("#F59E0B").bold("◐ Connecting")
        : chalk.hex("#EF4444").bold("○ Disconnected")

  console.log("")
  console.log(t.bd("═".repeat(w)))
  console.log(`  ${label} ${t.d("—")} ${t.t(info)}`)
  console.log(t.bd("═".repeat(w)))
}

function logErrorBox(title, message) {
  console.log("")
  console.log(chalk.red(`  ✗ ${chalk.white.bold(title)}`))
  console.log(chalk.red(`    ${chalk.gray(message)}`))
  console.log("")
}

function printBanner(mini = false) {
  console.clear()
  if (mini) {
    console.log(g("  OURIN-AI • WhatsApp Bot Engine"))
    console.log("")
    return
  }
  console.log("")
  const ascii = figlet.textSync("OURIN AI", { font: "ANSI Shadow", horizontalLayout: "fitted" })
  console.log(g(ascii))
  console.log("")
}

function printStartup(info = {}) {
  const { name, version, mode } = info
  console.log(`  ${t.t(name)} ${t.d("v" + version)} ${t.d("·")} ${t.t(mode)}`)
  console.log("")
}

const CODES = {
  reset: "", bold: "", dim: "", italic: "", underline: "",
  green: "", purple: "", white: "", gray: "", phantom: "",
  lime: "", silver: "", red: "", yellow: "", blue: "",
  cyan: "", magenta: "", bgBlack: "", bgGray: "",
}

const c = {
  green: chalk.green,
  purple: chalk.hex("#9B30FF"),
  white: chalk.white,
  gray: chalk.gray,
  bold: chalk.bold,
  dim: chalk.dim,
  greenBold: (v) => chalk.green.bold(v),
  purpleBold: (v) => chalk.hex("#9B30FF").bold(v),
  whiteBold: (v) => chalk.white.bold(v),
  grayDim: (v) => chalk.gray.dim(v),
  red: chalk.red,
  yellow: chalk.yellow,
  cyan: chalk.cyan,
  blue: chalk.blue,
  magenta: chalk.magenta,
}

function divider() {
  console.log(t.bd("─".repeat(46)))
}

function createBanner(lines, color = "green") {
  const maxLen = Math.max(...lines.map((l) => l.length))
  const padded = lines.map((l) => l.padEnd(maxLen))
  let res = t.bd(`╭${"─".repeat(maxLen + 2)}╮`) + "\n"
  for (const line of padded) {
    res += t.bd("│") + " " + chalk.white(line) + " " + t.bd("│") + "\n"
  }
  res += t.bd(`╰${"─".repeat(maxLen + 2)}╯`)
  return res
}

function getTimestamp() {
  return t.d(timeHelper.formatTime("HH:mm:ss"))
}

module.exports = {
  c,
  CODES,
  logger,
  logMessage,
  logCommand,
  logPlugin,
  logConnection,
  logErrorBox,
  printBanner,
  printStartup,
  createBanner,
  getTimestamp,
  divider,
  theme: {
    ...t,
    primary: t.p,
    secondary: t.s,
    accent: t.a,
    text: t.t,
    dim: t.d,
    muted: t.m,
    success: t.ok,
    error: t.no,
    warning: t.wn,
    info: t.in,
    debug: t.db,
    border: t.bd,
    tag: t.tg,
  },
  chalk,
  gradient,
}
