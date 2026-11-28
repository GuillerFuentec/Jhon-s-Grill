import { validateOrigin } from '@/app/lib/auth/csrf'
import { getAllOrdersByRestaurants } from '@/app/lib/orders/orders'

export async function GET(request, { params }) {
    const { id } = await params
    const restaurantId = Number(id)

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    try {
        const { searchParams } = new URL(request.url)
        const result = await getAllOrdersByRestaurants(restaurantId, {
            page: searchParams.get('page'),
            perPage: searchParams.get('per_page'),
        })
        return Response.json(result.data, { status: result.status })
    } catch (error) {
        console.error(`Error consultando las órdenes del restaurante ${restaurantId}`, error)
        return Response.json({ detail: 'No se pudieron obtener las órdenes' }, { status: 502 })
    }
}