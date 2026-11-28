import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestCreateCategory, requestGetCategories } from '@/app/lib/category/category'

export async function POST(request, { params }) {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id: restaurant_id } = await params
    const restaurantId = Number(restaurant_id)

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Categoria inválida' }, { status: 422 })
    }

    let body

    try {
        body = await request.json()
    } catch {
        return Response.json(
            { detail: 'JSON inválido' },
            { status: 400 }
        )
    }

    try {
        const data = await requestCreateCategory(restaurantId, body)

        return Response.json(data.data, {
            status: data.status,
        })
    } catch {
        return Response.json(
            { detail: 'Error al comunicarse con el servidor' },
            { status: 502 }
        )
    }
}

export async function GET(request, { params }) {

    const { id: restaurant_id } = await params
    const restaurantId = Number(restaurant_id)

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Categoria inválida' }, { status: 422 })
    }

    try {
        const data = await requestGetCategories(restaurantId)

        return Response.json(data.data, {
            status: data.status,
        })
    } catch {
        return Response.json(
            { detail: 'Error al comunicarse con el servidor' },
            { status: 502 }
        )
    }
}