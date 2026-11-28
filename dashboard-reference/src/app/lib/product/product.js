import { getSession } from "@/app/lib/auth/session"
import { createProduct, getCatalogProducts, updateProduct, deactivateProduct, deleteProduct } from '@/app/lib/product/product_service'


export async function requestCreateProduct(restaurant_id, body) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return createProduct(restaurant_id, { body, token })
}

export async function requestCatalogProducts(restaurantId, options) {
    const token = await getSession()

    if (!token) {
        return { ok: false, status: 401, data: { detail: 'No autenticado' } }
    }

    return getCatalogProducts(restaurantId, { ...options, token })
}

export async function requestUpdateProduct(restaurantId, productId, body) {
    const token = await getSession()

    if (!token) {
        return { ok: false, status: 401, data: { detail: 'No autenticado' } }
    }

    return updateProduct(restaurantId, productId, { body, token })
}

export async function requestDeactivateProduct(restaurantId, productId) {
    const token = await getSession()

    if (!token) {
        return { ok: false, status: 401, data: { detail: 'No autenticado' } }
    }

    return deactivateProduct(restaurantId, productId, { token })
}

export async function requestDeleteProduct(restaurantId, productId) {
    const token = await getSession()

    if (!token) {
        return { ok: false, status: 401, data: { detail: 'No autenticado' } }
    }

    return deleteProduct(restaurantId, productId, { token })
}