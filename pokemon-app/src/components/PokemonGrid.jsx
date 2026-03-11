import PokemonCard from './PokemonCard'
import './PokemonGrid.css'

export default function PokemonGrid({ pokemon, onSelect }) {
  return (
    <div className="grid">
      {pokemon.map((p) => (
        <PokemonCard key={p.id} pokemon={p} onClick={() => onSelect(p)} />
      ))}
    </div>
  )
}
