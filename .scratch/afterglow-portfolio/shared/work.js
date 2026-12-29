import { projects } from '/src/data/projects.js'
import { experience, education, about } from '/src/data/skills.js'
const S = '../shared/shots/', p = t => projects.find(x => x.title.startsWith(t))
// The four projects that open the page. Every number here is in src/data/projects.js.
export const main = [
  { ...p('ShiftSentry'), name: 'ShiftSentry', line: 'Tracks my hours across campus jobs and warns me before I go over the weekly limit.', facts: ['Warns at 80, 90 and 100 percent', 'Web app and Android'], shot: S + 'shift-overview.webp', tone: '#2f66f0' },
  { ...p('Home SOC'), name: 'Home SOC Lab', line: 'A security desk for my own servers. I write the detection rules and test them by attacking myself.', facts: ['32 custom detection rules', 'Hardening score raised from 53 to 65 percent'], shot: S + 'soc-cis.webp', tone: '#0a8f86' },
  { ...p('SandeepCloud'), name: 'SandeepCloud', line: 'My own cloud drive. It works like Google Drive, except the files stay on my own server.', facts: ['No public IP and no open ports', 'Moved off AWS in October 2026'], shot: S + 'cloud.webp', tone: '#3b7de0' },
  { ...p('Private RAG'), name: 'Private RAG Search', line: 'Ask my notes a question and get an answer grounded in something I actually wrote.', facts: ['Searches by meaning, on my own server', 'Live five minutes after I push code'], shot: S + 'rag-vault.webp', tone: '#b98a3c' },
]
export const more = [
  { ...p('Private Encrypted'), name: 'Encrypted DNS Server', line: 'Hides every lookup my phones make and blocks ads and trackers.' },
  { ...p('Device'), name: 'DQA Automation Suite', line: 'Reads a laptop’s serial number, battery and storage for the help desk as soon as it opens.' },
  { ...p('Agentic'), name: 'LLM-Wiki Template', line: 'Turns raw notes into linked wiki entries that AI agents can maintain.' },
  { ...p('Personal'), name: 'This portfolio', line: 'Built with React, with an AI version of me that answers questions.' },
]
export const jobs = [
  { role: experience[0].role, org: 'Dakota State University IT', when: experience[0].period, line: 'I troubleshoot laptops, software and networks for students and faculty, and image and enroll new machines.' },
  { role: experience[1].role, org: 'Dakota State University IT', when: experience[1].period, line: 'I run live broadcasts for DSU athletics and esports: video switching, audio, cameras and graphics.' },
  { role: education[0].degree, org: education[0].school, when: education[0].period, line: 'Minor in Network Security Administration, with a 4.0 GPA.' },
]
export const me = { ...about, email: about.contact.email, github: about.contact.github, linkedin: about.contact.linkedin }
export const links = w => [w.demo && ['Open it', w.demo], w.github && ['See the code', w.github]].filter(Boolean)
