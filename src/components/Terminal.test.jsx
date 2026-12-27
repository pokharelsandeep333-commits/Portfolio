import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Terminal from './Terminal';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('Terminal UI', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ response: 'Hello' }),
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders correctly and accepts input', async () => {
    render(<Terminal isOpen={true} />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    
    fireEvent.change(input, { target: { value: 'test message' } });
    expect(input.value).toBe('test message');
    
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
    
    expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/chat'), expect.objectContaining({
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemini-4-hydrogen',
        messages: [
          { role: 'bot', content: "Hi, I'm Digital Sandeep, an AI version of Sandeep. Ask me anything about my work, projects, or experience." },
          { role: 'user', content: 'test message' }
        ] 
      })
    }));
    
    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument();
    });
  });

  it('lets visitors switch models after an unavailable reply without clearing the conversation', async () => {
    globalThis.fetch.mockResolvedValueOnce({ status: 503, json: async () => ({ error: 'Unavailable' }) });
    render(<Terminal isOpen={true} />);

    const picker = screen.getByRole('combobox', { name: 'Model' });
    expect(picker).toHaveTextContent('Gemini 4 Hydrogen');
    fireEvent.click(picker);
    expect(screen.getAllByRole('option').map((option) => option.getAttribute('aria-label'))).toEqual([
      'Gemini 4 Hydrogen', 'Gemini 3.8 Flash', 'Gemini 3.6 Flash', 'Gemini 3.5 Flash-Lite',
    ]);

    fireEvent.click(screen.getByRole('option', { name: 'Gemini 3.8 Flash' }));
    fireEvent.click(screen.getByRole('button', { name: 'What have you built with AWS?' }));
    expect(picker).toBeDisabled();
    await screen.findByText('Couldn’t get a reply. Try again or choose another model.');

    fireEvent.keyDown(picker, { key: 'End' });
    fireEvent.keyDown(picker, { key: 'Enter' });
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'What did you build?' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await screen.findByText('Hello');

    const requests = globalThis.fetch.mock.calls.map(([, options]) => JSON.parse(options.body));
    expect(requests.map(({ model }) => model)).toEqual(['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
    expect(requests[1].messages).toContainEqual({ role: 'user', content: 'What have you built with AWS?' });
  });

  it('closes the model list first and keeps the previous choice on Escape', () => {
    const close = vi.fn();
    render(<Terminal isOpen onClose={close} />);
    const picker = screen.getByRole('combobox');
    fireEvent.keyDown(picker, { key: 'ArrowDown' });
    fireEvent.keyDown(picker, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName('Gemini 4 Hydrogen');
    expect(picker).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Gemini 3.8 Flash' }).id);
    fireEvent.keyDown(picker, { key: 'Escape' });
    expect(picker).toHaveTextContent('Gemini 4 Hydrogen');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(close).not.toHaveBeenCalled();
    fireEvent.keyDown(picker, { key: 'Escape' });
    expect(close).toHaveBeenCalledOnce();
  });

  it('names the model that answered after a switch, keeps the note on reload and never sends it', async () => {
    globalThis.fetch.mockResolvedValueOnce({ status: 200, json: async () => ({ response: 'Backup reply', model: 'gemini-3.5-flash-lite' }) });
    const note = 'Gemini 4 Hydrogen was busy, so Gemini 3.5 Flash-Lite answered.';
    const { unmount } = render(<Terminal isOpen={true} />);
    fireEvent.click(screen.getByRole('button', { name: 'What have you built with AWS?' }));
    await screen.findByText(note);
    unmount();

    render(<Terminal isOpen={true} />);
    expect(screen.getByText(note)).toBeInTheDocument();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Next question' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await screen.findByText('Hello');
    expect(JSON.parse(globalThis.fetch.mock.calls[1][1].body).messages)
      .toContainEqual({ role: 'bot', content: 'Backup reply' });
    expect(screen.getAllByText(/was busy, so/)).toHaveLength(1);
  });

  it('keeps a long transcript visible and sends only recent, size-limited messages', async () => {
    const transcript = Array.from({ length: 54 }, (_, i) => ({
      role: i % 2 ? 'bot' : 'user', content: `Stored message ${i}`,
    }));
    transcript[53].content = 'x'.repeat(2100);
    localStorage.setItem('chatHistory', JSON.stringify(transcript));
    render(<Terminal isOpen={true} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'How did you build it?' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await screen.findByText('Hello');
    const { messages } = JSON.parse(globalThis.fetch.mock.calls[0][1].body);
    expect(messages).toHaveLength(16);
    expect(messages[0]).toEqual(transcript[39]);
    expect(messages[14].content).toHaveLength(2000);
    expect(messages[15].content).toBe('How did you build it?');
    expect(screen.getByText('Stored message 0')).toBeInTheDocument();
    expect(screen.getByText(transcript[53].content)).toBeInTheDocument();
  });

  it('displays rate limit error on 429 response', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        status: 429,
        json: () => Promise.resolve({ error: 'Too many requests' }),
      })
    );

    render(<Terminal isOpen={true} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'rate limit test' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
    
    await waitFor(() => {
      expect(screen.getByText('Too many requests. Please slow down and try again in a minute.')).toBeInTheDocument();
    });
  });

  it('supports multi-line drafts, explicit send, and confirmation before clearing', async () => {
    render(<Terminal isOpen={true} />);
    const input = screen.getByRole('textbox');
    const button = name => screen.getByRole('button', { name });
    expect(button('Send message')).toBeDisabled();
    fireEvent.change(input, { target: { value: 'What is ShiftSentry?' } });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
    expect(globalThis.fetch).not.toHaveBeenCalled();
    fireEvent.click(button('Send message'));
    await screen.findByText('Hello');
    expect(button('Copy')).toBeEnabled();
    fireEvent.click(button('New chat'));
    fireEvent.click(button('Cancel'));
    expect(screen.getByText('Hello')).toBeInTheDocument();
    fireEvent.click(button('New chat'));
    fireEvent.click(button('Clear chat'));
    expect(screen.queryByText('Hello')).toBeNull();
    expect(button('Tell me about ShiftSentry')).toBeEnabled();
    expect(input).toHaveFocus();
  });

  it('hides the drawer from assistive tech and keyboard focus while closed', () => {
    const { container } = render(<Terminal isOpen={false} />);
    const panel = container.querySelector('[aria-label="Digital Sandeep AI chat"]');

    expect(panel).toHaveAttribute('aria-hidden', 'true');
    expect(panel).toHaveAttribute('inert');
    // getByRole skips the a11y-hidden subtree, so nothing inside should surface
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
