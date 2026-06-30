import './Input.css'

export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = null,
  name,
  id,
  required = false,
  step,
  min,
  autoComplete,
}) {
  const inputId = id || name

  return (
    <div className="form-row">
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`input-field ${error ? 'input-error' : ''}`}
        step={step}
        min={min}
        autoComplete={autoComplete}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
