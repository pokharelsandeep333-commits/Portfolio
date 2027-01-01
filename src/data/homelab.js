// Public architecture snapshot, cross-checked against the owning repositories
// and project notes on 2027-01-01. Provenance: docs/homelab-map.md.
// Intentionally contains no private addresses, management URLs or credentials.
const iac = 'https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC'
const soc = 'https://github.com/pokharelsandeep333-commits/wazuh-home-soc'

export const homelab = {
  heading: 'A small laptop.',
  headingAccent: 'A whole lot running.',
  intro: 'The infrastructure behind my projects, from the public web to my private home SOC. Pick a route, then select a service to see how it fits.',
  date: 'January 2027',
  host: 'One physical homelab laptop',
  caveat: 'Architecture snapshot, not a live status dashboard. Moving lines show the direction of traffic.',
  boundary: 'The VM and my private services share this laptop. The AWS server, the Azure server, and R2 are outside it.',
  instruction: 'Select any service to explore it.',
}

export const labNodes = {
  cloudflare: {
    name: 'Cloudflare', caption: 'Public HTTPS + tunnel', icon: 'cloud', location: 'Outside the homelab',
    description: 'Visitors reach my public sites through Cloudflare. Inside the VM, cloudflared opens an outbound tunnel and carries requests to Nginx.',
    decision: 'With a tunnel, the VM needs no public IP address and my router needs no port forwarding.',
    facts: ['Terraform manages the DNS records and the tunnel.', 'Nginx routes each hostname to its application.'],
    links: [{ label: 'Read the infrastructure code', href: iac + '/tree/main/envs/cloudflare' }],
  },
  tailscale: {
    name: 'Tailscale', caption: 'Private administration', icon: 'network', location: 'Private device network',
    description: 'My own devices reach the servers and their dashboards over Tailscale, a private network built on WireGuard.',
    decision: 'Visitors and administration use separate paths, so none of the dashboards need a public address. An access policy decides which device can reach which port.',
    facts: ['Wazuh, Beszel, Portainer, and Jellyfin open over private HTTPS.', 'SSH to the servers runs over Tailscale too.'],
    links: [{ label: 'Read the network design', href: soc }],
  },
  vm: {
    name: 'SandeepCloud', caption: 'Ubuntu VM / Hyper-V', icon: 'server', location: 'Homelab laptop / Hyper-V',
    description: 'This Ubuntu VM runs my public applications in Docker. I moved it from AWS to the homelab in October 2026 using cloud-init, an encrypted backup, and a Cloudflare Tunnel.',
    decision: 'Public applications get their own VM, so they stay separate from everything else on the laptop.',
    facts: ['Nginx fronts Nextcloud, Portfolio, ShiftSentry, and the RAG app.', 'In December 2026 I restored it on a new Azure VM in about half an hour as a drill.'],
    links: [{ label: 'Read about SandeepCloud', href: '/sandeepcloud' }, { label: 'See how the VM is built', href: iac + '/tree/main/server/homelab/hyperv' }],
  },
  nextcloud: {
    name: 'Nextcloud', caption: 'Files + sync', icon: 'files', location: 'SandeepCloud VM / Docker',
    description: 'My self-hosted cloud drive keeps files in sync between my laptop and phone. Nextcloud runs with MariaDB and Redis behind Nginx.',
    decision: 'I wanted to manage the storage and the user accounts myself. The nightly backup includes both the files and a database dump.',
    facts: ['Public HTTPS arrives through the Cloudflare Tunnel.', 'The app and its data moved here from EC2.'],
    links: [{ label: 'Open Nextcloud', href: 'https://drive.sandeeppokharel.com.np/' }],
  },
  portfolio: {
    name: 'Portfolio', caption: 'The site you are on', icon: 'code', location: 'SandeepCloud VM / Docker',
    description: 'Nginx serves this React site as static files from a Docker image. The Digital Sandeep chat API runs beside it in its own Node container.',
    decision: 'The chat API keeps the Gemini key on the server. A private Redis instance limits requests per visitor and caps the daily total.',
    facts: ['GitHub Actions tests and builds both images.', 'Watchtower pulls the published images into the VM.'],
    links: [{ label: 'View the portfolio source', href: 'https://github.com/pokharelsandeep333-commits/Portfolio' }],
  },
  shiftsentry: {
    name: 'ShiftSentry', caption: 'Shifts + earnings', icon: 'clock', location: 'SandeepCloud VM / Docker',
    description: 'My shift tracker adds up planned and worked hours across campus jobs and estimates the pay. The Next.js app runs here in Docker. Sign-in and the Postgres database are on Supabase.',
    decision: 'Row Level Security keeps each account\'s records separate, and Postgres checks the weekly limits again after the app does.',
    facts: ['Requests use the same Cloudflare and Nginx route as my other sites.', 'It installs on a phone from the browser.'],
    links: [{ label: 'Read about ShiftSentry', href: '/shiftsentry' }, { label: 'Open ShiftSentry', href: 'https://sentry.sandeeppokharel.com.np/' }],
  },
  rag: {
    name: 'Private RAG', caption: 'Search my own notes', icon: 'search', location: 'SandeepCloud VM / Docker',
    description: 'This app searches my Obsidian notes by meaning, then gives the matching text to Gemini to answer from.',
    decision: 'The search runs inside the app, so there is no vector database to maintain. Firebase handles sign-in and chat history.',
    facts: ['Transformers.js embeds each question on the server.', 'Cloudflare Access checks visitors before they reach the app.'],
    links: [{ label: 'Read the RAG implementation', href: 'https://github.com/pokharelsandeep333-commits/Molecular-Zettelkasten' }],
  },
  watchtower: {
    name: 'Watchtower', caption: 'Image delivery', icon: 'package', location: 'SandeepCloud VM / Docker',
    description: 'After a project\'s checks pass, GitHub Actions publishes its Docker image. Watchtower looks for new images every five minutes and updates the containers.',
    decision: 'The VM pulls each release itself, so GitHub never needs SSH access to it.',
    facts: ['GitHub Actions pushes the images to Docker Hub.', 'Application data lives outside the containers that get replaced.'],
    links: [{ label: 'Read the deployment setup', href: iac + '/tree/main/server' }],
  },
  kuma: {
    name: 'Uptime Kuma', caption: 'Service checks + heartbeat', icon: 'chart', location: 'Azure VM / Docker',
    description: 'Uptime Kuma checks my services from Azure and expects a regular heartbeat from the Wazuh health check and the nightly backups. If one goes quiet, I get a Discord message.',
    decision: 'I moved it off the homelab in December 2026 so it can still alert me when the laptop or my home internet is down.',
    facts: ['It shares a small Azure VM with my DNS server.', 'Its dashboard is private.'],
    links: [{ label: 'Read the service configuration', href: iac + '/tree/main/server/adblocker' }],
  },
  dns: {
    name: 'Encrypted DNS', caption: 'Public ad-blocking DNS', icon: 'globe', location: 'Azure VM / Docker',
    description: 'AdGuard Home answers DNS over HTTPS and TLS for my phones and for anyone else who wants to use it. It blocks ads, trackers, and known malicious sites.',
    decision: 'It has its own small Azure VM, built with Terraform, so it keeps working when my laptop is off.',
    facts: ['A Wazuh agent on this server reports to the home SOC.', 'The query log masks client addresses and keeps 7 days.'],
    links: [{ label: 'Set it up on your device', href: 'https://dns.sandeeppokharel.com.np/' }, { label: 'Read the Terraform', href: iac + '/tree/main/envs/azure-adblocker' }],
  },
  wazuh: {
    name: 'Wazuh', caption: 'Security events', icon: 'shield', location: 'AWS EC2 / Docker',
    description: 'The Wazuh manager, indexer, and dashboard run on their own AWS server, built with Terraform. Agents report security events from the SandeepCloud VM, the Azure server, and the Windows laptop.',
    decision: 'I moved it off the laptop in January 2027, so it keeps watching when my home loses power or internet. The server has no inbound rules, and agents reach it over Tailscale.',
    facts: ['It watches file changes, logins, web requests, and Docker events.', 'The public repo has 42 custom rules and 52 replay tests.'],
    links: [{ label: 'Read about the home SOC', href: '/home-soc' }, { label: 'Explore my detections', href: soc }, { label: 'Read the Terraform', href: iac + '/tree/main/envs/aws-wazuh' }],
  },
  hermes: {
    name: 'Hermes', caption: 'AI alert triage', icon: 'search', location: 'AWS EC2 / next to Wazuh',
    description: 'An AI agent reads new Wazuh alerts every five minutes and messages me on Telegram only when one needs me.',
    decision: 'Attackers can write part of a log line, so the job that reads alerts has no tools that touch the server.',
    facts: ['A script filters and groups the alerts first, so the agent wakes only for something new.', 'Serious alerts still go straight from Wazuh to Discord.'],
    links: [{ label: 'Read how the triage works', href: soc + '/blob/main/docs/10-ai-triage.md' }],
  },
  beszel: {
    name: 'Beszel', caption: 'Resource history', icon: 'chart', location: 'Homelab laptop / WSL / Docker',
    description: 'One private dashboard keeps CPU, memory, and disk history for my servers and laptops.',
    decision: 'I check the history before I change a memory or CPU limit. The Linux agents read container statistics through a filtered gateway, so they never get direct access to the Docker socket.',
    facts: ['Windows and WSL are tracked as separate machines.', 'Agents on other machines report over Tailscale.'], links: [],
  },
  portainer: {
    name: 'Portainer', caption: 'Container management', icon: 'containers', location: 'Homelab laptop / WSL / Docker',
    description: 'Portainer is a private web interface for the Docker containers that run in WSL.',
    decision: 'Anyone who controls Portainer controls the containers, so it opens only over Tailscale and still asks for a login.',
    facts: ['It manages the WSL containers only.'], links: [],
  },
  calendar: {
    name: 'Home Hub', caption: 'Calendar feed to Roku', icon: 'calendar', location: 'Homelab laptop / WSL / Docker',
    description: 'I built a clock and screensaver for my Roku that shows the weather and my day. This small feed turns my calendar into the agenda it displays.',
    decision: 'The private calendar address stays on the homelab. The Roku receives only the finished agenda, which rolls forward to tomorrow when today is done.',
    facts: ['The feed runs in Docker, and the interface runs on the Roku.', 'The Roku gets its weather from Open-Meteo.'], links: [],
  },
  rest: {
    name: 'rest-server', caption: 'Weekly local backup', icon: 'database', location: 'Homelab laptop / WSL / Docker',
    description: 'A restic rest-server receives an encrypted backup from the SandeepCloud VM every week.',
    decision: 'It is append-only: the VM can add snapshots but can\'t delete old ones, even if someone breaks into it.',
    facts: ['The nightly copy in R2 is the one kept off this laptop.'],
    links: [{ label: 'Read the backup design', href: iac + '/tree/main/server/backup' }],
  },
  jellyfin: {
    name: 'Jellyfin', caption: 'Native Windows media server', icon: 'play', location: 'Homelab laptop / native Windows',
    description: 'Jellyfin streams my own music and video to my laptop, Roku, and iPhone.',
    decision: 'It runs directly on Windows, outside Docker and WSL. The Roku reaches it over the home network, and my other devices use Tailscale.',
    facts: ['On the iPhone I use Finamp for music and downloads.'], links: [],
  },
  windows: {
    name: 'Windows host', caption: 'Wazuh + Beszel agents', icon: 'server', location: 'Physical homelab laptop / Windows 11',
    description: 'Windows is the physical host for Hyper-V, WSL, and Jellyfin. Its Wazuh agent reports security events, and its Beszel agent reports resource use.',
    decision: 'Hyper-V and WSL let one laptop run the public applications and my private services in separate environments.',
    facts: ['Hardening raised its CIS benchmark score from 25% to 45%.'], links: [],
  },
  r2: {
    name: 'Cloudflare R2', caption: 'Nightly off-device backup', icon: 'database', location: 'Outside the homelab',
    description: 'Restic encrypts the VM backup before sending it to R2 each night, away from the laptop and my home network.',
    decision: 'The weekly backup and the VM share one laptop. R2 is the copy I would restore from if I lost it.',
    facts: ['I restored from it in the December 2026 drill.'],
    links: [{ label: 'Read the restore workflow', href: iac + '/tree/main/server/backup' }],
  },
  discord: {
    name: 'Discord', caption: 'Security notifications', icon: 'message', location: 'Private notification channel',
    description: 'High-severity Wazuh alerts land in a private Discord channel. Uptime Kuma posts there when Wazuh itself goes down or recovers.',
    decision: 'Each custom alert points to a playbook entry that says what it means and what to check next.',
    facts: ['After tuning, I get about two alerts a day at most.'],
    links: [{ label: 'Read the SOC documentation', href: soc }],
  },
}

