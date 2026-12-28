import { useState } from 'react'
import { about } from '../data/skills'

// The contact form's behavior, shared by both designs. Without a Formspree URL
// it opens an email draft instead.
export const sendsDirectly = Boolean(import.meta.env.VITE_FORMSPREE_URL)

export function useContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    if (!sendsDirectly) {
      const subject = encodeURIComponent('Portfolio inquiry from ' + form.name)
      const body = encodeURIComponent(form.message + '\n\n' + form.email)
      window.location.href = `mailto:${about.contact.email}?subject=${subject}&body=${body}`
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(import.meta.env.VITE_FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      })
      setStatus(res.ok ? 'sent' : 'error')
      if (res.ok) setForm({ name: '', email: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  const field = name => ({ value: form[name], onChange: e => setForm({ ...form, [name]: e.target.value }) })
  return { form, setForm, status, setStatus, handleSubmit, field }
}
