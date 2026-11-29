import React from "react";

export default function NexusForm() {
  return (
    <>
      <style>{`
        :root {
          --bg-dark: #090506;
          --card-bg: rgba(18, 8, 10, 0.88);
          --input-bg: rgba(12, 7, 8, 0.9);
          --border-subtle: rgba(255, 255, 255, 0.08);
          --red-primary: #d91e2a;
          --red-glow: rgba(220, 30, 42, 0.45);
          --yellow-active: #ffd23f;
          --text-main: #f4f1f1;
          --text-muted: #8e8587;
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          min-height: 100vh;
          background-color: #0b0b0d;
          color: #f3f4f6;
          padding: 2rem;
          font-family: 'JetBrains Mono', monospace;
          position: relative;
          overflow-x: hidden;
          display: flex;
          flex-direction: column;
        }

        /* Dot matrix + subtle scanlines + red side/edge glow */
        body::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          background-image:
            radial-gradient(rgba(255, 200, 120, 0.16) 1px, transparent 1px),
            repeating-linear-gradient(
              to bottom,
              rgba(255, 255, 255, 0.015) 0px,
              rgba(255, 255, 255, 0.015) 1px,
              transparent 1px,
              transparent 4px
            );
          background-size: 48px 48px, 100% 4px;
          z-index: 0;
        }

        body::after {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          box-shadow:
            inset 0 0 110px rgba(190, 20, 30, 0.35),
            inset 24px 0 60px -20px rgba(230, 35, 45, 0.4),
            inset -24px 0 60px -20px rgba(230, 35, 45, 0.4);
          z-index: 1;
        }

        .topbar {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 28px;
        }

        .badge {
          background: var(--red-primary);
          color: #fff;
          font-family: 'Chakra Petch', sans-serif;
          font-style: italic;
          font-weight: 700;
          font-size: 1.1rem;
          letter-spacing: 0.06em;
          padding: 6px 14px;
          border-radius: 5px;
          box-shadow: 0 0 20px var(--red-glow);
        }

        .back-link {
          color: var(--text-muted);
          text-decoration: none;
          font-size: 0.78rem;
          letter-spacing: 0.14em;
          transition: color 0.2s ease;
        }

        .back-link:hover {
          color: var(--text-main);
        }

        .container {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 720px;
          margin: 12px auto 48px;
          padding: 0 20px;
        }

        .header {
          text-align: center;
          margin-bottom: 28px;
        }

        .intake-tag {
          color: rgba(255, 90, 90, 0.75);
          font-size: 0.75rem;
          letter-spacing: 0.22em;
          margin-bottom: 10px;
        }

        h1 {
          font-family: 'Chakra Petch', sans-serif;
          font-style: italic;
          font-weight: 700;
          font-size: clamp(2rem, 5vw, 3.1rem);
          letter-spacing: 0.03em;
          line-height: 1.05;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .subtitle {
          color: var(--text-muted);
          font-size: 0.82rem;
        }

        .panel {
          background: var(--card-bg);
          border: 1px solid rgba(220, 40, 50, 0.25);
          border-radius: 10px;
          padding: 28px;
          box-shadow:
            0 20px 50px rgba(0, 0, 0, 0.75),
            0 0 35px rgba(180, 20, 30, 0.15);
          backdrop-filter: blur(8px);
        }

        .grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px 20px;
          margin-bottom: 22px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .grid-2 .field {
          margin-bottom: 0;
        }

        label.form-label {
          font-size: 0.7rem;
          letter-spacing: 0.14em;
          color: #a79d9f;
          text-transform: uppercase;
        }

        input[type="text"],
        input[type="email"],
        input[type="tel"],
        textarea {
          width: 100%;
          background: var(--input-bg);
          border: 1px solid var(--border-subtle);
          border-radius: 5px;
          padding: 12px 14px;
          color: var(--text-main);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        input::placeholder,
        textarea::placeholder {
          color: #5d5557;
        }

        input:focus,
        textarea:focus {
          border-color: rgba(255, 210, 63, 0.65);
          box-shadow: 0 0 0 3px rgba(255, 210, 63, 0.12);
        }

        textarea {
          min-height: 105px;
          resize: vertical;
        }

        .branch-group {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 2px;
        }

        .branch-option input[type="radio"] {
          display: none;
        }

        .branch-btn {
          display: inline-block;
          padding: 10px 18px;
          border-radius: 5px;
          border: 1px solid var(--border-subtle);
          background: var(--input-bg);
          color: #b8aeb0;
          font-size: 0.76rem;
          letter-spacing: 0.14em;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .branch-btn:hover {
          border-color: rgba(255, 255, 255, 0.22);
          color: var(--text-main);
        }

        .branch-option input[type="radio"]:checked + .branch-btn {
          background: var(--yellow-active);
          color: #141006;
          border-color: var(--yellow-active);
          font-weight: 700;
          box-shadow: 0 0 22px rgba(255, 210, 63, 0.45);
        }

        .submit-btn {
          margin-top: 6px;
          background: var(--red-primary);
          color: #fff;
          border: none;
          border-radius: 5px;
          padding: 13px 24px;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          font-size: 0.78rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 0 24px var(--red-glow);
          transition: transform 0.15s ease, background 0.2s ease, box-shadow 0.2s ease;
        }

        .submit-btn:hover {
          background: #ef2633;
          box-shadow: 0 0 30px rgba(239, 38, 51, 0.65);
        }

        .submit-btn:active {
          transform: scale(0.98);
        }

        @media (max-width: 600px) {
          .grid-2 {
            grid-template-columns: 1fr;
          }
          .panel {
            padding: 20px;
          }
        }
      `}</style>

      <form style={{ position: "relative", zIndex: 2 }}>
        <label>Name</label>
        <br />
        <input type="text" />
        <br />
        <label>Email</label>
        <input type="email" />
        <br />
        <label>Phone</label>
        <br />
        <input type="tel" placeholder="+201234567892" />
        <br />
        <label>university</label>
        <input type="text" />
        <label>Faculty</label>
        <input type="text" />
        <label>Major</label>
        <input type="text" />
        <div>
          <label htmlFor="Year">Year:</label>
        </div>

        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <button type="button" className="submit-btn">
            Submit
          </button>
        </div>
      </form>
    </>
  );
}