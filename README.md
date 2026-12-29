<div align="center">

# 🖥️ Sandeep Pokharel | Personal Portfolio

I study Cyber Operations at Dakota State University and work there as an IT Support Desk Technician. I wrote a tool for the laptops we inspect at the help desk. My own laptop hosts this site.

<h3><a href="https://sandeeppokharel.com.np/">View Live Site »</a></h3>

[![Portfolio CI](https://github.com/pokharelsandeep333-commits/Portfolio/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/pokharelsandeep333-commits/Portfolio/actions/workflows/deploy.yml)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Nginx-2496ED?logo=docker&logoColor=white)

</div>

## 🧭 Inside the portfolio

- In **Homelab → Backups**, select **Cloudflare R2**. My weekly backup lives on the same laptop as the VM. The nightly copy in R2 is the one I can restore if I lose the laptop. Select **Security events** to trace alerts through Wazuh.
- Open **Digital Sandeep** with the chat button or `Ctrl + \`. The page moves aside while you chat. Pick a Gemini model in the composer. Press Escape to close the picker or chat.
- Ask **Digital Sandeep** “Why did you build ShiftSentry?” The assistant gets its project and experience details from the same files I edit for the site.
- Under **Resume**, choose **Download PDF** to save a one-page resume with selectable text. A [direct download](https://sandeeppokharel.com.np/Sandeep-Pokharel-Resume.pdf) is generated from the same data at build time. Each project has room for a full walkthrough on the site and a shorter description on the resume.
- The site has two designs. **Classic** is the default. **Afterglow** is one I made for fun, and it shows the same content. Switch between them in the footer, or [open Afterglow directly](https://sandeeppokharel.com.np/?view=afterglow).

## 🧰 Selected projects

| Project | What I built |
| --- | --- |
| 🛡️ [ShiftSentry](https://github.com/pokharelsandeep333-commits/ShiftSentry) | I needed to know whether I could pick up another campus shift. ShiftSentry adds my scheduled hours to the hours I've worked and checks the total against my weekly cap. |
| 💻 [DQA Automation Suite](https://github.com/pokharelsandeep333-commits/DQA-Automation) | We used to type serial numbers, battery stats, and storage details by hand. My PowerShell and WPF tool reads them through WMI/CIM when a technician starts a laptop inspection. |
| ☁️ [SandeepCloud](https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC) | My servers were live before I wrote any Terraform for them. The repo manages my Cloudflare zone and an Azure VM, scans every pull request, and holds the scripts that restore SandeepCloud from a backup. |
| 🔎 [Home SOC Lab](https://github.com/pokharelsandeep333-commits/wazuh-home-soc) | I write Wazuh detection rules for my own servers. The repo includes the test events I replay to check that the rules still catch what they should. |
| 📚 [Private RAG Search Engine](https://github.com/pokharelsandeep333-commits/Molecular-Zettelkasten) | I can ask a question about my Obsidian vault. The app searches local embeddings for relevant notes and sends those notes to Gemini with my question. |

## 🗺️ How a request reaches the site

```mermaid
flowchart LR
    browser["Visitor's browser"]
    browser -->|Page and assets| tunnel["Cloudflare Tunnel"]
    tunnel --> web["Nginx on SandeepCloud"]
    web -->|POST /api/chat| chat["Portfolio Node API"]
    chat -->|Limits and budgets| redis["Private Redis"]
    chat -->|Generate reply| gemini["Google Gemini"]
```

Vite builds the React site into static files. Nginx serves them from a Docker container on my Ubuntu Hyper-V VM. On desktop, the opening video plays silently and pauses when you scroll past it. Phones download a WebP portrait instead.

The Node API runs beside the static site on SandeepCloud. Nginx supplies the visitor address. Private Redis admits 10 requests per rolling minute per IP and counts each question sent to Gemini once against daily budgets. If Redis is unavailable, the API returns 503 and the static site still works. Published project overviews and selected starter questions can be answered from portfolio data. Other questions send up to 16 recent messages to Gemini with an 800-token output cap.

The API tries the model the visitor picked, Gemini 4 Hydrogen by default. If that model is busy or slow, it tries the others, fastest first, and the chat says which one answered. Each attempt has 7 seconds within a 12-second overall deadline. Each attempt uses the Interactions API with storage disabled. [Model calls](server/gemini.js) · [HTTP and fallback tests](server/chat.test.js)

## 🚀 Run locally

Use a current Node.js 22 LTS release and npm. The portfolio, homelab map, and printable resume run locally without service credentials.

```sh
git clone https://github.com/pokharelsandeep333-commits/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). For chat, also start a private Redis instance and run `npm run dev:api` in a second terminal. Vite proxies `/api/chat` to port 3001. The API reads the ignored `.env.chat` file locally.

| Variable | Where it belongs | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | API runtime | Portfolio-specific Gemini key. |
| `REDIS_URL` | API runtime | Defaults to local Redis on port 6379. Compose supplies the private Redis service address. |
| `CHAT_DAILY_PER_IP`, `CHAT_DAILY_TOTAL` | API runtime, optional | Questions sent to Gemini per UTC day. Defaults are 30 per visitor IP and 300 overall. |
| `VITE_FORMSPREE_URL` | Frontend build | Public contact form endpoint. Without it, the form opens a draft in the visitor’s email app. |

## 🔄 Checks and deployment

```sh
npm run lint
npm test
npm run build
```

Pull requests run ESLint, a production dependency audit, Gitleaks, and Vitest. On `main`, GitHub Actions builds the Nginx and Node images, runs a report-only Trivy scan on each, and pushes both images to Docker Hub. Watchtower on SandeepCloud checks for an update every five minutes. [Release workflow](.github/workflows/deploy.yml) · [Weekly image scan](.github/workflows/scan-published-image.yml)

## 📁 Where to make a change

| To change | Start here |
| --- | --- |
| Bio, experience, education, or skills | [Profile data](src/data/skills.js) |
| Project cards, resume descriptions, or the project facts available to chat | [Project data](src/data/projects.js) |
| Homelab services and routes | [Map data](src/data/homelab.js) · [Map design notes](docs/homelab-map.md) |
| Classic or Afterglow styles | [Classic](src/classic.css) · [Afterglow](src/afterglow.css) · [Shared styles](src/index.css) · [Design switch](src/design.js) |
| Resume layout or print styles | [Downloadable PDF](tools/resume.js) · [Resume view](src/components/ResumeView.jsx) · [Print styles](src/index.css) |
| Chat behavior or model order | [Chat API](server/app.js) · [Hosting decision](docs/adr/0002-sandeepcloud-chat.md) |
