const fs = require("node:fs")
const path = require("node:path")

// Only publish URLs for clips that exist when Gatsby starts.
exports.onCreateWebpackConfig = ({ actions, plugins }) => {
  const folder = path.join(__dirname, "static", "audio")
  const clips = {}
  for (const name of ["bgm", "quest", "tree", "inventory", "guild", "open", "close", "quest-closed", "closeguild", "item", "achievement", "skill", "back"]) {
    for (const ext of ["mp3", "wav", "ogg"]) {
      const file = name + "." + ext
      const stat = fs.statSync(path.join(folder, file), { throwIfNoEntry: false })
      if (stat?.isFile() && stat.size) {
        clips[name] = "/audio/" + file
        break
      }
    }
  }
  // Prefer the dedicated RPG effects over any earlier clips in static/audio.
  const effects = {
    quest: "openquest",
    "quest-closed": "closequest",
    tree: "skilltree",
    skill: "bigSelect",
    back: "bigDeSelect",
    inventory: "openinventory",
    achievement: "achievement",
    guild: "doorOpen",
    closeguild: "doorClose",
  }
  for (const [cue, name] of Object.entries(effects)) {
    const file = "rpg/" + name + ".wav"
    if (fs.existsSync(path.join(folder, file))) clips[cue] = "/audio/" + file
  }
  actions.setWebpackConfig({
    plugins: [plugins.define({ __PORTFOLIO_AUDIO__: JSON.stringify(clips) })],
  })
}
