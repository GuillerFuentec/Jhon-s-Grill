import { getSession } from "@/app/lib/auth/session"
import { createCategory, deleteCategory, GetCategories, writeCategory } from "@/app/lib/category/category_service"


export async function requestCreateCategory(restaurant_id, body) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return createCategory(restaurant_id, { body, token })
}

export async function requestGetCategories(restaurant_id) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    const result = await GetCategories(restaurant_id, { token })
    if (result.status === 401 || result.status === 403) {
        return result
    }
    if (!result.ok) throw new Error('No se pudo verificar la sesión')
    return result
}

export async function requestDeleteCategory(restaurantId, categoryId) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return deleteCategory(restaurantId, categoryId, { token })
}

export async function requestCategoryUpdate(restaurantId, { target, method, body }) {
    const token = await getSession()
    if (!token) {
        return { status: 401, data: { detail: 'No autenticado' } }
    }

    return writeCategory(restaurantId, { target, method, body, token })
}
