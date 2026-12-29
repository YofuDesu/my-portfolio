import * as React from "react"
import { Link } from "gatsby"

export default function NotFoundPage() {
  return (
    <main className="game-page">
      <section className="game-container">
        <header className="game-header">
          <div>
            <p className="eyebrow">ERROR 404</p>
            <h1>OFF THE MAP</h1>
          </div>
        </header>
        <p>
          This page is missing. Return to the character sheet to pick another
          quest.
        </p>
        <Link className="nes-btn menu-button" to="/">
          BACK TO CHARACTER
        </Link>
      </section>
    </main>
  )
}

export const Head = () => <title>Page not found | Briget John Gocotano</title>
