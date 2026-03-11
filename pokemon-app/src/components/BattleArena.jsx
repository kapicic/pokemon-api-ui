import { useState, useRef, useEffect } from 'react'
import './BattleArena.css'

// Type effectiveness: attackerType -> defenderType -> multiplier
const TYPE_CHART = {
  normal:   { rock: 0.5, steel: 0.5, ghost: 0 },
  fire:     { fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5, grass: 2, ice: 2, bug: 2, steel: 2 },
  water:    { water: 0.5, grass: 0.5, dragon: 0.5, fire: 2, ground: 2, rock: 2 },
  grass:    { fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5, water: 2, ground: 2, rock: 2 },
  electric: { grass: 0.5, electric: 0.5, dragon: 0.5, ground: 0, water: 2, flying: 2 },
  ice:      { water: 0.5, ice: 0.5, fire: 0.5, steel: 0.5, grass: 2, ground: 2, flying: 2, dragon: 2 },
  fighting: { ghost: 0, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5, normal: 2, ice: 2, rock: 2, dark: 2, steel: 2 },
  poison:   { poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, grass: 2, fairy: 2 },
  ground:   { grass: 0.5, bug: 0.5, flying: 0, fire: 2, electric: 2, poison: 2, rock: 2, steel: 2 },
  flying:   { electric: 0.5, rock: 0.5, steel: 0.5, grass: 2, fighting: 2, bug: 2 },
  psychic:  { psychic: 0.5, steel: 0.5, dark: 0, fighting: 2, poison: 2 },
  bug:      { fire: 0.5, fighting: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5, grass: 2, psychic: 2, dark: 2 },
  rock:     { fighting: 0.5, ground: 0.5, steel: 0.5, fire: 2, ice: 2, flying: 2, bug: 2 },
  ghost:    { normal: 0, dark: 0.5, psychic: 2, ghost: 2 },
  dragon:   { steel: 0.5, fairy: 0, dragon: 2 },
  dark:     { fighting: 0.5, dark: 0.5, fairy: 0.5, psychic: 2, ghost: 2 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5, ice: 2, rock: 2, fairy: 2 },
  fairy:    { fire: 0.5, poison: 0.5, steel: 0.5, fighting: 2, dragon: 2, dark: 2 },
}

function getEffectiveness(atkTypes, defTypes) {
  let mult = 1
  for (const a of atkTypes) {
    const row = TYPE_CHART[a] || {}
    for (const d of defTypes) {
      mult *= row[d] ?? 1
    }
  }
  return mult
}

function effectivenessText(mult) {
  if (mult === 0) return 'No effect!'
  if (mult >= 4) return "Super effective!! (x4)"
  if (mult >= 2) return "Super effective!"
  if (mult > 0 && mult <= 0.5) return "Not very effective..."
  return null
}

function getStat(pokemon, name) {
  return pokemon.stats.find(s => s.stat.name === name)?.base_stat ?? 50
}

function simulateBattle(p1, p2) {
  const p1maxHp = getStat(p1, 'hp')
  const p2maxHp = getStat(p2, 'hp')
  let p1hp = p1maxHp
  let p2hp = p2maxHp
  const p1Types = p1.types.map(t => t.type.name)
  const p2Types = p2.types.map(t => t.type.name)
  const p1First = getStat(p1, 'speed') >= getStat(p2, 'speed')
  const events = []

  const doAttack = (isP1) => {
    const atk = getStat(isP1 ? p1 : p2, 'attack')
    const def = getStat(isP1 ? p2 : p1, 'defense')
    const atkTypes = isP1 ? p1Types : p2Types
    const defTypes = isP1 ? p2Types : p1Types
    const effectiveness = getEffectiveness(atkTypes, defTypes)
    const base = Math.max(1, Math.floor((atk / def) * 15))
    const jitter = Math.floor(Math.random() * 7) - 2
    const damage = Math.max(1, Math.floor(base * effectiveness) + jitter)
    if (isP1) p2hp = Math.max(0, p2hp - damage)
    else p1hp = Math.max(0, p1hp - damage)
    events.push({
      type: 'attack',
      attacker: isP1 ? 'p1' : 'p2',
      attackerName: (isP1 ? p1 : p2).name,
      defenderName: (isP1 ? p2 : p1).name,
      damage,
      effectiveness,
      p1hp,
      p2hp,
    })
  }

  let round = 0
  while (p1hp > 0 && p2hp > 0 && round < 60) {
    round++
    doAttack(p1First)
    if (p1hp <= 0 || p2hp <= 0) break
    doAttack(!p1First)
  }

  const winner = p1hp > 0 ? 'p1' : p2hp > 0 ? 'p2' : 'draw'
  events.push({ type: 'end', winner })
  return { events, p1maxHp, p2maxHp }
}

