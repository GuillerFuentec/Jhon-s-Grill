import { updateRestaurantStatus } from '@/app/lib/restaurant/restaurant'
import { validateOrigin } from '@/app/lib/auth/csrf'

export async function PATCH(request, { params }) {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { city_id, restaurant_id } = await params
    const id = Number(city_id)
    const r_id = Number(restaurant_id)

    if (!/^\d+$/.test(city_id) || !Number.isSafeInteger(id) || id < 1) {
        return Response.json({ detail: 'Ciudad inválida' }, { status: 422 })
    }

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(r_id) || r_id < 1) {
        return Response.json({ detail: 'Restaurant inválido' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'El JSON no es válido' }, { status: 400 })
    }

    try {
        const result = await updateRestaurantStatus(city_id, restaurant_id, body)
        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json({ detail: 'No se pudo actualizar la tasa' }, { status: 502 })
    }
}