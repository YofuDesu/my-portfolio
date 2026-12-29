import React, { useState, useEffect, useRef } from "react"
import { withPrefix } from "gatsby"
import profileImage from "../../images/profile.jpg"
import projects from "../data/projects"
import skills from "../data/skills"
import achievements from "../data/achievement"
import menuItems from "../data/menu"
import inventoryItems from "../data/inventoryItems"
import SoundPanel from "../components/SoundPanel"
import usePortfolioAudio from "../hooks/usePortfolioAudio"
import guildInfo from "../data/guild"

// Measure the rendered buttons, including after font loading and reflow.
function SkillLinks() {
  const svg = useRef(null)
  useEffect(() => {
    const layer = svg.current
    const board = layer.parentElement
    const root = board.querySelector(".main-node")
    const children = [...board.querySelectorAll(".branch-node")]
    function draw() {
      const box = layer.getBoundingClientRect()
      const parent = root.getBoundingClientRect()
      const stacked =
        getComputedStyle(board).getPropertyValue("--stacked").trim() === "1"
      const x = Math.round(
        parent.left - box.left + (stacked ? 12 : parent.width / 2),
      )
      const y = Math.round(parent.bottom - box.top)
      const paths = children.map((button) => {
        const rect = button.getBoundingClientRect()
        const left = rect.left - box.left
        const top = rect.top - box.top
        if (stacked) {
          return `M${x} ${y} V${Math.round(top + rect.height / 2)} H${Math.ceil(left)}`
        }
        const end = Math.round(left + rect.width / 2)
        return `M${x} ${y} V${Math.round((y + top) / 2)} H${end} V${Math.ceil(top)}`
      })
      layer.firstElementChild.setAttribute("d", paths.join(" "))
    }
    const observer = new ResizeObserver(draw)
    for (const element of [board, root, ...children]) observer.observe(element)
    draw()
    return () => observer.disconnect()
  }, [])
  return (
    <svg ref={svg} aria-hidden="true" className="skill-links">
      <path />
    </svg>
  )
}

