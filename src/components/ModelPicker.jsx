import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Cpu } from 'lucide-react'
import { CHAT_MODELS, DEFAULT_CHAT_MODEL } from '../data/chatModels'

export default function ModelPicker({ model, setModel, disabled }) {
  const id = useId()
  const root = useRef(null)
  const [cursor, setCursor] = useState(null)
  const expanded = cursor !== null
  const selected = CHAT_MODELS.findIndex(option => option.id === model)
  const last = CHAT_MODELS.length - 1

  useEffect(() => {
    if (!expanded) return
    const dismiss = event => {
      if (!root.current?.contains(event.target)) setCursor(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [expanded])

  useEffect(() => {
    if (expanded) document.getElementById(`${id}-${cursor}`)?.scrollIntoView({ block: 'nearest' })
  }, [cursor, expanded, id])

  function choose(index) {
    setModel(CHAT_MODELS[index].id)
    setCursor(null)
  }

  function onKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown': setCursor(expanded ? Math.min(last, cursor + 1) : selected); break
      case 'ArrowUp': setCursor(expanded ? Math.max(0, cursor - 1) : selected); break
      case 'Home': setCursor(0); break
      case 'End': setCursor(last); break
      case 'Enter':
      case ' ':
        if (expanded) choose(cursor)
        else setCursor(selected)
        break
      case 'Escape':
        if (!expanded) return
        event.stopPropagation()
        setCursor(null)
        break
      default: return
    }
    event.preventDefault()
  }

  return (
    <div className="model-picker" ref={root}>
      <button type="button" className="model-trigger" role="combobox" aria-label="Model"
        aria-expanded={expanded} aria-controls={id} aria-haspopup="listbox"
        aria-activedescendant={expanded ? `${id}-${cursor}` : undefined}
        disabled={disabled} onKeyDown={onKeyDown} onBlur={() => setCursor(null)}
        onClick={() => setCursor(expanded ? null : selected)}>
        <Cpu size={16} /> {CHAT_MODELS[selected].label} <ChevronDown size={15} />
      </button>
      <div id={id} className="model-menu" role="listbox" aria-label="Choose model"
        aria-hidden={!expanded} inert={!expanded} onMouseDown={event => event.preventDefault()}>
        <div className="model-heading" aria-hidden="true">Choose model</div>
        {CHAT_MODELS.map(({ id: value, label }, index) => (
          <div key={value} id={`${id}-${index}`} role="option" aria-label={label}
            aria-selected={value === model} data-active={cursor === index}
            onPointerMove={() => setCursor(index)} onClick={() => choose(index)}>
            {label}
            {value === DEFAULT_CHAT_MODEL && <small>Default</small>}
            {value === model && <Check size={17} strokeWidth={2.5} />}
          </div>
        ))}
      </div>
    </div>
  )
}
