// Pokemon API Endpoints
const BASE_URL = 'https://pokeapi.co/api/v2'

export const ENDPOINTS = {
  // Main Pokemon endpoint
  POKEMON: `${BASE_URL}/pokemon/`,

  // Pokemon ludilo endpoint (alternative/demo endpoint)
  POKEMON_LUDILO: `${BASE_URL}/pokemon/ludilo/demo123/`,

  // Evolution chains
  EVOLUTION_CHAIN: `${BASE_URL}/evolution-chain/`,

  // Generations
  GENERATION: `${BASE_URL}/generation/`,
}

// Default endpoint configuration
export const DEFAULT_POKEMON_ENDPOINT = ENDPOINTS.POKEMON
export const DEFAULT_POKEMON_LIMIT = 150
