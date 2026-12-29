// ============================================================
//  DATA: Project pages (/sandeepcloud, /home-soc and /shiftsentry)
//  Read by CaseStudy.jsx and, at build time, by tools/pages.js and
//  tools/llmsTxt.js. Plain module: no JSX, no imports.
//  Text may use [label](href) links and `code`; nothing else is parsed.
//  Same content rules as projects.js.
// ============================================================

const iac = "https://github.com/pokharelsandeep333-commits/SandeepCloud-IAC"
const soc = "https://github.com/pokharelsandeep333-commits/wazuh-home-soc"
const sentry = "https://github.com/pokharelsandeep333-commits/ShiftSentry"

export const pages = [
  {
    path: "/sandeepcloud",
    nav: "SandeepCloud",
    title: "SandeepCloud, my cloud as code | Sandeep Pokharel",
    description: "How I run my own cloud as code: Terraform, Docker Compose, four web apps behind a Cloudflare Tunnel, encrypted backups, and a timed recovery drill.",
    heading: ["SandeepCloud:", "my own cloud, built as code"],
    lead: "SandeepCloud is infrastructure as code: the setup of my own cloud, written in files, so I can rebuild it on a new machine. I use Terraform, cloud-init, and Docker Compose. It runs four apps from a laptop at home, including the page you're reading.",
    actions: [
      { label: "Read the code on GitHub", href: iac },
    ],
    facts: [
      ["Written in", "Terraform, cloud-init, Docker Compose, and Bash"],
      ["Runs on", "An Ubuntu 24.04 VM in Hyper-V, on my homelab laptop"],
      ["Hosts", "Nextcloud, this portfolio, ShiftSentry, and my private RAG engine"],
      ["Open inbound ports", "None"],
      ["Backups", "Encrypted, every night to Cloudflare R2 and every week to a second copy"],
      ["Last recovery drill", "December 2026, about half an hour"],
    ],
    sections: [
      { id: "code", title: "What's written as code", blocks: [
        { table: { head: ["Tool", "What it sets up"], rows: [
          ["Terraform", "Cloudflare: DNS, the tunnel, access rules, and email routing"],
          ["Terraform", "Azure: the VM and network behind my DNS server"],
          ["cloud-init", "The main server's users, packages, and settings on its first boot"],
          ["Docker Compose", "The apps and their databases"],
          ["Bash", "Backups and the restore"],
        ] } },
        { p: "I wrote the Terraform after the servers were already live. I imported what was running, 58 AWS resources and the Cloudflare zone, and changed nothing until `terraform plan` said \"No changes.\" The AWS code is archived now. The Cloudflare code is still in use, and I added the Azure VM for my [DNS server](https://dns.sandeeppokharel.com.np/) later." },
        { p: "Every pull request goes through TFLint, Checkov, Trivy, and gitleaks. The first scan had 25 findings. I fixed 7 and accepted 18, each with a reason written next to the code. CI never applies a change and holds no cloud credentials." },
      ] },
      { id: "what-runs", title: "What runs on it", blocks: [
        { p: "Nextcloud stores my files and syncs them between my laptop and phone, with MariaDB and Redis behind it. The same VM runs this portfolio and its chat API, [ShiftSentry](/shiftsentry), and my [private RAG engine](https://github.com/pokharelsandeep333-commits/Molecular-Zettelkasten), which answers questions from my notes. Everything runs in Docker, and Nginx sends each hostname to the right container." },
      ] },
      { id: "requests", title: "How a request gets in", blocks: [
        { flow: [["Visitor", "Opens one of my sites"], ["Cloudflare", "Receives the request"], ["cloudflared", "Holds the connection out"], ["Nginx", "Picks the container"]] },
        { p: "A small program on the VM, cloudflared, opens a connection out to Cloudflare and keeps it open. When someone visits one of my sites, Cloudflare sends the request back through that connection. The server never has to accept a connection from the internet, so it has no public IP address and no open ports." },
        { p: "I manage the server over a separate private network, Tailscale, and SSH works only from there." },
      ] },
      { id: "releases", title: "How a new version goes live", blocks: [
        { flow: [["Merge", "I approve a change"], ["GitHub Actions", "Runs checks and builds"], ["Docker image", "Published"], ["The VM", "Picks it up in five minutes"]] },
        { p: "When I merge a change, GitHub Actions runs the checks, builds a Docker image, and publishes it. The VM looks for new images every five minutes and replaces the container. GitHub never logs in to my server." },
      ] },
      { id: "moving", title: "Moving it off AWS", blocks: [
        { p: "SandeepCloud started on an EC2 server. In October 2026 I moved it to my own laptop. I described the new server in code, restored an encrypted backup onto it, tested the sites, and then switched DNS. The AWS servers were shut down the next day." },
      ] },
      { id: "backups", title: "Backups, and proof that they restore", blocks: [
        { p: "Restic encrypts the backup on the server before it goes anywhere. The nightly copy goes to Cloudflare R2, away from my laptop and my home. The weekly copy goes to storage the server can add to but can't delete from." },
        { p: "In December 2026 I tested the case where I lose the laptop. I built a new VM on Azure and restored everything from R2:" },
        { table: { total: true, head: ["Step", "Time"], rows: [
          ["Build the VM and finish its first-boot setup", "3 minutes"],
          ["Run the restore", "2 minutes"],
          ["Whole drill, from first command to a working copy", "33 minutes"],
        ] } },
        { p: "The rest of the 33 minutes went to finding the right backup password, fixing a bug the drill exposed in my restore script, and taking a fresh backup. Every file on the copy matched the live server. I logged in, opened a file, and deleted the VM the same night." },
      ] },
      { id: "built", title: "How I built it", blocks: [
        { p: "I made the design decisions, ran the Terraform, and approved each change to the live server. I used Claude Code as an assistant for scripting, troubleshooting, and running parts of the migration and the drill." },
      ] },
    ],
    links: [
      { label: "Infrastructure code", href: iac },
      { label: "Home SOC", href: "/home-soc" },
      { label: "Back to all projects", href: "/#projects" },
    ],
  },
  {
    path: "/home-soc",
    nav: "Home SOC",
    title: "Home SOC with Wazuh | Sandeep Pokharel",
    description: "How I monitor my own servers with Wazuh: 36 custom detection rules, 42 replay tests, a real attack test, and about two alerts a day at most.",
    heading: ["Home SOC:", "watching my own servers with Wazuh"],
    lead: "I run servers that anyone on the internet can reach, and bots scan them every day. In October 2026 I built a small security operations center so I could see what they were doing. It collects security events from three machines, links related ones together, and messages me when something needs a look.",
    actions: [{ label: "Read the rules and setup guides on GitHub", href: soc }],
    facts: [
      ["Watches", "The SandeepCloud web server, my DNS server on Azure, and the Windows laptop that hosts Wazuh"],
      ["Rules", "36 of my own, on top of the ones Wazuh ships with"],
      ["Tests", "42 sample events, replayed by GitHub Actions on every push"],
      ["Alerts", "About two a day at most, sent to a private Discord channel"],
    ],
    sections: [
      { id: "design", title: "How it fits together", blocks: [
        { flow: [["Three machines", "A Wazuh agent on each"], ["Tailscale", "Private network"], ["Wazuh manager", "Docker on my homelab laptop"], ["Discord", "Private channel"]] },
        { p: "A Wazuh agent on each machine sends events to one manager, which runs in Docker on my homelab laptop. The agents connect over Tailscale, a private network built on WireGuard, so the manager has no public address. The network's access policy opens only the ports each server needs. It also carries its own tests, and Tailscale refuses to save an edit that fails one." },
      ] },
      { id: "detections", title: "What it looks for", blocks: [
        { list: [
          "Repeated SSH login failures, and a successful login that follows them",
          "Bots asking my websites for secrets files such as `/.env` and `/.git`",
          "Changes to SSH settings, web server settings, and application folders",
          "Shells opened inside containers, and containers being destroyed",
          "Changes to sudo rules, kernel modules, and the sudo log",
          "Known vulnerabilities in the installed packages",
        ] },
        { p: "I also watched my AWS account through CloudTrail until I retired it in December 2026. Those rules are still in the repo: root logins, new IAM users and keys, MFA removal, and tampering with the logs." },
      ] },
      { id: "attack", title: "I attacked it to see if it worked", blocks: [
        { p: "I ran failed SSH logins against my own DNS server with a made-up username, then logged in for real and created a new user. Wazuh connected the steps:" },
        { table: { head: ["Rule", "Level", "What Wazuh reported"], rows: [
          ["5710", "5", "Login attempts with a user that doesn't exist"],
          ["5712", "10", "SSH brute force"],
          ["40112", "12", "Failed logins followed by a success from the same address"],
          ["40501", "15", "An attack followed by a new user account"],
        ] } },
        { p: "The same chain fired when I repeated it on the web server." },
      ] },
      { id: "tuning", title: "Cutting 14,000 alerts a day", blocks: [
        { p: "Docker runs each container health check as a command inside the container, and Wazuh reports every one. That came to about 14,000 alerts a day. I wrote tuning rules that each match one exact command in one exact container. If anyone opens a shell in that container, or adds to the command, the alert still fires, and the test suite checks that on every push." },
      ] },
      { id: "hardening", title: "Hardening the machines", blocks: [
        { p: "Wazuh scores each machine against the CIS Benchmark, a public checklist of secure settings. I raised the Ubuntu web server from 53% to 65% and the Windows host from 25% to 45%. For the checks I skipped, I wrote down why and what covers the risk instead." },
        { p: "One check could never pass on any system because of a mistake in Wazuh's own policy file. I confirmed it with Wazuh's test tool and reported it as [wazuh/wazuh#40275](https://github.com/wazuh/wazuh/issues/40275)." },
      ] },
      { id: "problems", title: "Problems I had to solve", blocks: [
        { h: "Discord dropped the alerts.", p: "Wazuh logged each message as sent while Discord rejected it with an HTTP 400 error. I tested the message one field at a time and found the timestamp format was the cause. One setting fixed it, with no change to Wazuh's code." },
        { h: "Wazuh flagged `ls` and `cat` as trojans.", p: "Ubuntu 26.04 replaced those tools with a single new program, and Wazuh's old signatures matched text inside it. I compared the file with a fresh copy from Ubuntu before silencing anything, then turned on file monitoring for the real programs." },
        { h: "Wazuh died and nothing told me.", p: "The container showed as running while every process inside it had stopped. I wrote a watcher that checks the processes, the agents, and the flow of events every five minutes. It restarts Wazuh when it finds that failure, and it reports to an uptime monitor on my Azure server, which alerts me if the reports stop." },
      ] },
      { id: "moving", title: "Moving it to its own laptop", blocks: [
        { p: "The first version ran on the laptop I use every day. A week later I moved it to a separate one that stays on all the time. The move took about 12 minutes of downtime, and the agents held their events until the new manager was up." },
      ] },
      { id: "built", title: "How I built it", blocks: [
        { p: "I designed it, made the security decisions, and ran the attack tests. I used Claude Code as an assistant for research, scripting, and troubleshooting, and I kept a dated log of what worked and what didn't." },
      ] },
    ],
    links: [
      { label: "Code, rules, and setup guides", href: soc },
      { label: "SandeepCloud", href: "/sandeepcloud" },
      { label: "Back to all projects", href: "/#projects" },
    ],
  },
  {
    path: "/shiftsentry",
    nav: "ShiftSentry",
    title: "ShiftSentry, a shift planner with hour limits | Sandeep Pokharel",
    description: "How I built ShiftSentry: a shift and pay tracker that refuses a shift over a weekly hour limit, checked in the app and again in Postgres.",
    heading: ["ShiftSentry:", "every shift, under the weekly limit"],
    lead: "I work more than one job on campus, and I kept losing track of how close I was to my weekly hour cap until it was too late. ShiftSentry adds the shifts I've planned to the hours I've worked, so I know before I take another one.",
    actions: [
      { label: "Open ShiftSentry", href: "https://sentry.sandeeppokharel.com.np/" },
      { label: "Read the code on GitHub", href: sentry },
    ],
    facts: [
      ["Built with", "Next.js, TypeScript, and Postgres on Supabase"],
      ["Hosted on", "SandeepCloud, in Docker"],
      ["Works on", "Any browser, and it installs on a phone like an app"],
      ["Sign in with", "Email, Google, or GitHub"],
      ["Tests", "More than 80 test files for the app and almost 50 for the database"],
    ],
    image: {
      src: { classic: "/shiftsentry/overview-blue", afterglow: "/shiftsentry/overview-violet" },
      alt: "ShiftSentry's Overview page: 16 of 20 weekly hours with an 80% warning, this week's pay rising with each shift, the next shift, and the next two paydays.",
      caption: "The Overview, with sample data.",
    },
    sections: [
      { id: "what-it-does", title: "What it does", blocks: [
        { p: "Each job has its own pay rate, deductions, and weekly limit, and one more limit covers all the jobs together. The Overview warns me at 80% of a limit, and the app refuses a shift that would go over." },
        { p: "It also shows what the week will pay after tax and deductions, and which paycheck that work lands in. I can clock in and out from my phone, download a timesheet as CSV, and connect Google Calendar to see when a shift clashes with something else." },
      ] },
      { id: "limits", title: "Every limit is checked twice", blocks: [
        { flow: [["Shift form", "Shows what still fits"], ["The app", "Checks the limits"], ["Postgres", "Checks them again"], ["Schedule", "Saved, or refused"]] },
        { p: "The app checks a shift while I fill in the form. When I save it, a trigger in Postgres checks it again. A request that skips the app and goes straight to the API reaches the same trigger and gets the same answer. Overlapping shifts are blocked in both places too." },
        { p: "Two copies of a rule can drift apart, so I keep one list of more than 70 test cases for limits, overlaps, clock changes, breaks, and pay. The tests run that list against the database and against the app's code." },
      ] },
      { id: "hours-and-pay", title: "Getting the hours and the pay right", blocks: [
        { p: "A shift that runs past midnight is split there, so each week and month counts only its own hours. On the nights the clocks change, the app counts the hours that really passed." },
        { p: "Money is stored as whole cents, which keeps rounding errors out of the totals. Each shift also remembers the rate it was worked at, so a raise doesn't change past pay." },
      ] },
      { id: "privacy", title: "Keeping each account private", blocks: [
        { p: "Row Level Security in Postgres ties every shift, job, and paycheck to the account that owns it. The keys that can bypass those rules stay on the server. The database tests go after the rules directly, by trying writes the app would never send." },
        { p: "The Google Calendar connection is read-only. Its tokens are encrypted, and event titles are never stored. Anyone can download their data or delete their account." },
      ] },
      { id: "releases", title: "How a change goes live", blocks: [
        { flow: [["Pull request", "Tests and scans"], ["Merge", "Builds the image"], ["Trivy", "Scans it"], ["Migrations", "Update the database"], ["SandeepCloud", "Runs the new version"]] },
        { p: "Every pull request goes through type checks, unit tests, the database tests, secret scanning, a dependency audit, a Docker build, and CodeQL. Browser tests click through the finished app at computer and phone size." },
        { p: "After a merge, GitHub Actions builds the image and scans it. A serious vulnerability that has a fix stops the release. SandeepCloud picks up the new version within about five minutes, and one workflow puts the previous version back if I need it." },
      ] },
      { id: "problems", title: "Problems I had to solve", blocks: [
        { h: "A week over its limit got stuck.", p: "Lowering a limit could leave a planned week over it. The app then refused any edit that still left the week over, even one that made a shift shorter. Now it refuses an edit only when it adds time." },
        { h: "Email scanners could use up the sign-in links.", p: "Password reset and sign-up links work once, and some mail systems open every link before the reader does. The links now open a page with a button, and the link is used only when someone presses it." },
      ] },
      { id: "built", title: "How I built it", blocks: [
        { p: "I decide what the app does, how its rules work, and what gets merged. I used AI coding assistants, mostly Claude Code, for writing code, tests, and troubleshooting." },
      ] },
    ],
    links: [
      { label: "Source code", href: sentry },
      { label: "SandeepCloud, where it runs", href: "/sandeepcloud" },
      { label: "Back to all projects", href: "/#projects" },
    ],
  },
]

// Links in the bar at the top of the project pages.
// The same words as <title> in index.html, for returning to the home page.
export const homeTitle = "Sandeep Pokharel | IT Support & Cyber Ops Student Portfolio"

export const pageLinks = [{ label: "Projects", href: "/#projects" }, ...pages.map(({ nav, path }) => ({ label: nav, href: path }))]

export const findPage = pathname => pages.find(page => page.path === pathname.replace(/\/+$/, ""))

// Splits text into plain, link and code parts, so React and the static HTML
// build show the same thing without a Markdown library.
export function inlineParts(text) {
  return text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/).filter(Boolean).map(part => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) return { text: link[1], href: link[2] }
    if (part.startsWith("`")) return { text: part.slice(1, -1), code: true }
    return { text: part }
  })
}
