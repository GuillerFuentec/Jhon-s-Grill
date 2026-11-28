import 'server-only'

async function productRequest(path, { method, body, token, signal }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const timeout = AbortSignal.timeout(10_000)
    const headers = new Headers({ Authorization: `Bearer ${token}` })
    const isJson = body !== undefined && !(body instanceof FormData)

    if (isJson) headers.set('Content-Type', 'application/json')

    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: isJson ? JSON.stringify(body) : body,
        cache: 'no-store',
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })

    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

export const createProduct = (restaurantId, { body, token }) =>
    productRequest(`/restaurants/${restaurantId}/products`, {
        method: 'POST',
        body,
        token,
    })

export function getCatalogProducts(restaurantId, {
    token,
    page = 1,
    perPage = 20,
    search,
    categoryId = null,
    signal,
}) {
    const query = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    })

    if (search) {
        query.set('search', search)
    }
    if (categoryId !== null) {
        query.set('category_id', String(categoryId))
    }

    return productRequest(`/restaurants/${restaurantId}/catalog/products?${query}`, {
        method: 'GET',
        token,
        signal,
    })
}

export const updateProduct = (restaurantId, productId, { body, token }) =>
    productRequest(`/restaurants/${restaurantId}/products/${productId}`, {
        method: 'PATCH',
        body,
        token,
    })

async function deactivateProductRequest(restaurantId, productId, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = await response.json()
    return { ok: response.ok, status: response.status, data }
}

export const deactivateProduct = (restaurantId, productId, { token }) =>
    deactivateProductRequest(restaurantId, productId, { token })

async function deleteProductRequest(restaurantId, productId, { token }) {
    if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')

    const baseUrl = process.env.FASTAPI_URL.replace(/\/$/, '')
    const response = await fetch(`${baseUrl}/restaurants/${restaurantId}/products/${productId}/delete`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
    })

    const data = response.status === 204
        ? null
        : await response.json().catch((error) => {
            if (response.ok) throw error
            return { detail: 'FastAPI no pudo eliminar el producto' }
        })

    return { ok: response.ok, status: response.status, data }
}

export const deleteProduct = (restaurantId, productId, { token }) =>
    deleteProductRequest(restaurantId, productId, { token })


