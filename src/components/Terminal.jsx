import { useState, useRef, useEffect } from 'react';
import ChatPanel from './ChatPanel'
import { CHAT_CONTEXT_MESSAGES, CHAT_MESSAGE_CHARACTERS } from '../data/chatLimits.js';
import { CHAT_MODELS, DEFAULT_CHAT_MODEL } from '../data/chatModels.js';

// Shown only on an empty conversation — a blank input gets ignored, whereas a
// tappable question gives visitors an obvious first move. Each one is
// answerable from the portfolio data the assistant is grounded in.
const STARTER_QUESTIONS = [
  'What have you built with AWS?',
  'Tell me about ShiftSentry',
  'What do you do at DSU?',
  'Are you open to internships?',
];

// One source for the opening message — rendered on first load, restored by
// "Clear chat", and asserted verbatim in Terminal.test.jsx.
const GREETING_TEXT =
  "Hi, I'm Digital Sandeep, an AI version of Sandeep. Ask me anything about my work, projects, or experience.";
const makeGreeting = () => [{ role: 'bot', content: GREETING_TEXT }];

const modelLabel = (id) => CHAT_MODELS.find((option) => option.id === id)?.label ?? 'another model';

const Terminal = ({ isOpen, onClose, modal }) => {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('chatHistory');
      if (saved) {
        let parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          // Migrate legacy cached messages to the new schema to prevent Zod API validation errors
          return parsed.map(msg => ({
            role: msg.role || (msg.isBot ? 'bot' : 'user'),
            content: msg.content || msg.text || '',
            ...(msg.note && { note: msg.note }),
          }));
        }
      }
    } catch (error) {
      console.error("Failed to parse chat history", error);
    }
    return makeGreeting();
  });
  const [input, setInput] = useState('');
  const [model, setModel] = useState(DEFAULT_CHAT_MODEL);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const restoreFocusRef = useRef(null);
  const panelRef = useRef(null);


  useEffect(() => {
    try {
      localStorage.setItem('chatHistory', JSON.stringify(messages))
    } catch { /* Keep the in-memory conversation if storage is unavailable. */ }
    // Scroll the message list directly, not via `scrollIntoView`: that walks
    // every scrollable ancestor and aligns the target to the top of each —
    // including the drawer itself, which pushed the header off-screen and
    // left the input floating mid-panel after "Clear chat".
    const list = messagesRef.current;
    const answer = messages.at(-1)?.role === 'bot' && list?.querySelector('.chat-answer:last-child')
    const top = answer ? answer.offsetTop - 18 : list?.scrollHeight
    list?.scrollTo?.({ top: messages.length === 1 ? 0 : top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages, isLoading]);

  // The drawer is always mounted and only translated off-canvas, so `autoFocus`
  // would claim focus on page load — and pop the keyboard on mobile — while the
  // panel is still hidden. Focus only once it is actually open, and hand focus
  // back on close: browsers do not blur an already-focused element when `inert`
  // is applied, which would otherwise strand the caret off-canvas.
  useEffect(() => {
    if (isOpen) {
      restoreFocusRef.current ??= document.activeElement;
      const onPhone = window.matchMedia('(pointer: coarse)').matches
      const target = onPhone ? panelRef.current?.querySelector('[aria-label="Close chat"]') : inputRef.current
      target?.focus({ preventScroll: true })
    } else if (restoreFocusRef.current) {
      // Only reclaim focus if it is still trapped inside the panel. Closing by
      // clicking the page already moved focus elsewhere — stealing it back
      // would be its own annoyance.
      if (panelRef.current?.contains(document.activeElement)) {
        restoreFocusRef.current.focus?.({ preventScroll: true });
      }
      restoreFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const clearChat = () => {
    const initial = makeGreeting();
    setMessages(initial);

  };

  // Shared by the input's Enter key and the starter-question buttons.
  const sendMessage = async (text) => {
    const userMessage = text.trim();
    if (!userMessage || isLoading) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: newMessages.slice(-CHAT_CONTEXT_MESSAGES).map(({ role, content }) => ({
            role,
            content: content.slice(0, CHAT_MESSAGE_CHARACTERS),
          })),
        }),
      });

      const data = await response.json();
      if (response.status === 429 && data.error === 'Too many requests') {
        setMessages(prev => [...prev, { role: 'bot', content: 'Too many requests. Please slow down and try again in a minute.' }]);
        return;
      }

      const reply = response.status === 503
        ? 'Couldn’t get a reply. Try again or choose another model.'
        : data.response || data.error || 'Error';
      // The server names the model only when it had to switch from the chosen one.
      const note = data.model && `${modelLabel(model)} was busy, so ${modelLabel(data.model)} answered.`;
      setMessages(prev => [...prev, { role: 'bot', content: reply, ...(note && { note }) }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', content: 'I couldn’t connect. Check your connection and try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return <ChatPanel {...{ isOpen, onClose, modal, messages, clearChat, isLoading, sendMessage,
    model, setModel, input, setInput, inputRef, messagesRef, panelRef }}
    questions={STARTER_QUESTIONS} />
};

export default Terminal;
