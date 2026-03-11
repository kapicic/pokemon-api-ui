import './TypeFilter.css'

export default function TypeFilter({ types, active, onSelect }) {
  return (
    <div className="type-filter">
      {types.map((t) => (
        <button
          key={t}
          className={`type-filter-btn type-${t} ${active === t ? 'active' : ''}`}
          onClick={() => onSelect(t)}
        >
          {t}
        </button>
      ))}
    </div>
  )
}
