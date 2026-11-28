import { deleteRestaurant, getRestaurantById } from "@/app/lib/restaurant/restaurant";
import { validateOrigin } from '@/app/lib/auth/csrf'

export async function DELETE(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { city_id, restaurant_id } = await params
    const cityId = Number(city_id)
    const restaurantId = Number(restaurant_id)

    if (!/^\d+$/.test(city_id) || !Number.isSafeInteger(cityId) || cityId < 1) {
        return Response.json({ detail: 'Ciudad inválida' }, { status: 422 })
    }

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    try {
        const result = await deleteRestaurant(cityId, restaurantId)
        if (result.status === 204) return new Response(null, { status: 204 })

        return Response.json(result.data, { status: result.status })
    } catch (error) {
        console.error(`DELETE ciudad ${cityId}, restaurante ${restaurantId}: ${error?.stack ?? error}`)

        if (error?.cause) {
            console.error(`Causa: ${error.cause.code ?? ''} ${error.cause.message ?? error.cause}`)
        }

        return Response.json(
            { detail: 'No se pudo eliminar el restaurante' },
            { status: 502 }
        )
    }
}

export async function GET(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { city_id, restaurant_id } = await params
    const cityId = Number(city_id)
    const restaurantId = Number(restaurant_id)

    if (!/^\d+$/.test(city_id) || !Number.isSafeInteger(cityId) || cityId < 1) {
        return Response.json({ detail: 'Ciudad inválida' }, { status: 422 })
    }

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    try {
        const result = await getRestaurantById(cityId, restaurantId)
        return Response.json(result.data, { status: result.status })
    } catch (error) {
        console.error(`GET ciudad ${cityId}, restaurante ${restaurantId} info: ${error?.stack ?? error}`)

        if (error?.cause) {
            console.error(`Causa: ${error.cause.code ?? ''} ${error.cause.message ?? error.cause}`)
        }

        return Response.json(
            { detail: 'No se pudo obtener el restaurante' },
            { status: 502 }
        )
    }
}