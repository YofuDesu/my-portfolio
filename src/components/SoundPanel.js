import React from "react"

function Speaker({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"
      fill="currentColor" shapeRendering="crispEdges">
      <path d="M1 7h4V5h2V3h3v14H7v-2H5v-2H1z" />
      {active ? (
        <path d="M12 7h2v6h-2zM15 4h2v2h-2zM17 6h2v8h-2zM15 14h2v2h-2z" />
      ) : (
        <path d="M12 7h2v2h-2zM16 7h2v2h-2zM14 9h2v2h-2zM12 11h2v2h-2zM16 11h2v2h-2z" />
      )}
    </svg>
  )
}

export default function SoundPanel({ audio, compact }) {
  return (
    <>
    <div className="sound-panel" role="group" aria-label="Audio">
      <button type="button" aria-label="Background music" data-music-toggle=""
        aria-pressed={audio.music} disabled={!audio.hasMusic}
        title={!audio.hasMusic ? "No music loaded" : audio.music ? "Mute music" : "Play music"}
        onClick={audio.toggleMusic}>
        <Speaker active={audio.music} />
        BGM
      </button>
      <button type="button" aria-label="Sound effects"
        aria-pressed={audio.effects}
        title={audio.effects ? "Mute effects" : "Enable effects"}
        onClick={audio.toggleEffects}>
        <Speaker active={audio.effects} />
        SFX
      </button>
    </div>
    {!compact && !audio.hasMusic && <p role="status">BGM file missing</p>}
    {!compact && audio.blocked && <p role="status">Tap anywhere to start music</p>}
    {!compact && audio.failedCue && <p role="status">Cannot play {audio.failedCue}</p>}
    </>
  )
}
