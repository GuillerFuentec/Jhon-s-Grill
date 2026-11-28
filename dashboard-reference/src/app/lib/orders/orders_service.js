import 'server-only'
/*
 * ╔══════════════════════════════════════════════════╗
 * ║   ████   █████   █████   ██████  █████    █████  ║
 * ║  ██  ██  ██  ██  ██  ██  ██      ██  ██  ██      ║
 * ║  ██  ██  █████   ██  ██  █████   █████    ████   ║
 * ║  ██  ██  ██ ██   ██  ██  ██      ██ ██       ██  ║
 * ║   ████   ██  ██  █████   ██████  ██  ██  █████   ║
 * ╚══════════════════════════════════════════════════╝
 */

// *****************************GET ALL Restaurants********************************
async function getAllOrdersByRestRequest(restaurant_id, { token, page, perPage }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')

    const url = new URL(`${baseUrl}/restaurants/${restaurant_id}/orders`)
    if (page != null) url.searchParams.set('page', String(page))
    if (perPage != null) url.searchParams.set('per_page', String(perPage))

    const response = await fetch(`${url}`, {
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
export const getAllOrdersByRest = (restaurant_id, { token, page, perPage }) =>
    getAllOrdersByRestRequest(restaurant_id, { token, page, perPage })

async function updateOrderStatusRequest(restaurantId, orderId, { status, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

export const updateOrderStatus = (restaurantId, orderId, { status, token }) =>
    updateOrderStatusRequest(restaurantId, orderId, { status, token })
