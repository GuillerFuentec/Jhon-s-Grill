import { updateCityTax, deleteCity } from "@/app/lib/cities/cities";
import { validateOrigin } from '@/app/lib/auth/csrf'

export async function PATCH(request, { params }) {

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
        const result = await updateCityTax(city_id, body)
        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json({ detail: 'No se pudo actualizar la tasa' }, { status: 502 })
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

    try {
        const result = await deleteCity(cityId)
        if (result.status === 204) return new Response(null, { status: 204 })

        return Response.json(result.data, { status: result.status })
    } catch (error) {
        console.error(`DELETE ciudad ${cityId}: ${error?.stack ?? error}`)

        if (error?.cause) {
            console.error(`Causa: ${error.cause.code ?? ''} ${error.cause.message ?? error.cause}`)
        }

        return Response.json(
            { detail: 'No se pudo eliminar la ciudad' },
            { status: 502 }
        )
    }
}

