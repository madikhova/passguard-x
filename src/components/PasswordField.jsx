import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

/**
 * Басқарылатын құпиясөз өрісі: мәнді ата-компонент сақтайды (value + onChange).
 * «Көрсету» батырмасы тек type-ты өзгертеді, мән ешқайда кетпейді.
 */
export default function PasswordField({ label, value, onChange, onBlur, errors = [], warnings = [], hint, autoFocus, placeholder }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const describedBy = [hint && `${id}-hint`, errors.length && `${id}-err`, warnings.length && `${id}-warn`]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={`field${errors.length ? ' field--invalid' : ''}`}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="input-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={1024}
          autoFocus={autoFocus}
          aria-invalid={errors.length > 0}
          aria-describedby={describedBy || undefined}
        />
        <button
          type="button"
          className="icon-button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Құпиясөзді жасыру' : 'Құпиясөзді көрсету'}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {errors.length > 0 && (
        <ul id={`${id}-err`} className="field-errors">
          {errors.map((msg) => (
            <li key={msg}>{msg}</li>
          ))}
        </ul>
      )}
      {warnings.length > 0 && (
        <ul id={`${id}-warn`} className="field-warnings">
          {warnings.map((msg) => (
            <li key={msg}>{msg}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
