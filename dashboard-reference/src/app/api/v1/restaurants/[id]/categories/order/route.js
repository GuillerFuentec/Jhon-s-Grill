import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestCategoryUpdate } from '@/app/lib/category/category'

export async function PUT(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id } = await params
    const restaurantId = Number(id)
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'JSON inválido' }, { status: 400 })
    }

    try {
        const { data, status } = await requestCategoryUpdate(restaurantId, { target: 'order', method: 'PUT', body })
        if (status === 204) return new Response(null, { status: 204 })

        return Response.json(data, { status })
    } catch {
        return Response.json({ detail: 'No se pudo guardar el orden de las categorías' }, { status: 502 })
    }
}
