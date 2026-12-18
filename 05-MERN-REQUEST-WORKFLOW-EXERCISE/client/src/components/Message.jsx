export default function Message({ type = 'error', text, errors = [] }) {
  if (!text) return null
  return (
    <div className={type} role={type === 'error' ? 'alert' : 'status'}>
      <p>{text}</p>
      {errors.length > 0 && (
        <ul>
          {errors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
