// ============================================================
//  DATA: Projects
//  Only real, built and shipped projects. No planned or group work.
//  `art` picks the picture in public/objects.webp (Afterglow), left to right, top to bottom.
//  `page` links the card to its write-up in src/data/pages.js.
//  Facts checked against the owning repositories on 2026-12-29.
// ============================================================

export const projects = [
  {
    title: "SandeepCloud",
    status: "Production",
    badge: "badge-production",
    art: 0,
    page: "/sandeepcloud",
    description:
      "SandeepCloud is my own cloud, built as infrastructure as code: its setup is written in files, so I can rebuild it on a new machine. Terraform manages the Cloudflare side (DNS, the tunnel, and access rules) and the Azure VM behind my DNS server. Cloud-init and Docker Compose set up the main server, an Ubuntu VM on my homelab laptop. It runs this site, my Nextcloud drive, ShiftSentry, and my private RAG engine. It started on AWS EC2, and I moved it home in October 2026.",
    highlights: [
      "Publishes five hostnames through one outbound Cloudflare Tunnel, so the server needs no public IP address or open inbound ports.",
      "Moved off AWS using cloud-init and an encrypted restic backup, with a test restore before I switched DNS.",
      "Brought a live AWS stack of 58 resources and my Cloudflare zone under Terraform with import blocks, without replacing a single resource.",
      "Scans every pull request with TFLint, Checkov, Trivy, and gitleaks. A finding fails the build unless the code skips it with a written reason.",
      "Worked through the first scan's 25 findings: 7 fixed and 18 accepted, each with its reason in the code.",
      "Runs terraform apply by hand after I read the plan. CI holds no cloud credentials, and every GitHub Action is pinned to a full commit SHA.",
      "Encrypts a backup every night and sends it to Cloudflare R2. A second copy goes to append-only storage every week.",
      "Passed a recovery drill in December 2026: I restored it from backup on a new Azure VM in about half an hour, and every file matched the live copy.",
    ],
    stack: ["Terraform", "Hyper-V", "Docker Compose", "Nginx", "Cloudflare Tunnel", "Cloudflare R2", "Microsoft Azure", "AWS", "GitHub Actions", "Checkov", "Trivy", "TFLint", "gitleaks", "restic", "cloud-init", "Tailscale", "Ubuntu 24.04", "UFW", "Bash"],
    github: "https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC",
    // The server has no page of its own to open; its apps have their own cards.
    demo: null,
    resumeStack: ["Terraform", "Cloudflare", "Microsoft Azure", "GitHub Actions"],
    resumeDescription: "My self-hosted cloud as infrastructure as code: Terraform, CI scanning, and restore scripts for the server, its Cloudflare zone, and an Azure VM.",
    resumeHighlights: [
      "Built my own cloud as infrastructure as code with Terraform, cloud-init, and Docker Compose, behind a Cloudflare Tunnel with no open inbound ports.",
      "Brought a live AWS stack of 58 resources and a Cloudflare zone under Terraform without replacing any of them.",
      "Set up Checkov, Trivy, TFLint, and gitleaks on every pull request, so an unexplained finding fails the build.",
      "Restored my cloud server from an encrypted backup on a new Azure VM in about half an hour.",
    ],
  },
  {
    title: "Nextcloud",
    status: "Production",
    badge: "badge-production",
    hideOnResume: true,
    art: 6,
    description:
      "I got tired of trusting Google and Microsoft with my files, so I set up my own cloud drive with Nextcloud. I use it every day from my laptop and phone. It works like Google Drive, except the files stay on my own server.",
    highlights: [
      "Runs Nextcloud in Docker on SandeepCloud, with MariaDB for its database and Redis for file locking.",
      "Keeps MariaDB and Redis on an internal Docker network with no route to the internet.",
      "Limits login attempts in Nginx and answers 404 to requests for hidden files.",
      "Dumps the database every night and checks that the dump is complete before the encrypted backup runs.",
      "Handles accounts and permissions for multiple users on one server.",
    ],
    stack: ["Nextcloud", "MariaDB", "Redis", "Docker Compose", "Nginx", "Cloudflare Tunnel", "restic"],
    github: "https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC/tree/main/server/sandeepcloud",
    demo: "https://drive.sandeeppokharel.com.np/",
    resumeStack: ["Nextcloud", "MariaDB", "Redis", "Docker Compose"],
    resumeDescription: "A self-hosted Nextcloud file server on my homelab, published through a Cloudflare Tunnel and backed up every night.",
    resumeHighlights: [
      "Run Nextcloud, MariaDB, and Redis in Docker Compose on an Ubuntu 24.04 Hyper-V VM, migrated from AWS EC2.",
      "Publish it through a Cloudflare Tunnel, so the server needs no public IP or open inbound ports.",
    ],
  },
  {
    title: "Home SOC Lab (Wazuh SIEM)",
    status: "Production",
    badge: "badge-production",
    art: 1,
    page: "/home-soc",
    description:
      "Once I had two servers and an AWS account on the public internet, I realized I would only find a break-in by luck. So I built my own home SOC. Wazuh runs in Docker on my homelab laptop and collects security events from the SandeepCloud VM, my DNS server on Azure, and the Windows laptop itself. The agents report over a private Tailscale network. I wrote my own detection rules, tuned out the false alarms, and send every serious alert to a private Discord channel.",
    highlights: [
      "Tested detection by attacking my own servers: failed SSH logins, then a successful one, then a new user. Wazuh linked them into one level 15 alert.",
      "Published 36 custom rules in an MIT-licensed repo with 8 rebuild guides. GitHub Actions replays 42 test events through a clean Wazuh manager on every push.",
      "Wrote rules for bots that probe for .env and .git secrets. The alert escalates when a probe succeeds or one address keeps trying.",
      "Tuned out about 14,000 health-check alerts a day, with tests showing that a shell in the same containers still alerts.",
      "Raised the Ubuntu web server's CIS benchmark score from 53% to 65% and the Windows host's from 25% to 45%.",
      "Found a bug in Wazuh's own CIS policy along the way and reported it upstream as wazuh/wazuh#40275.",
      "Built a watcher that checks Wazuh every five minutes, restarts it when its processes die, and reports to an uptime monitor on another server.",
      "Monitored my AWS account through CloudTrail until I retired it in December 2026, with rules for root logins, new IAM users and keys, MFA removal, and log tampering.",
    ],
    stack: ["Wazuh", "Docker", "Tailscale", "WSL2", "Ubuntu", "Windows 11", "AWS CloudTrail", "CIS Benchmarks", "MITRE ATT&CK", "GitHub Actions", "Discord Webhooks"],
    github: "https://github.com/pokharelsandeep333-commits/wazuh-home-soc",
    // The dashboard is bound to localhost on purpose, so there is nothing public to link.
    demo: null,
    resumeStack: ["Wazuh", "Tailscale", "Docker", "GitHub Actions"],
    resumeDescription: "A home SOC built on Wazuh that monitors two Linux servers and a Windows host over a private Tailscale network.",
    resumeHighlights: [
      "Deployed Wazuh SIEM in Docker to monitor two Linux servers and a Windows host over a private Tailscale network.",
      "Published 36 custom detection rules, with 42 test events that GitHub Actions replays on every push.",
      "Tuned out about 14,000 daily false alerts and raised a server's CIS benchmark score from 53% to 65%.",
    ],
  },
  {
    title: "ShiftSentry",
    status: "Production",
    badge: "badge-production",
    art: 2,
    page: "/shiftsentry",
    description:
      "I work multiple jobs on campus and kept losing track of how close I was to my weekly hour cap until it was already too late, so I built ShiftSentry. It adds the shifts I've planned to the hours I've worked, warns me at 80% of a limit, and refuses a shift that would go over. It also works out gross pay, taxes, and deductions so I know what actually lands in my account. It runs in the browser and installs on a phone like an app.",
    highlights: [
      "Tracks worked and planned shifts across multiple jobs, each with its own pay rate, deductions, and weekly hour cap.",
      "Checks each limit in the app and again in Postgres, so a write that skips the app is still refused.",
      "Shows this week's pay, the next paycheck, and earnings by month, with timesheets that export to CSV.",
      "Keeps every user's data private to their own account with Supabase Row Level Security.",
      "Stores money as whole cents and splits overnight shifts at local midnight, so weekly and monthly totals agree.",
      "Runs unit, database, and browser tests on every pull request, plus type checks, secret scanning, and CodeQL.",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Supabase Auth", "PostgreSQL", "Row Level Security", "Prisma 7", "Tailwind CSS v4", "Recharts", "Zod", "Docker", "GitHub Actions", "CodeQL", "Trivy"],
    github: "https://github.com/pokharelsandeep333-commits/ShiftSentry",
    demo: "https://sentry.sandeeppokharel.com.np/",
    resumeStack: ["Next.js 16", "Supabase", "Prisma", "Docker"],
    resumeHighlights: [
      "Built a shift, hours, and pay tracker for people with several jobs, using Next.js, TypeScript, and Supabase Postgres.",
      "Enforced weekly hour limits in both the app and Postgres, and isolated each user's data with Row Level Security.",
      "Automated tests, CodeQL and Trivy scans, database migrations, and Docker releases with GitHub Actions.",
    ],
  },
  {
    title: "Private RAG Search Engine",
    status: "Production",
    badge: "badge-production",
    art: 3,
    hideOnResume: true,
    description:
      "I wanted an AI that answers from my own notes. This app reads my private Obsidian vault on SandeepCloud, finds the notes closest in meaning to a question, and passes them to Gemini. Answers cite the notes they used, and a citation opens the note beside the chat so I can check it. I can also read, search, and quiz myself on the whole vault from a phone.",
    highlights: [
      "Embeds each question on the server with Transformers.js and compares it with vectors already saved for the vault.",
      "Runs the search inside the app, with no separate vector database to maintain.",
      "Sits behind Cloudflare Access, and every vault request needs a verified, approved Firebase account.",
      "Syncs chat history across devices with Firestore.",
      "Runs ESLint, Vitest, gitleaks, and a dependency audit before each release. Watchtower checks for the new image every five minutes.",
      "Shares its vault layout as an open template, Personal-Wiki-Template on GitHub, with agent skills and Python checks.",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Google Gemini API", "Transformers.js", "Firebase", "Cloudflare Access", "Docker", "GitHub Actions", "Tailwind CSS 4", "Framer Motion"],
    github: "https://github.com/pokharelsandeep333-commits/Molecular-Zettelkasten",
    demo: "https://wiki.sandeeppokharel.com.np/",
    resumeStack: ["Next.js 16", "Google Gemini API", "Docker", "Transformers.js"],
    resumeTitle: "Private RAG Search Engine",
    resumeDescription: "A self-hosted AI search app that answers questions from my Obsidian vault with Gemini and local vector search.",
    resumeHighlights: [
      "Built a RAG pipeline that embeds queries on my own server with Transformers.js and needs no vector database.",
      "Secured it with Cloudflare Access, Firebase Auth, and server-side token checks on every vault request.",
      "Automated tests, secret scanning, and Docker image releases with GitHub Actions and Watchtower.",
    ],
  },
  {
    title: "Private Encrypted DNS Server",
    status: "Production",
    badge: "badge-production",
    art: 4,
    hideOnResume: true,
    description:
      "Standard DNS queries travel in plaintext over UDP port 53, so an ISP or anyone on the same public Wi-Fi can intercept, log, or hijack them. I run my own encrypted DNS server with AdGuard Home on a small Azure VM, built with Terraform. My phones send their DNS lookups over HTTPS or TLS, so the local network can't see which sites I look up, and AdGuard blocks ads, trackers, and known malicious sites before they load.",
    highlights: [
      "Built the Azure VM, network, and firewall rules with Terraform, replacing the first version on AWS EC2.",
      "Runs AdGuard Home in Docker behind Nginx, with DNS-over-HTTPS (DoH) on port 443 and DNS-over-TLS (DoT) on port 853.",
      "Keeps the AdGuard dashboard and SSH off the public internet, reachable only over Tailscale.",
      "Blocks ads, trackers, and malicious domains with the AdGuard, HaGeZi Pro, and HaGeZi threat lists, using the Quad9 and Cloudflare security resolvers upstream.",
      "Limits requests per address, masks client addresses in a 7-day query log, and makes an encrypted backup every night.",
      "Anyone can use it for free: open dns.sandeeppokharel.com.np, pick your device, and change one setting. There is no app to install and no account to make.",
    ],
    stack: ["Microsoft Azure", "Terraform", "Docker", "AdGuard Home", "Nginx", "DNS-over-HTTPS (DoH)", "DNS-over-TLS (DoT)", "Tailscale", "Cloudflare", "Let's Encrypt"],
    github: "https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC/tree/main/envs/azure-adblocker",
    demo: "https://dns.sandeeppokharel.com.np/",
    resumeStack: [],
    resumeHighlights: [],
  },
  {
    title: "Device Quality Assurance (DQA) Automation Suite",
    status: "Production",
    badge: "badge-production",
    art: 5,
    hideOnResume: true,
    description:
      "Laptop inspections at the DSU helpdesk used to be fully manual: technicians typed serial numbers, battery stats, and storage info by hand for every machine. I wrote a PowerShell tool with a WPF interface that reads them from Windows when an inspection starts, then walks the technician through the camera, speaker, microphone, keyboard, and touchscreen tests. It is a single file with no installer and no database, and it saves its inspection records inside the script itself.",
    highlights: [
      "Reads hardware details through WMI/CIM queries, so technicians no longer type them in by hand.",
      "Compiles inline C# at runtime to call the Windows Core Audio API for the speaker and microphone tests.",
      "Runs hardware checks in the background so the WPF interface stays responsive.",
      "Writes inspection records into its own script file, so one file on a flash drive carries the app, its settings, and its history.",
      "Exports a reviewed batch to CSV for Excel, and checks the file before clearing those rows.",
    ],
    stack: ["PowerShell 5.1", "WPF / XAML", "C# COM Interop", "Core Audio API", "WMI / CIM", "Windows Forms"],
    github: "https://github.com/pokharelsandeep333-commits/DQA-Automation",
    demo: null,
    resumeStack: ["PowerShell 5.1", "WPF / XAML", "WMI / CIM", "C# COM Interop"],
    resumeHighlights: [
      "Automated laptop inspections for DSU IT technicians with a PowerShell and WPF tool that reads hardware data from WMI.",
      "Stored inspection records inside the script file itself, with no installer or database.",
    ],
  },
  {
    title: "Personal Portfolio",
    status: "Production",
    badge: "badge-production",
    art: 7,
    hideOnResume: true,
    description:
      "This site. It's built with React 19 and Vite, animated with GSAP, and has an AI chatbot (\"Digital Sandeep\") on Gemini that answers questions about my work. I serve it from Docker containers on SandeepCloud behind a Cloudflare Tunnel.",
    highlights: [
      "Generates the project cards, the PDF resume, and the chatbot's facts from the same data files, so they always match.",
      "Keeps the Gemini key on the server, validates chat requests with Zod, and limits requests per visitor with Redis.",
      "Plays the hero video on desktop only and pauses it off-screen. Phones get a small WebP portrait and never download the video.",
      "Tests and scans every change in GitHub Actions, then ships it as a Docker image that Watchtower picks up within five minutes.",
    ],
    stack: ["React 19", "Vite 8", "Google Gemini API", "Tailwind CSS", "GSAP", "Node.js", "Redis", "Zod", "Docker", "Nginx"],
    github: "https://github.com/pokharelsandeep333-commits/Portfolio",
    demo: "https://sandeeppokharel.com.np/",
    resumeStack: ["React 19", "Vite", "GSAP", "Docker"],
    resumeHighlights: [
      "Built a React portfolio whose site, PDF resume, and AI chatbot all read from the same data files.",
    ],
  },
];
