import { listCities, createCity } from "@/app/lib/cities/cities";
import { validateOrigin } from '@/app/lib/auth/csrf'
import { countryName } from '@/app/lib/cities/countries'

export async function GET() {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    try {
        const citiesResult = await listCities()
        return Response.json(citiesResult.data, {
            status: citiesResult.status,
        })
    } catch {
        return Response.json(
            { detail: 'No se pudieron consultar las ciudades' },
            { status: 502 }
        )
    }
}

export async function POST(request) {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'El JSON no es válido' }, { status: 400 })
    }

    const code = typeof body?.country_code === 'string' ? body.country_code.trim().toUpperCase() : ''
    const country = countryName(code)
    if (!country) {
        return Response.json({
            detail: [{ loc: ['body', 'country_code'], msg: 'Selecciona un país válido.' }],
        }, { status: 422 })
    }

    try {
        const result = await createCity({ ...body, country, country_code: code })
        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json(
            { detail: 'No se pudo crear ciudades' },
            { status: 502 }
        )
    }
}
