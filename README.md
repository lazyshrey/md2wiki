# md2wiki

A real-time Markdown to MediaWiki Wikitext converter built with Next.js and Tailwind CSS. 

[![Discord](https://img.shields.io/badge/Discord-Lazy%20Devs-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/cNBReEyvK)
[![License-MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

---

## About the Project

**md2wiki** is a developer tool designed for Wikipedia editors and contributors. Writing long drafts or documentation offline in Markdown is standard, but publishing them on Wikipedia requires converting them into MediaWiki's native Wikitext markup. 

This application provides a real-time web interface that parses Markdown and compiles it into clean, compliant Wikitext instantly.

![Showcase Preview](assets/preview.png)

---

## Key Features

* **Real-time Translation:** Type or paste Markdown in the left editor and watch the formatted Wikitext compile on the right with zero lag.
* **Smart Heading Shift:** Auto-shifts Markdown heading levels down by one (e.g., Markdown `#` becomes Wiki `== H2 ==`) to prevent duplicate H1 page titles on Wikipedia.
* **Repository Importer:** Enter a GitHub or GitLab repository URL, and the tool will fetch and translate the README file automatically.
* **Sandbox Publishing:** Log in securely via Wikimedia Single User Login (SUL) OAuth 2.0 to save your converted Wikitext directly to your Wikipedia user sandbox page.
* **State Persistence:** Your progress is automatically cached in the browser's local storage, preventing data loss if you refresh the page or navigate away.

---

## Local Development (Run on Localhost)

To run the application locally on your machine, follow these steps:

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (Optional)
If you want to use SUL Sandbox publishing locally, copy `.env.example` or create a `.env` file:
```env
WIKIMEDIA_CLIENT_ID=your_oauth_consumer_token
WIKIMEDIA_CLIENT_SECRET=your_oauth_secret_token
SESSION_SECRET=your_session_encryption_key
WIKIMEDIA_REDIRECT_URI=http://localhost:8000/api/auth/callback
```
*Note: If no `.env` is configured, the application automatically runs in **Mock SUL Mode** for safe local testing.*

### 3. Start the Server
```bash
npm run dev
```
Open **[http://localhost:8000](http://localhost:8000)** in your browser.

---

## Command Line Interface (CLI)

You can also run the translator directly via the command line to convert local files:

```bash
npm run parse -- <path-to-markdown-file>
```

**Example:**
```bash
npm run parse -- draft.md > output.wiki
```
*Smart heading shifts and Wikipedia link conversions are enabled by default on CLI runs.*
