import './PokemonCard.css'

export default function PokemonCard({ pokemon, onClick }) {
  const sprite =
    pokemon.sprites.other['official-artwork'].front_default ||
    pokemon.sprites.front_default

  const primaryType = pokemon.types[0].type.name

  return (
    <div className={`card type-${primaryType}`} onClick={onClick}>
      <div className="card-id">#{String(pokemon.id).padStart(3, '0')}</div>
      <div className="card-img-wrap">
        <img src={sprite} alt={pokemon.name} className="card-img" />
      </div>
      <div className="card-name">{pokemon.name}</div>
      <div className="card-types">
        {pokemon.types.map((t) => (
          <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
            {t.type.name}
          </span>
        ))}
      </div>
    </div>
  )
}
