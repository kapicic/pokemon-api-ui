import { useEffect } from 'react'
import './PokemonModal.css'

const STAT_COLORS = {
  hp: '#ff5959',
  attack: '#f5ac78',
  defense: '#fae078',
  'special-attack': '#9db7f5',
  'special-defense': '#a7db8d',
  speed: '#fa92b2',
}

export default function PokemonModal({ pokemon, onClose }) {
  const sprite =
    pokemon.sprites.other['official-artwork'].front_default ||
    pokemon.sprites.front_default

  const primaryType = pokemon.types[0].type.name
  const maxStat = 255

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal type-bg-${primaryType}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose}>x</button>

        <div className="modal-header">
          <span className="modal-id">#{String(pokemon.id).padStart(3, '0')}</span>
          <h2 className="modal-name">{pokemon.name}</h2>
          <div className="modal-types">
            {pokemon.types.map((t) => (
              <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
                {t.type.name}
              </span>
            ))}
          </div>
        </div>

        <div className="modal-body">
          <div className="modal-img-wrap">
            <img src={sprite} alt={pokemon.name} className="modal-img" />
          </div>

          <div className="modal-info">
            <div className="modal-measurements">
              <div className="measurement">
                <span className="measurement-label">Height</span>
                <span className="measurement-value">{(pokemon.height / 10).toFixed(1)} m</span>
              </div>
              <div className="measurement">
                <span className="measurement-label">Weight</span>
                <span className="measurement-value">{(pokemon.weight / 10).toFixed(1)} kg</span>
              </div>
            </div>

            <div className="modal-abilities">
              <h3>Abilities</h3>
              <div className="ability-list">
                {pokemon.abilities.map((a) => (
                  <span key={a.ability.name} className="ability-badge">
                    {a.ability.name.replace('-', ' ')}
                    {a.is_hidden && <em> (hidden)</em>}
                  </span>
                ))}
              </div>
            </div>

            <div className="modal-stats">
              <h3>Base Stats</h3>
              {pokemon.stats.map((s) => (
                <div key={s.stat.name} className="stat-row">
                  <span className="stat-name">{s.stat.name}</span>
                  <span className="stat-val">{s.base_stat}</span>
                  <div className="stat-bar-bg">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${(s.base_stat / maxStat) * 100}%`,
                        backgroundColor: STAT_COLORS[s.stat.name] || '#aaa',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
