/* global __PORTFOLIO_AUDIO__ */
import { useEffect, useRef, useState } from "react"
import { withPrefix } from "gatsby"

// These files ship with the controls. Their URLs don't depend on a directory
// scan or the order in which Gatsby copied the static assets.
const clips = {
  ...__PORTFOLIO_AUDIO__,
  quest: "/audio/rpg/openquest.wav",
  "quest-closed": "/audio/rpg/closequest.wav",
  tree: "/audio/rpg/skilltree.wav",
  skill: "/audio/rpg/bigSelect.wav",
  back: "/audio/rpg/bigDeSelect.wav",
  inventory: "/audio/rpg/openinventory.wav",
  achievement: "/audio/rpg/achievement.wav",
  guild: "/audio/rpg/doorOpen.wav",
  closeguild: "/audio/rpg/doorClose.wav",
}

export default function usePortfolioAudio() {
  // Mutes last for this page visit only. Old saved settings are ignored.
  const [music, setMusic] = useState(Boolean(clips.bgm))
  const [effects, setEffects] = useState(true)
  const [blocked, setBlocked] = useState(false)
  const [error, setError] = useState(false)
  const [failedCue, setFailedCue] = useState("")
  const track = useRef(null)
  const sounds = useRef(new Map())
  const last = useRef(null)
  const wanted = useRef(Boolean(clips.bgm))
  const attempt = useRef(0)

  function pause() {
    attempt.current++
    track.current?.pause()
  }

  function start() {
    if (!clips.bgm || !wanted.current || document.hidden) return
    if (!track.current) {
      const audio = new Audio(withPrefix(clips.bgm))
      audio.loop = true
      audio.volume = 0.15
      track.current = audio
    }
    const id = ++attempt.current
    setError(false)
    track.current.play().then(() => {
      if (id === attempt.current) setBlocked(false)
    }).catch(reason => {
      if (id !== attempt.current) return
      const denied = reason.name === "NotAllowedError"
      setBlocked(denied)
      if (!denied) {
        wanted.current = false
        setMusic(false)
        setError(true)
        track.current = null
      }
    })
  }

  useEffect(() => {
    const cache = sounds.current
    function onVisibility() {
      if (document.hidden) {
        pause()
        last.current?.pause()
      } else start()
    }
    function unlock(event) {
      if (!wanted.current || !track.current?.paused) return
      if (event.target.closest?.("[data-music-toggle]")) return
      if (event.type === "keydown" && (event.repeat || event.ctrlKey ||
        event.altKey || event.metaKey || ["Escape", "Tab", "Shift"].includes(event.key))) return
      start()
    }
    start()
    document.addEventListener("visibilitychange", onVisibility)
    document.addEventListener("click", unlock, true)
    document.addEventListener("keydown", unlock, true)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      document.removeEventListener("click", unlock, true)
      document.removeEventListener("keydown", unlock, true)
      attempt.current++
      track.current?.pause()
      track.current = null
      cache.forEach(sound => sound.pause())
      cache.clear()
    }
  }, [])

  function toggleMusic() {
    if (!clips.bgm) return
    wanted.current = !music
    setMusic(wanted.current)
    setBlocked(false)
    if (wanted.current) start()
    else pause()
  }

  function play(name, fallback, enabled = effects) {
    const src = clips[name] || clips[fallback]
    if (!enabled || !src || document.hidden) return
    const cache = sounds.current
    if (!cache.has(src)) {
      const sound = new Audio(withPrefix(src))
      sound.volume = 0.45
      cache.set(src, sound)
    }
    last.current?.pause()
    const sound = cache.get(src)
    last.current = sound
    sound.currentTime = 0
    setFailedCue("")
    sound.play().catch(reason => {
      if (reason.name === "AbortError" || last.current !== sound) return
      cache.delete(src)
      setFailedCue(src.split("/").pop())
      console.warn("Sound effect could not play", src, reason)
    })
  }

  function toggleEffects() {
    if (effects) {
      last.current?.pause()
      last.current = null
      setFailedCue("")
    } else {
      play("quest", undefined, true)
    }
    setEffects(!effects)
  }

  return { play, music, effects, toggleMusic, toggleEffects, error, blocked,
    failedCue, hasMusic: Boolean(clips.bgm), hasEffects: true }
}
