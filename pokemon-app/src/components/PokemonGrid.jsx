import PokemonCard from './PokemonCard'
import './PokemonGrid.css'

export default function PokemonGrid({ pokemon, onSelect, battleP1, battleP2 }) {
  return (
    <div className="grid">
      {pokemon.map((p) => (
        <PokemonCard
          key={p.id}
          pokemon={p}
          onClick={() => onSelect(p)}
          battleRole={
            battleP1?.id === p.id ? 'p1' :
            battleP2?.id === p.id ? 'p2' :
            null
          }
        />
      ))}
    </div>
  )
}