export const labRoutes = [
  { id: 'web', label: 'Web requests', icon: 'globe', color: '#FFC72C', selected: 'vm',
    summary: 'A request reaches the apps through an outbound tunnel.',
    steps: ['Visitor', 'Cloudflare', 'Tunnel + Nginx', 'Application'],
    nodes: ['cloudflare', 'vm', 'nextcloud', 'portfolio', 'shiftsentry', 'rag'],
    edges: [['cloudflare', 'vm']],
    note: 'Cloudflared opens the connection from inside the VM, and requests come back through it. No inbound port is open.' },
  { id: 'private', label: 'Private access', icon: 'network', color: '#94BDFF', selected: 'tailscale',
    summary: 'My own devices take a separate route to management tools.',
    steps: ['My devices', 'Tailscale', 'SSH + private HTTPS'],
    nodes: ['tailscale', 'vm', 'wazuh', 'beszel', 'portainer', 'jellyfin', 'kuma'],
    edges: [['tailscale', 'vm'], ['tailscale', 'portainer'], ['tailscale', 'jellyfin'], ['tailscale', 'wazuh']],
    note: 'Tailscale controls the network path. Each service still asks for its own login.' },
  { id: 'security', label: 'Security events', icon: 'shield', color: '#74D6BC', selected: 'wazuh',
    summary: 'Activity on each server becomes something I can investigate.',
    steps: ['Windows / VM / Azure', 'Wazuh on AWS', 'Discord / Telegram'],
    nodes: ['vm', 'windows', 'dns', 'wazuh', 'hermes', 'discord'],
    edges: [['vm', 'wazuh'], ['windows', 'wazuh'], ['dns', 'wazuh'], ['wazuh', 'hermes'], ['wazuh', 'discord']],
    note: 'Agents on all three machines send their events to Wazuh over Tailscale. It posts the high-severity ones to Discord, and Hermes reads the new ones and messages me on Telegram when one needs me.' },
  { id: 'backups', label: 'Backups', icon: 'database', color: '#C3AAFF', selected: 'r2',
    summary: 'Encrypted snapshots go to two places, on different schedules.',
    steps: ['SandeepCloud VM', 'restic encryption', 'R2 nightly / local weekly'],
    nodes: ['vm', 'rest', 'r2'], edges: [['vm', 'rest'], ['vm', 'r2']],
    note: 'R2 holds the copy that is off this laptop. The weekly copy stays on the homelab.' },
]

export const labGroups = {
  apps: ['nextcloud', 'portfolio', 'shiftsentry', 'rag', 'watchtower'],
  wsl: ['beszel', 'portainer', 'calendar', 'rest'],
  external: ['wazuh', 'hermes', 'dns', 'discord', 'kuma', 'r2'],
}

export const labDelivery = {
  title: 'From commit to container',
  steps: ['GitHub Actions', 'Docker Hub', 'Watchtower'],
  description: 'The checks pass, GitHub Actions publishes an image, and the VM picks it up within five minutes.',
}
