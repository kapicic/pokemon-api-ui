// API Configuration
// This file contains the API endpoints used by the application

// Default PokeAPI endpoint
export const DEFAULT_POKEMON_API = 'https://pokeapi.co/api/v2/pokemon/?limit=150'

// Custom test endpoint (ludilo demo)
export const LUDILO_DEMO_POKEMON_API = 'https://pokeapi.co/api/v2/pokemon/ludilo/demo123/?limit=150'

// Active API endpoint - change this to switch between endpoints
export const ACTIVE_POKEMON_API = DEFAULT_POKEMON_API

// Available API endpoints
export const API_ENDPOINTS = {
  default: DEFAULT_POKEMON_API,
  ludilo_demo: LUDILO_DEMO_POKEMON_API,
}