export default function Home() {
  const [activeWindow, setActiveWindow] = useState(null)
  const [selectedSkill, setSelectedSkill] = useState(skills)
  const [path, setPath] = useState([skills])
  const branch = path[path.length - 1]
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(
    inventoryItems[0],
  )

  const dialog = useRef(null)
  const tree = useRef(null)
  const pendingFocus = useRef(null)

  const audio = usePortfolioAudio()

  function openWindow(id) {
    const cues = { quests: "quest", skills: "tree", achievements: "achievement" }
    audio.play(cues[id] || id, "open")
    setActiveWindow(id)
  }

  // Render the title before the browser announces the dialog.
  useEffect(() => {
    if (!activeWindow) return
    dialog.current.showModal()
    dialog.current.scrollTop = 0
  }, [activeWindow])

  useEffect(() => {
    if (!pendingFocus.current || !tree.current) return
    const target = Array.from(
      tree.current.querySelectorAll("[data-node]"),
    ).find((button) => button.dataset.node === pendingFocus.current)
    pendingFocus.current = null
    target?.focus({ preventScroll: true })
    dialog.current.scrollTop = 0
  }, [path])

  function explore(node) {
    audio.play("skill")
    setSelectedSkill(node)
    if (node !== branch && node.children?.length) {
      pendingFocus.current = node.id
      setPath([...path, node])
    } else {
      tree.current
        .querySelector(".skill-details")
        .scrollIntoView({ block: "nearest" })
    }
  }

  function goBack() {
    audio.play("back", "close")
    pendingFocus.current = branch.id
    setSelectedSkill(path[path.length - 2])
    setPath(path.slice(0, -1))
  }

  return (
    <main className="game-page">
      <section className="game-container">
        <header className="game-header">
          <div>
            <p className="eyebrow">PLAYER RANK</p>
            <h1>ROOKIE ADVENTURER</h1>
            <SoundPanel audio={audio} />
            {audio.error && <p role="status">Music unavailable. Try again.</p>}
          </div>
          <div className="nes-badge level-badge">
            <span className="is-warning">LV. 26</span>
          </div>
        </header>

        <div className="dashboard">
          <section className="profile-panel">
            <div className="portrait-scene">
              <div className="avatar-frame">
                <img
                  src={profileImage}
                  alt="Briget John Gocotano"
                  className="profile-picture"
                />
              </div>
            </div>
            <h2>BRIGET JOHN GOCOTANO</h2>
            <p className="character-class">FULL-STACK DEVELOPER</p>
            <p className="character-subclass">SUBCLASS: LOCKED</p>
            <p className="guild-name">LOOKING FOR A TEAM</p>

            <hr />

            <h3>PASSIVE SKILLS</h3>
            <ul className="passive-skills">
              <li>✦ Problem Solving</li>
              <li>✦ Creativity</li>
              <li>✦ Teamwork</li>
              <li>✦ Clean Code</li>
              <li>✦ Adaptability</li>
            </ul>
          </section>

          <section className="stats-panel">
            <h2>CHARACTER STATUS</h2>

            <div className="stat">
              <div className="stat-label">
                <span>HP</span>
                <span>85 / 100</span>
              </div>
              <div className="stat-track">
                <progress
                  aria-label="RPG HP"
                  className="nes-progress is-success"
                  value="85"
                  max="100"
                />
              </div>
            </div>

            <div className="stat">
              <div className="stat-label">
                <span>MP</span>
                <span>60 / 100</span>
              </div>
              <div className="stat-track">
                <progress
                  aria-label="RPG MP"
                  className="nes-progress is-primary"
                  value="60"
                  max="100"
                />
              </div>
            </div>

            <div className="stat">
              <div className="stat-label">
                <span>EXP</span>
                <span>35 / 100</span>
              </div>
              <div className="stat-track">
                <progress
                  aria-label="RPG EXP"
                  className="nes-progress is-warning"
                  value="35"
                  max="100"
                />
              </div>
            </div>

            <div className="quest-card">
              <p className="eyebrow">CURRENT QUEST</p>
              <h3>Find my next team</h3>
              <p>{guildInfo.currentQuest}</p>
              <div className="quest-actions">
                <span className="quest-status">IN PROGRESS</span>
                <button type="button" onClick={() => openWindow("guild")}>
                  CONTACT ME →
                </button>
              </div>
            </div>
          </section>
        </div>

        <nav className="game-menu" aria-label="Adventurer menu">
          {menuItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="nes-btn menu-button"
              onClick={() => openWindow(item.id)}
            >
              <span className="menu-index" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="menu-icon">
                <img src={item.icon} alt="" />
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <dialog
          ref={dialog}
          className={`game-modal window-${activeWindow}`}
          aria-labelledby="modal-title"
          onClose={() => {
            const closeCues = { quests: "quest-closed", skills: "back" }
            audio.play(closeCues[activeWindow] || "closeguild", "close")
            setActiveWindow(null)
          }}
          onPointerDown={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            if (
              event.target === event.currentTarget &&
              (event.clientX < box.left ||
                event.clientX > box.right ||
                event.clientY < box.top ||
                event.clientY > box.bottom)
            )
              dialog.current.close()
          }}
        >
          <header className="window-bar">
            <p className="eyebrow">ADVENTURER MENU</p>
            <SoundPanel audio={audio} compact />
            <button
              type="button"
              className="close-button"
              onClick={() => dialog.current.close()}
              aria-label="Close menu"
            >
              X
            </button>
          </header>
          {activeWindow === "quests" ? (
            <>
              <h2 id="modal-title">QUEST LOG</h2>
              <p className="quest-intro">
                Web apps, games and hardware projects.
              </p>

              <div className="project-list">
                {projects.map((project) => {
                  const isCompleted = project.completed

                  return (
                    <article
                      className={`project-card ${isCompleted ? "completed-quest" : ""}`}
                      data-featured={project.featured}
                      key={project.id}
                    >
                      <div className="project-heading">
                        <h3>{project.title}</h3>
                        <span>{project.status}</span>
                      </div>

                      <p>{project.description}</p>

                      <div className="technology-list">
                        {project.technologies.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>

                      {(project.github ||
                        project.preview ||
                        project.demo ||
                        project.exp != null) && (
                        <div className="project-footer">
                          <div className="project-links">
                            {project.github && (
                              <a
                                aria-label={`GitHub repository for ${project.title}`}
                                href={project.github}
                                target="_blank"
                                rel="noreferrer"
                              >
                                GITHUB ↗︎
                              </a>
                            )}

                            {project.preview && (
                              <a
                                href={project.preview}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Preview ${project.title}`}
                              >
                                PREVIEW ↗
                              </a>
                            )}

                            {project.demo && (
                              <a
                                href={project.demo}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {project.demo.includes("roblox.com")
                                  ? "PLAY GAME ↗︎"
                                  : "LIVE DEMO ↗︎"}
                              </a>
                            )}
                          </div>

                          {project.exp != null && (
                            <div className="quest-reward">
                              <span className="exp-reward">
                                <i className="nes-icon coin is-small"></i>+
                                {project.exp} EXP
                              </span>

                              <span
                                className={`quest-check ${isCompleted ? "is-completed" : "is-pending"}`}
                                title={project.status}
                              >
                                {isCompleted ? "✔" : "□"}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </>
          ) : activeWindow === "skills" ? (
            <>
              <h2 id="modal-title">SKILL TREE</h2>
              <p className="quest-intro">
                Explore a branch or select a skill to inspect its stats.
              </p>

              <div className="skill-tree" ref={tree}>
                {path.length > 1 && (
                  <button
                    type="button"
                    className="nes-btn back-skill-button"
                    onClick={goBack}
                  >
                    ← {path[path.length - 2].name}
                  </button>
                )}
                <div className="skill-overview" key={branch.id}>
                  <SkillLinks />
                  <button
                    type="button"
                    data-node={branch.id}
                    className="skill-node main-node"
                    aria-pressed={selectedSkill === branch}
                    onClick={() => explore(branch)}
                  >
                    <span className="rank-gem" aria-hidden="true" />{" "}
                    {branch.name}
                    <small>LV. {branch.level}/10</small>
                  </button>
                  <div className="skill-branches">
                    {branch.children?.map((node) => (
                      <div className="skill-branch" key={node.id}>
                        <button
                          type="button"
                          data-node={node.id}
                          className="skill-node branch-node"
                          aria-pressed={selectedSkill === node}
                          onClick={() => explore(node)}
                        >
                          <span className="node-name">{node.name}</span>
                          <small>
                            {node.level == null ? "IN USE" : `LV. ${node.level}/10`}
                          </small>
                          <span className="zoom-hint">
                            {node.children?.length ? "EXPLORE →" : node.level == null ? "INFO ↓" : "STATS ↓"}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SKILL DETAILS */}
                <div
                  aria-live="polite"
                  className="skill-details"
                  key={`details-${selectedSkill.id}`}
                >
                  <p className="eyebrow">SKILL INFORMATION</p>

                  <h3>{selectedSkill.name}</h3>

                  {selectedSkill.level == null ? (
                    <p className="skill-level">IN USE</p>
                  ) : (
                    <>
                      <p className="skill-level">LEVEL: {selectedSkill.level}/10</p>

                      <div className="skill-stat">
                        <div className="skill-info">
                          <strong>KNOWLEDGE</strong>
                          <span>{selectedSkill.knowledge}/10</span>
                        </div>

                        <progress
                          aria-label="Knowledge"
                          className="nes-progress is-success"
                          value={selectedSkill.knowledge}
                          max="10"
                        />
                      </div>

                      <div className="skill-stat">
                        <div className="skill-info">
                          <strong>EXPERIENCE</strong>
                          <span>{selectedSkill.experience}/10</span>
                        </div>

                        <progress
                          aria-label="Experience"
                          className="nes-progress is-warning"
                          value={selectedSkill.experience}
                          max="10"
                        />
                      </div>
                    </>
                  )}

                  <div className="skill-description">
                    <h4>DESCRIPTION</h4>
                    <p>{selectedSkill.description || " "}</p>

                    <h4>EFFECT</h4>
                    <p>{selectedSkill.effect || " "}</p>

                    <h4>UTILIZED IN</h4>
                    <p>{selectedSkill.utilizedIn}</p>
                  </div>
                </div>
              </div>
            </>
          ) : activeWindow === "inventory" ? (
            <>
              <h2 id="modal-title">INVENTORY</h2>

              <p className="quest-intro">Select a tool to see how I use it.</p>

              <div className="inventory-layout">
                {/* INVENTORY SLOTS */}
                <div className="inventory-grid">
                  {Array.from({ length: 12 }, (_, index) => {
                    const item = inventoryItems[index]

                    return (
                      <button
                        key={index}
                        type="button"
                        disabled={!item}
                        aria-pressed={
                          item
                            ? selectedInventoryItem?.id === item.id
                            : undefined
                        }
                        className={`inventory-slot ${
                          selectedInventoryItem?.id === item?.id
                            ? "selected"
                            : ""
                        } ${!item ? "empty-slot" : ""}`}
                        onClick={() => {
                          if (item) {
                            audio.play("item")
                            setSelectedInventoryItem(item)
                          }
                        }}
                        aria-label={item ? item.name : "Empty inventory slot"}
                      >
                        {item && (
                          <>
                            <span className="inventory-icon">
                              <img src={withPrefix(item.icon)} alt="" />
                            </span>

                            <span className="inventory-item-name">
                              {item.name}
                            </span>
                          </>
                        )}

                        <span className="slot-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* SELECTED ITEM INFORMATION */}
                <div
                  aria-live="polite"
                  className="inventory-details nes-container is-rounded"
                >
                  <p className="eyebrow">ITEM INFORMATION</p>

                  {selectedInventoryItem ? (
                    <>
                      <h3>{selectedInventoryItem.name}</h3>

                      <span className="inventory-type">
                        {selectedInventoryItem.type}
                      </span>

                      <div className="inventory-description">
                        <h4>DESCRIPTION</h4>
                        <p>{selectedInventoryItem.description}</p>
                      </div>
                    </>
                  ) : (
                    <p>Select an item from your inventory.</p>
                  )}
                </div>
              </div>
            </>
          ) : activeWindow === "achievements" ? (
            <>
              <h2 id="modal-title">ACHIEVEMENTS</h2>

              <p className="quest-intro">
                Education and professional experience.
              </p>

              <div className="achievement-list">
                {achievements.map((achievement) => (
                  <article className="achievement-card" key={achievement.id}>
                    <div className="achievement-heading">
                      <i className="nes-icon trophy is-small"></i>
                      <h3>{achievement.title}</h3>
                    </div>

                    <h4>{achievement.subtitle}</h4>

                    <p className="achievement-organization">
                      {achievement.organization} · {achievement.date}
                    </p>

                    {Array.isArray(achievement.description) ? (
                      <ul>
                        {achievement.description.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{achievement.description}</p>
                    )}
                  </article>
                ))}
              </div>
            </>
          ) : activeWindow === "guild" ? (
            <>
              <h2 id="modal-title">GUILD HALL</h2>

              <p className="quest-intro">
                Developer roles, collaborations and contact details.
              </p>
              <div className="guild-status nes-container is-rounded">
                <div>
                  <p className="eyebrow">PLAYER STATUS</p>
                  <h3>
                    <span className="status-indicator"></span>
                    {guildInfo.status}
                  </h3>
                </div>
                <i className="nes-icon star is-medium"></i>
              </div>
              <div className="guild-section quest-board">
                <h3 className="guild-section-title">
                  <i className="nes-icon trophy is-small"></i>
                  CURRENT QUEST
                </h3>

                <div className="guild-quest-content">
                  <p>{guildInfo.currentQuest}</p>
                  <span className="quest-rank">QUEST RANK: OPEN</span>
                </div>
              </div>
              <div className="guild-section">
                <h3 className="guild-section-title">PREFERRED ROLES</h3>

                <div className="technology-list">
                  {guildInfo.preferredRoles.map((role) => (
                    <span key={role}>{role}</span>
                  ))}
                </div>
              </div>
              <div className="guild-section">
                <h3 className="guild-section-title">PREFERRED WORK SETUP</h3>

                <div className="guild-tags">
                  {guildInfo.workSetup.map((setup) => (
                    <span className="work-tag" key={setup}>
                      {setup}
                    </span>
                  ))}
                </div>
              </div>
              <div className="guild-section">
                <h3 className="guild-section-title">WHAT I BUILD</h3>

                <div className="guild-services">
                  {guildInfo.services.map((service, index) => (
                    <div className="guild-service" key={service}>
                      <span className="service-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{service}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="guild-section contact-board">
                <h3 className="guild-section-title">ESTABLISH CONTACT</h3>

                <p className="contact-intro">
                  Have a role or project in mind? Tell me about it.
                </p>

                <div className="guild-contacts">
                  {guildInfo.contacts.map((contact) => (
                    <a
                      key={contact.name}
                      href={contact.url}
                      className="guild-contact"
                      target={contact.name === "EMAIL" ? undefined : "_blank"}
                      rel={
                        contact.name === "EMAIL"
                          ? undefined
                          : "noopener noreferrer"
                      }
                    >
                      <span className="contact-name">{contact.name}</span>
                      <span className="contact-value">{contact.value}</span>
                      <span className="contact-arrow">↗︎</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="guild-footer">
                <p>READY TO START A NEW QUEST?</p>
                <a
                  href={guildInfo.contacts[0].url}
                  className="nes-btn is-success"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  SEND A MESSAGE
                </a>
              </div>
            </>
          ) : null}
        </dialog>
      </section>
    </main>
  )
}

export function Head() {
  const title = "Briget John Gocotano | Full-Stack Developer • RPG Portfolio"
  const description =
    "Explore Briget John Gocotano’s web apps, games and programming skills through an interactive RPG character sheet."
  return (
    <>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta
        property="og:url"
        content="https://yofudesu.github.io/my-portfolio/"
      />
      <meta
        property="og:image"
        content={
          new URL(profileImage, "https://yofudesu.github.io/my-portfolio/").href
        }
      />
      <link rel="canonical" href="https://yofudesu.github.io/my-portfolio/" />
    </>
  )
}
