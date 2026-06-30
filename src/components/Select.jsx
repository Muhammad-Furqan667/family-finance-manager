import './Input.css'

export default function Select({ label, value, onChange, options, error = null, name, id, required = false }) {
  const selectId = id || name
  return (
    <div className="form-row">
      {label && (
        <label htmlFor={selectId} className="input-label">
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        className={`input-field ${error ? 'input-error' : ''}`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
