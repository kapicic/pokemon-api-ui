import { useState, useEffect, useCallback } from 'react'
import PokemonGrid from './components/PokemonGrid'
import PokemonModal from './components/PokemonModal'
import BattleArena from './components/BattleArena'
import SearchBar from './components/SearchBar'
import TypeFilter from './components/TypeFilter'
import './App.css'

const POKEMON_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
  'dragon', 'dark', 'steel', 'fairy'
]

const TYPE_BG_COLORS = {
  normal:   '#e8e8d8',
  fire:     '#fde0c8',
  water:    '#ccdcfc',
  grass:    '#d0edbc',
  electric: '#fdf4c0',
  ice:      '#d8f4f4',
  fighting: '#f0c8c8',
  poison:   '#e0c0e0',
  ground:   '#f4e8c0',
  flying:   '#e4dcfc',
  psychic:  '#fdd0dc',
  bug:      '#e4eea0',
  rock:     '#ece0b8',
  ghost:    '#d4c8e8',
  dragon:   '#d0c0fc',
  dark:     '#d0c4b8',
  steel:    '#e8e8f4',
  fairy:    '#fce8ec',
}

export default function App() {
  const [allPokemon, setAllPokemon] = useState([])
  const [displayedPokemon, setDisplayedPokemon] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState('')
  const [selectedPokemon, setSelectedPokemon] = useState(null)
  const [page, setPage] = useState(1)
  const [typeBgEnabled, setTypeBgEnabled] = useState(false)
  const [battleMode, setBattleMode] = useState(false)
  const [battleP1, setBattleP1] = useState(null)
  const [battleP2, setBattleP2] = useState(null)
  const [showBattleArena, setShowBattleArena] = useState(false)
  const PAGE_SIZE = 40

  useEffect(() => {
    async function fetchAll() {
      setLoading(true)
      const res = await fetch('https://pokeapi.co/api/v2/pokemon/?limit=150')
      const data = await res.json()
      const enriched = await Promise.all(
        data.results.map(async (p) => {
          const r = await fetch(p.url)
          return r.json()
        })
      )

      // Fetch the special Pokemon ludilo endpoint
      try {
        const ludiloRes = await fetch('https://pokeapi.co/api/v2/pokemon/ludilo/?limit=150')
        if (ludiloRes.ok) {
          const ludiloData = await ludiloRes.json()
          enriched.push(ludiloData)
        }
      } catch (err) {
        console.log('ludilo endpoint not available')
      }

      setAllPokemon(enriched)
      setLoading(false)
    }
    fetchAll()
  }, [])

  const applyFilters = useCallback(() => {
    let filtered = allPokemon
    if (search.trim()) {
      filtered = filtered.filter((p) =>
        p.name.includes(search.toLowerCase().trim())
      )
    }
    if (activeType) {
      filtered = filtered.filter((p) =>
        p.types.some((t) => t.type.name === activeType)
      )
    }
    setDisplayedPokemon(filtered)
    setPage(1)
  }, [allPokemon, search, activeType])

  useEffect(() => {
    applyFilters()
  }, [applyFilters])

  const paginated = displayedPokemon.slice(0, page * PAGE_SIZE)
  const hasMore = paginated.length < displayedPokemon.length

  function handleCardClick(pokemon) {
    if (battleMode) {
      if (battleP1?.id === pokemon.id) {
        setBattleP1(null)
      } else if (battleP2?.id === pokemon.id) {
        setBattleP2(null)
      } else if (!battleP1) {
        setBattleP1(pokemon)
      } else if (!battleP2) {
        setBattleP2(pokemon)
      }
    } else {
      setSelectedPokemon(pokemon)
    }
  }

  function toggleBattleMode() {
    setBattleMode(m => !m)
    setBattleP1(null)
    setBattleP2(null)
  }

  const primaryType = selectedPokemon?.types[0]?.type?.name
  const appBg = typeBgEnabled && primaryType ? TYPE_BG_COLORS[primaryType] : '#f0f0f0'

  return (
    <div className="app" style={{ background: appBg }}>
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <img
              src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png"
              alt="pokeball"
            />
            <h1>Pokedex</h1>
          </div>
          <SearchBar value={search} onChange={setSearch} />
          <button
            className={`battle-mode-btn${battleMode ? ' active' : ''}`}
            onClick={toggleBattleMode}
            title="Toggle battle mode"
          >
            Battle
          </button>
          <label className="type-bg-toggle" title="Color background by Pokémon type">
            <input
              type="checkbox"
              checked={typeBgEnabled}
              onChange={(e) => setTypeBgEnabled(e.target.checked)}
            />
            <span className="toggle-track">
              <span className="toggle-thumb" />
            </span>
            <span className="toggle-label">Type BG</span>
          </label>
        </div>
      </header>

      {battleMode && (
        <div className="battle-banner">
          <div className="battle-banner-inner">
            <div className="battle-pick-slot">
              {battleP1 ? (
                <span className="battle-pick p1-pick">{battleP1.name}</span>
              ) : (
                <span className="battle-pick-empty">Select P1</span>
              )}
            </div>
            <span className="battle-banner-vs">⚔</span>
            <div className="battle-pick-slot">
              {battleP2 ? (
                <span className="battle-pick p2-pick">{battleP2.name}</span>
              ) : (
                <span className="battle-pick-empty">Select P2</span>
              )}
            </div>
            {battleP1 && battleP2 && (
              <button className="fight-btn" onClick={() => setShowBattleArena(true)}>
                Fight!
              </button>
            )}
          </div>
        </div>
      )}

      <TypeFilter
        types={POKEMON_TYPES}
        active={activeType}
        onSelect={(t) => setActiveType((prev) => (prev === t ? '' : t))}
      />

      <main className="main">
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Loading Pokemon...</p>
          </div>
        ) : displayedPokemon.length === 0 ? (
          <div className="empty">No Pokemon found.</div>
        ) : (
          <>
            <p className="count">{displayedPokemon.length} Pokemon</p>
            <PokemonGrid
              pokemon={paginated}
              onSelect={handleCardClick}
              battleP1={battleP1}
              battleP2={battleP2}
            />
            {hasMore && (
              <button className="load-more" onClick={() => setPage((p) => p + 1)}>
                Load more
              </button>
            )}
          </>
        )}
      </main>

      {selectedPokemon && (
        <PokemonModal pokemon={selectedPokemon} onClose={() => setSelectedPokemon(null)} />
      )}

      {showBattleArena && battleP1 && battleP2 && (
        <BattleArena
          p1={battleP1}
          p2={battleP2}
          onClose={() => setShowBattleArena(false)}
        />
      )}
    </div>
  )
}
