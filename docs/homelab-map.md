# Interactive homelab map

The portfolio's web-only map explains a curated architecture snapshot. It does not contact the homelab, probe private services, or report live telemetry. Animation illustrates the direction of the selected route.

## Owning files

- `src/data/homelab.js`: sanitized service descriptions, routes, edges, and public evidence links. No Node-incompatible imports or browser globals.
- `src/components/HomelabMap.jsx`: native service/route buttons, selected-service inspector, and measured SVG connections.
- `src/components/HomelabMap.css`: colors from the active design's tokens (navy and gold in Classic), responsive container queries, visible focus, and a print exclusion.
- `src/App.jsx`: lazy-loaded section immediately before Projects in both designs. It follows Skills in Classic and About in Afterglow. No graph package or other dependency was added.
- `src/components/ClassicNavbar.jsx` and `src/components/Navbar.jsx`: Homelab entry in the Classic pill and the Afterglow top bar.

## Architecture evidence

Cross-checked November 4, 2026 using the user's local sibling projects and their Obsidian notes. These are provenance pointers for maintainers, not browser imports. Private source notes must never be copied into the client bundle.

| Public explanation | Evidence inspected |
| --- | --- |
| SandeepCloud runs in a separate Hyper-V Ubuntu VM; EC2 servers retired; public tunnel and private Tailscale paths | `SandeepCloud-IAC/README.md`, `CLAUDE.md`, `server/homelab/hyperv/README.md`, and `envs/cloudflare/tunnel.tf`; vault `Raw/Files/SandeepCloud IaC/00 IaC - Project Hub.md` and `05 IaC - Task Board.md` |
| Nginx fronts Nextcloud, Portfolio, ShiftSentry, and the RAG app; Watchtower image delivery; Kuma on the Azure VM since 2026-12-29 | IaC README architecture and portfolio `.github/workflows/deploy.yml`; existing project data |
| Portfolio AI backend runs as a separate Node container beside the static frontend on SandeepCloud | `docs/adr/0002-sandeepcloud-chat.md`, `server/`, and the `api` target in the portfolio `Dockerfile` (updated 2026-11-27; ADR-0001's Vercel function is superseded) |
| WSL hosts Beszel, Portainer, calendar feed, and rest-server; native Windows agents and Jellyfin | `Homelab/CLAUDE.md`, `docs/architecture-review-2026-11-03.md`; vault `Raw/Files/Homelab projects/00 Homelab - Project Hub.md` |
| Wazuh and the Hermes triage agent run on their own AWS EC2 server, built with Terraform, with no inbound rules (updated 2027-01-01) | `SandeepCloud-IAC/envs/aws-wazuh`, `server/wazuh`, `server/hermes`; public guides `docs/09-wazuh-on-aws.md` and `docs/10-ai-triage.md` in `wazuh-home-soc` |
| Beszel reports Windows, WSL, VM, and Dell separately; Linux agents use filtered statistics gateways | Vault `Raw/Files/Homelab projects/Beszel/00 Beszel - Project Hub.md`, including its November 1 Dell update |
| Jellyfin is native Windows; Roku uses restricted LAN; own devices use private Tailscale HTTPS | Vault `Raw/Files/Homelab projects/Jellyfin/00 Jellyfin - Project Hub.md` and Homelab working guide |
| Calendar feed is in WSL; Roku screensaver is on-device; weather fetched separately | Vault `Raw/Files/Homelab projects/Roku TV/02 Home Hub - Runbook.md`, including the 0.7.0 idle screensaver verification |
| VM restic backups: nightly R2 and weekly append-only local rest-server; local copy shares the host | IaC hub/task board and Homelab architecture review; the VM restore drill is not evidence that every homelab service has a verified restore |
| The first AWS account (EC2 servers, CloudTrail) was wound down in December 2026 and is not on the map | IaC hub/task board and current README architecture |

## Boundaries

The map omits private IPv4/IPv6 addresses, tailnet names, management endpoints, ports, account IDs, credentials, actual calendar data, and secret-bearing configuration. Only already-public application and repository links are included.

The four routes are deliberately selected explanations rather than an exhaustive network inventory. Services inside the host box share physical hardware. Native Windows events originate at the Windows host, not a fictional Jellyfin Wazuh agent. Wazuh supplies security monitoring; Beszel supplies resource history. Kuma runs on the Azure VM and reports when Wazuh goes quiet. R2 is the off-device VM backup.

GuardDuty, AWS Config, Authentik, Semaphore, Velociraptor, GPU acceleration, full reboot recovery, and full homelab backup coverage are not presented as completed features. The Ad-Blocker (Private Encrypted DNS Server) runs on an Azure VM, outside the homelab, so it is not on the map.

The SandeepCloud, Home SOC and RAG project copy (web and resume) was refreshed on 2026-11-27 to match the move off EC2. The Private Encrypted DNS Server entry was updated on 2026-12-23 for its rebuild on Azure (`SandeepCloud-IAC/envs/azure-adblocker`). The Home SOC copy, the map and the SandeepCloud page were updated on 2027-01-01 for the Wazuh move to AWS and the AI triage. The Wazuh server's exact running hours stay out of this repo: write "10 hours a day". When refreshing project descriptions, verify them against their owning projects and update both web and resume variants together.

## Motion and phone layout

The first route draws itself once the map is on screen, and each newly chosen route draws edge by edge. Pausing the flow shows the lines already drawn. In the narrow layout (container at or below 540px) the map lists only the services on the chosen route plus the open one; "Show all services" reveals the rest.

## Verification

Tests cover every selectable service, route selection, the flow pause control, and absence of private address/management URLs in the public data. Browser checks cover responsive layouts, directional geometry, service inspector updates, keyboard interaction, chat-width reflow, and console errors. Print CSS explicitly excludes the map, and the pre-existing resume subtree/content is unchanged.

The design detector's Inter warning is accepted: Inter is the established portfolio body font, explicitly preserved for this extension.

## Styling

The section uses the site's shared header (`.section-divider`, `.section-label`, `.section-heading`) and the same type scale as the other sections: Outfit for titles, Inter at 14px for body copy, nothing below 12px, and neutral white-alpha greys (the `--lab-*` tokens at the top of `HomelabMap.css` mirror the Tailwind `text-white/NN` values used elsewhere). Route colors are local to the map. Design-tool notes from the original build (`DESIGN.md`, `PRODUCT.md`, `.impeccable/`) are kept locally and gitignored.
