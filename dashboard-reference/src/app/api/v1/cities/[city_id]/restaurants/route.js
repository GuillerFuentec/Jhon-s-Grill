
import { deleteRestaurantsSchema } from '@/app/schemas/restaurant_schema';
import { createRestaurant, deleteMultipleRestaurant } from "@/app/lib/restaurant/restaurant";
import { validateOrigin } from '@/app/lib/auth/csrf'

export async function POST(request, { params }) {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }
    const { city_id } = await params

    const id = Number(city_id)
    if (!/^\d+$/.test(city_id) || !Number.isSafeInteger(id) || id < 1) {
        return Response.json({ detail: 'Ciudad inválida' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'El JSON no es válido' }, { status: 400 })
    }

    try {
        const result = await createRestaurant(city_id, body)
        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json({ detail: 'No se pudo crear el restaurante' }, { status: 502 })
    }
}


export async function DELETE(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { city_id } = await params
    const cityId = Number(city_id)

    if (!/^\d+$/.test(city_id) || !Number.isSafeInteger(cityId) || cityId < 1) {
        return Response.json({ detail: 'Ciudad inválida' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'El JSON no es válido' }, { status: 400 })
    }

    const parsed = deleteRestaurantsSchema.safeParse(body)
    if (!parsed.success) {
        return Response.json(
            { detail: 'Selecciona al menos un ID de restaurante válido' },
            { status: 422 }
        )
    }

    try {
        const result = await deleteMultipleRestaurant(cityId, parsed.data)
        return Response.json(result.data, { status: result.status })
    } catch (error) {
        console.error('Error al eliminar restaurantes', error)
        return Response.json({ detail: 'No se pudo completar el borrado' }, { status: 502 })
    }
}