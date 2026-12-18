import { useState } from 'react'

// A button that asks "Are you sure?" in place before doing anything.
// onBefore can return false to stop (used for validation).
export default function ConfirmInline({ label, question = 'Are you sure?', onConfirm, onBefore, running, disabled }) {
  const [asking, setAsking] = useState(false)

  if (running) return <button type="button" disabled>{label}...</button>

  if (!asking) {
    const ask = () => {
      if (onBefore && !onBefore()) return
      setAsking(true)
    }
    return (
      <button type="button" onClick={ask} disabled={disabled}>
        {label}
      </button>
    )
  }

  return (
    <span className="confirm">
      <span>{question}</span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setAsking(false)
          onConfirm()
        }}
      >
        Yes
      </button>
      <button type="button" onClick={() => setAsking(false)}>No</button>
    </span>
  )
}
