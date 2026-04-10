export function AlertBox({ type = 'warn', icon, title, body, time }) {
  return (
    <div className={`al-box al-${type}`}>
      {icon && <span className="al-icon">{icon}</span>}
      <div className="al-body">
        {title && <strong>{title}</strong>}
        {body}
        {time && <div className="al-t">{time}</div>}
      </div>
    </div>
  )
}
