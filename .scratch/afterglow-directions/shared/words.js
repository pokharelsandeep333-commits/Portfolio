import { projects } from '/src/data/projects.js'
import { experience, education, about } from '/src/data/skills.js'
// Titles, links and tools come straight from the site's data; `line` is a shorter cut of each description for these previews.
const lines = [
  'My own cloud drive. It works like Google Drive, except the files stay on my own server.',
  'A security desk for my own servers. I write the detection rules, and every serious alert reaches me on Discord.',
  'Tracks my hours across campus jobs and warns me at 80, 90 and 100 percent of the weekly limit.',
  'Ask my notes a question and get an answer grounded in something I actually wrote.',
  'Encrypts every lookup my phones make, and blocks ads and trackers before they load.',
  'Reads serial numbers, battery stats and storage from a helpdesk laptop the moment it opens.',
  'A knowledge base that AI agents can maintain. Drop in raw notes and get linked entries back.',
  'This site, with an AI version of me that answers questions about my work.',
]
const short = ['SandeepCloud', 'Home SOC Lab', 'ShiftSentry', 'Private RAG Search', 'Encrypted DNS', 'DQA Suite', 'LLM-Wiki Template', 'Personal Portfolio']
export const works = projects.map((p, i) => ({ ...p, line: lines[i], short: short[i] }))
export { experience, education, about }
