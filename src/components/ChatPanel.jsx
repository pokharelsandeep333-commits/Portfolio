import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, BriefcaseBusiness, Check, Cloud, Copy, Cpu, GraduationCap, Layers, Plus, X } from 'lucide-react'
import { CHAT_MESSAGE_CHARACTERS } from '../data/chatLimits'
import { CHAT_MODELS } from '../data/chatModels'
import { isScrollcraft } from '../view'
import '../chat.css'
import { Waves } from './Signal'

const ReactMarkdown = lazy(() => import('react-markdown'))
const icons = [Cloud, Layers, GraduationCap, BriefcaseBusiness]

function Constellation() {
  const stars = [[15,84],[67,45],[111,90],[141,39],[189,67],[252,23],[305,79],[342,39],[380,95],[425,58]]
  return (
    <svg className="constellation" viewBox="0 0 448 130" aria-hidden="true">
      <g stroke="currentColor" strokeWidth=".8" fill="none">
        <path d="M-10 30L15 84 67 45 111 90 141 39 189 67 252 23 305 79 342 39 380 95 425 58 460 72" />
        <path d="M-10 98L111 90 189 67 305 79 380 95 465 120M67 45L141 39 252 23 342 39 425 58" opacity=".6" />
      </g>
      {stars.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 2 : 3.5}
        fill="currentColor" style={{ animationDelay: `${i * -.42}s` }} />)}
    </svg>
  )
}

function CopyAnswer({ content }) {
  const [state, setState] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(content)
      setState('Copied')
    } catch {
      setState('Select text to copy')
    }
    setTimeout(() => setState('Copy'), 2300)
  }
  return (
    <button className="answer-copy" onClick={copy}>
      {state === 'Copied' ? <Check size={14} /> : <Copy size={14} />} {state}
    </button>
  )
}

export default function ChatPanel({
  isOpen, onClose, messages, questions, clearChat, isLoading, sendMessage,
  model, setModel, input, setInput, inputRef, messagesRef, panelRef,
}) {
  const [confirm, setConfirm] = useState(false)
  const closeRef = useRef(null)
  const empty = messages.length === 1 && messages[0].role === 'bot'
  const last = messages.at(-1)

  function send() {
    if (!input.trim() || isLoading) return
    sendMessage(input)
    inputRef.current.focus()
  }

  return (
    <>
      {isOpen && <div className="chat-shade" aria-hidden="true" onClick={onClose} />}
      <aside className={`chat-drawer assistant ${isScrollcraft ? 'assistant-scrollcraft' : 'assistant-classic'} ${isOpen ? 'is-open' : ''}`}
        ref={panelRef} role="dialog" aria-modal="true" aria-label="Digital Sandeep AI chat"
        aria-hidden={!isOpen} inert={!isOpen}>
        <header className="assistant-header">
          <div className="assistant-face" aria-hidden="true" />
          <div><strong>Digital Sandeep</strong><small>AI portfolio assistant</small></div>
          {!empty && <button aria-label="New chat" title="New chat" onClick={() => setConfirm(true)} disabled={isLoading}><Plus /></button>}
          <button ref={closeRef} onClick={onClose} aria-label="Close chat"><X /></button>
        </header>
        {confirm && (
          <div className="chat-confirm">
            Clear this conversation?
            <button onClick={() => { clearChat(); setInput(''); setConfirm(false); inputRef.current.focus() }}>Clear chat</button>
            <button onClick={() => { setConfirm(false); closeRef.current.focus() }}>Cancel</button>
          </div>
        )}
        <div className="chat-stream" ref={messagesRef}>
          {empty ? (
            <div className="chat-start">
              {isScrollcraft ? <Waves /> : <Constellation />}
              <h2>What would you<br />like to know<span>?</span></h2>
              <p>Ask about my projects, the infrastructure behind this site, or my work at Dakota State.</p>
              <div className="chat-prompts">
                {questions.map((question, index) => {
                  const Icon = icons[index]
                  return <button key={question} onClick={() => sendMessage(question)}>
                    <Icon size={18} />{question}<ArrowUpRight size={16} />
                  </button>
                })}
              </div>
            </div>
          ) : (
            <div role="log" aria-label="Conversation">
              {messages.map((message, index) => (
                index === 0 && message.role === 'bot' ? null :
                <div key={index} className={message.role === 'user' ? 'chat-question' : 'chat-answer'}>
                  {message.role === 'user' ? message.content : (
                    <>
                      <strong className="answer-label">Digital Sandeep</strong>
                      <Suspense fallback={<p>{message.content}</p>}>
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </Suspense>
                      {message.note && <small>{message.note}</small>}
                      <CopyAnswer content={message.content} />
                    </>
                  )}
                </div>
              ))}
              {isLoading && <div role="status" className="chat-working">Thinking…</div>}
            </div>
          )}
        </div>
        <div className="chat-compose">
          <div>
            <textarea aria-label="Message Digital Sandeep" placeholder="Ask a question…" rows={2}
              ref={inputRef} maxLength={CHAT_MESSAGE_CHARACTERS} value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
                e.preventDefault()
                send()
              }} />
            <div className="composer-tools">
              <label><Cpu size={16} /><select aria-label="Model" disabled={isLoading} value={model}
                onChange={e => setModel(e.target.value)}>
                {CHAT_MODELS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select></label>
              <button aria-label="Send message" onClick={send} disabled={!input.trim() || isLoading}><ArrowUp size={22} /></button>
            </div>
          </div>
          <p>{last?.role === 'user' && isLoading ? 'Waiting for a reply' : 'AI can make mistakes. Verify important details.'}</p>
        </div>
      </aside>
    </>
  )
}
