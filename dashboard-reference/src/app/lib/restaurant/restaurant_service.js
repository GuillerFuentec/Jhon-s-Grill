import 'server-only'
/*
 * ╔══════════════════════════════════════════════════════════════════════════════════╗
 * ║  █████   ██████   █████  ██████   ████   ██  ██  █████    ████   ██  ██  ██████  ║
 * ║  ██  ██  ██      ██        ██    ██  ██  ██  ██  ██  ██  ██  ██  ███ ██    ██    ║
 * ║  █████   █████    ████     ██    ██████  ██  ██  █████   ██████  ██████    ██    ║
 * ║  ██ ██   ██          ██    ██    ██  ██  ██  ██  ██ ██   ██  ██  ██ ███    ██    ║
 * ║  ██  ██  ██████  █████     ██    ██  ██   ████   ██  ██  ██  ██  ██  ██    ██    ║
 * ╚══════════════════════════════════════════════════════════════════════════════════╝
 */
// *****************************POST***********************************************************
async function restaurantRequest(city_id, { body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/cities/${city_id}/restaurants`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}
// Export
export const createRestaurants = (city_id, { body, token }) => restaurantRequest(city_id, { body, token })

// *****************************Update***********************************************************
async function updateRestaurantStatusRequest(city_id, restaurant_id, { body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/cities/${city_id}/restaurants/${restaurant_id}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}
// Export
export const updateRestaurantStatus = (city_id, restaurant_id, { body, token }) => updateRestaurantStatusRequest(city_id, restaurant_id, { body, token })

// *****************************GET RESTAURANT BY ID*****************************************************
async function RestaurantByIdRequest(city_id, restaurant_id, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/cities/${city_id}/restaurants/${restaurant_id}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

// Export
export const getRestaurantByIdRequest = (city_id, restaurant_id, { token }) =>
    RestaurantByIdRequest(city_id, restaurant_id, { token })

// *****************************Delete***********************************************************
async function deleteRestaurantRequest(city_id, restaurant_id, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/cities/${city_id}/restaurants/${restaurant_id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = response.status === 204
        ? null
        : await response.json().catch((error) => {
            if (response.ok) throw error
            return { detail: 'FastAPI no pudo eliminar el restaurante' }
        })
    return { ok: response.ok, status: response.status, data }
}

// Export
export const deleteRestaurant = (city_id, restaurant_id, { token }) =>
    deleteRestaurantRequest(city_id, restaurant_id, { token })

// *****************************Delete Multiple********************************
async function deleteMultipleRestaurantRequest(city_id, { body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/cities/${city_id}/restaurants/`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = await response.json().catch((error) => {
        if (response.ok) throw error
        return { detail: 'FastAPI no pudo eliminar los restaurantes' }
    })
    return { ok: response.ok, status: response.status, data }
}

// Export
export const deleteMultipleRestaurant = (city_id, { body, token }) =>
    deleteMultipleRestaurantRequest(city_id, { body, token })

// *****************************GET ALL Restaurants********************************
async function getAllRestaurantsRequest(token) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/cities/restaurants`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = await response.json().catch((error) => {
        if (response.ok) throw error
        return { detail: 'FastAPI no pudo eliminar los restaurantes' }
    })
    return { ok: response.ok, status: response.status, data }
}

// Export
export const getAllRestaurants = (token) =>
    getAllRestaurantsRequest(token)

// ************************Public Data Restaurant****************************************************
export function publicRestaurant(restaurant) {
    if (!restaurant) throw new Error('Respuesta de City inválida')
    return {
        id: 0,
        city_id: 0,
        city_name: string,
        name: string,
        contact_email: string,
        phone: string,
        address: string,
        website: string,
        owner: {}
    }
}
