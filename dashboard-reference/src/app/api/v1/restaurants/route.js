import { validateOrigin } from '@/app/lib/auth/csrf'
import { getAllRestaurants } from '@/app/lib/restaurant/restaurant_service'

export async function GET() {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    try {
        const restaurantResult = await getAllRestaurants()
        return Response.json(restaurantResult.data, {
            status: restaurantResult.status,
        })
    } catch {
        return Response.json(
            { detail: 'No se pudieron consultar las ciudades' },
            { status: 502 }
        )
    }
}