import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestCategoryUpdate, requestDeleteCategory } from '@/app/lib/category/category'

export async function DELETE(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id, categoryId } = await params
    const restaurantId = Number(id)
    const categoryIdNumber = Number(categoryId)

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    if (!/^\d+$/.test(categoryId) || !Number.isSafeInteger(categoryIdNumber) || categoryIdNumber < 1) {
        return Response.json({ detail: 'Categoría inválida' }, { status: 422 })
    }

    try {
        const result = await requestDeleteCategory(restaurantId, categoryIdNumber)
        if (result.status === 204) return new Response(null, { status: 204 })

        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json({ detail: 'No se pudo eliminar la categoría' }, { status: 502 })
    }
}

export async function PATCH(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id, categoryId } = await params
    const restaurant = Number(id)
    const category = Number(categoryId)
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurant) || restaurant < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }
    if (!/^\d+$/.test(categoryId) || !Number.isSafeInteger(category) || category < 1) {
        return Response.json({ detail: 'Categoría inválida' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'JSON inválido' }, { status: 400 })
    }

    try {
        const { data, status } = await requestCategoryUpdate(restaurant, { target: category, method: 'PATCH', body })
        if (status === 204) return new Response(null, { status: 204 })

        return Response.json(data, { status })
    } catch {
        return Response.json({ detail: 'No se pudo actualizar la categoría' }, { status: 502 })
    }
}
