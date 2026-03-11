import { useState, useEffect, useCallback } from 'react'
import PokemonGrid from './components/PokemonGrid'
import PokemonModal from './components/PokemonModal'
import SearchBar from './components/SearchBar'
import TypeFilter from './components/TypeFilter'
import './App.css'

const POKEMON_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
  'dragon', 'dark', 'steel', 'fairy'
]

export default function App() {
  const [allPokemon, setAllPokemon] = useState([])
  const [displayedPokemon, setDisplayedPokemon] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState('')
  const [selectedPokemon, setSelectedPokemon] = useState(null)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 40

  useEffect(() => {
    async function fetchAll() {
      setLoading(true)
      const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151')
      const data = await res.json()
      const enriched = await Promise.all(
        data.results.map(async (p) => {
          const r = await fetch(p.url)
          return r.json()
        })
      )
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

  return (
    <div className="app">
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
        </div>
      </header>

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
            <PokemonGrid pokemon={paginated} onSelect={setSelectedPokemon} />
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
    </div>
  )
}