function BattlePokemon({ pokemon, hp, maxHp, shaking, flipped, won, lost }) {
  const sprite =
    pokemon.sprites.other['official-artwork'].front_default ||
    pokemon.sprites.front_default
  const primaryType = pokemon.types[0].type.name
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100))
  const hpColor = pct > 50 ? '#4caf50' : pct > 20 ? '#ff9800' : '#f44336'

  return (
    <div
      className={[
        'b-pokemon',
        `type-bg-${primaryType}`,
        shaking ? 'b-shake' : '',
        won ? 'b-won' : '',
        lost ? 'b-lost' : '',
      ].filter(Boolean).join(' ')}
    >
      {won && <div className="b-crown">👑</div>}
      <div className="b-name">{pokemon.name}</div>
      <div className="b-hp-wrap">
        <span className="b-hp-label">HP {hp} / {maxHp}</span>
        <div className="b-hp-track">
          <div className="b-hp-fill" style={{ width: `${pct}%`, background: hpColor }} />
        </div>
      </div>
      <div className="b-sprite-wrap">
        <img
          src={sprite}
          alt={pokemon.name}
          className={`b-sprite${flipped ? ' b-flipped' : ''}`}
        />
      </div>
      <div className="b-types">
        {pokemon.types.map(t => (
          <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
            {t.type.name}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function BattleArena({ p1, p2, onClose }) {
  const [phase, setPhase] = useState('ready') // ready | battling | ended
  const [p1hp, setP1Hp] = useState(() => getStat(p1, 'hp'))
  const [p2hp, setP2Hp] = useState(() => getStat(p2, 'hp'))
  const [p1maxHp] = useState(() => getStat(p1, 'hp'))
  const [p2maxHp] = useState(() => getStat(p2, 'hp'))
  const [shaking, setShaking] = useState(null)
  const [winner, setWinner] = useState(null)
  const [log, setLog] = useState([])
  const battleId = useRef(0)
  const logRef = useRef(null)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [log])

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function startBattle() {
    const id = ++battleId.current
    const result = simulateBattle(p1, p2)
    setP1Hp(result.p1maxHp)
    setP2Hp(result.p2maxHp)
    setLog([])
    setShaking(null)
    setWinner(null)
    setPhase('battling')

    let i = 0
    const next = () => {
      if (battleId.current !== id) return
      if (i >= result.events.length) return
      const ev = result.events[i++]

      if (ev.type === 'attack') {
        setShaking(ev.attacker === 'p1' ? 'p2' : 'p1')
        setTimeout(() => {
          if (battleId.current !== id) return
          setP1Hp(ev.p1hp)
          setP2Hp(ev.p2hp)
          const eff = effectivenessText(ev.effectiveness)
          setLog(prev => [...prev, {
            text: `${ev.attackerName} hits ${ev.defenderName} for ${ev.damage} damage!${eff ? ' ' + eff : ''}`,
            side: ev.attacker,
            effectiveness: ev.effectiveness,
          }])
          setShaking(null)
          setTimeout(next, 350)
        }, 500)
      } else if (ev.type === 'end') {
        setWinner(ev.winner)
        setPhase('ended')
        const winnerName =
          ev.winner === 'p1' ? p1.name :
          ev.winner === 'p2' ? p2.name : null
        setLog(prev => [...prev, {
          text: winnerName ? `${winnerName} wins the battle!` : "It's a draw!",
          side: 'end',
        }])
      }
    }

    setTimeout(next, 400)
  }

  function resetBattle() {
    battleId.current++
    setPhase('ready')
    setP1Hp(p1maxHp)
    setP2Hp(p2maxHp)
    setShaking(null)
    setWinner(null)
    setLog([])
  }

  return (
    <div className="battle-overlay" onClick={onClose}>
      <div className="battle-arena" onClick={e => e.stopPropagation()}>
        <div className="battle-header">
          <h2 className="battle-title">Battle Arena</h2>
          <button className="battle-close" onClick={onClose}>×</button>
        </div>

        <div className="battle-field">
          <BattlePokemon
            pokemon={p1}
            hp={p1hp}
            maxHp={p1maxHp}
            shaking={shaking === 'p1'}
            won={winner === 'p1'}
            lost={winner && winner !== 'draw' && winner !== 'p1'}
          />
          <div className="battle-vs">VS</div>
          <BattlePokemon
            pokemon={p2}
            hp={p2hp}
            maxHp={p2maxHp}
            shaking={shaking === 'p2'}
            flipped
            won={winner === 'p2'}
            lost={winner && winner !== 'draw' && winner !== 'p2'}
          />
        </div>

        <div className="battle-log" ref={logRef}>
          {phase === 'ready' && (
            <p className="log-hint">Press Start Battle to begin!</p>
          )}
          {log.map((entry, i) => (
            <p
              key={i}
              className={[
                'log-entry',
                `log-${entry.side}`,
                entry.effectiveness >= 2 ? 'log-super' : '',
                entry.effectiveness > 0 && entry.effectiveness <= 0.5 ? 'log-weak' : '',
                entry.effectiveness === 0 ? 'log-immune' : '',
              ].filter(Boolean).join(' ')}
            >
              {entry.text}
            </p>
          ))}
        </div>

        <div className="battle-controls">
          {phase === 'ready' && (
            <button className="battle-btn start-btn" onClick={startBattle}>
              Start Battle!
            </button>
          )}
          {phase === 'battling' && (
            <span className="battle-status">Battle in progress...</span>
          )}
          {phase === 'ended' && (
            <button className="battle-btn reset-btn" onClick={resetBattle}>
              Battle Again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
