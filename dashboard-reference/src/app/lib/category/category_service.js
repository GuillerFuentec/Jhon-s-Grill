import 'server-only'


// *****************************POST NEW CATEGORY********************************
async function createCategoryRequest(restaurant_id, { body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurant_id}/categories`, {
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
export const createCategory = (restaurant_id, { body, token }) =>
    createCategoryRequest(restaurant_id, { body, token })

// *****************************GET ALL CATEGORIES********************************
async function GetCategoriesRequest(restaurant_id, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurant_id}/categories`, {
        method: 'GET',
        headers: {
            "Authorization": `Bearer ${token}`
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })
    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

// Export
export const GetCategories = (restaurant_id, { token }) =>
    GetCategoriesRequest(restaurant_id, { token })   

export async function deleteCategory(restaurantId, categoryId, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/categories/${categoryId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = response.status === 204
        ? null
        : await response.json().catch((error) => {
            if (response.ok) throw error
            return { detail: 'FastAPI no pudo eliminar la categoría' }
        })
    return { ok: response.ok, status: response.status, data }
}

export async function writeCategory(restaurantId, { target, method, body, token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/categories/${target}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = response.status === 204 ? null : await response.json().catch((error) => {
        if (response.ok) throw error
        return { detail: 'FastAPI no pudo guardar los cambios de categorías' }
    })
    return { status: response.status, data }
}
