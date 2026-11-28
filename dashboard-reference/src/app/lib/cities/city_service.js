import 'server-only'
/*
 * ╔══════════════════════════════════╗
 * ║   █████  ██████  ██████  ██  ██  ║
 * ║  ██        ██      ██    ██  ██  ║
 * ║  ██        ██      ██     ████   ║
 * ║  ██        ██      ██      ██    ║
 * ║   █████  ██████    ██      ██    ║
 * ╚══════════════════════════════════╝
 */

async function cityRequest({ body, token, path = '' }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/cities${path}`, {
        method: body ? 'POST' : 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

async function updateCityTaxRequest(city_id, { body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/cities/${city_id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

async function deleteCityRequest(city_id, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/cities/${city_id}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = response.status === 204
        ? null
        : await response.json().catch((error) => {
            if (response.ok) throw error
            return { detail: 'FastAPI no pudo eliminar la ciudad' }
        })
    return { ok: response.ok, status: response.status, data }
}

export const fetchCities = (token) => cityRequest({ token })
export const fetchCity = (city_id, token) =>
    cityRequest({
        path: `/${encodeURIComponent(city_id)}`,
        token,
    })
export const createCities = ({ body, token }) => cityRequest({ body, token })
export const requestCityTaxUpdate = (city_id, { body, token }) => updateCityTaxRequest(city_id, { body, token })
export const requestDeleteCity = (city_id, { token }) => deleteCityRequest(city_id, { token })

export function publicCity(city) {
    if (!city) throw new Error('Respuesta de City inválida')
    return {
        id: city.id,
        name: city.name,
        state: city.state,
        country: city.country,
        tax_rate_bps: city.tax_rate_bps,
        max_restaurants: city.max_restaurants,
        restaurants: city.restaurants
    }

}