import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestCreateProduct } from '@/app/lib/product/product'

export async function POST(request, { params }) {

    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id: restaurant_id } = await params
    const restaurantId = Number(restaurant_id)

    if (!/^\d+$/.test(restaurant_id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Categoria inválida' }, { status: 422 })
    }

    const contentType = (request.headers.get('content-type') ?? '')
        .split(';')[0]
        .trim()
        .toLowerCase()
    const isMultipart = contentType === 'multipart/form-data'

    let body
    try {
        body = isMultipart ? await request.formData() : await request.json()
    } catch {
        return Response.json(
            { detail: isMultipart ? 'Formulario inválido' : 'JSON inválido' },
            { status: 400 }
        )
    }

    if (isMultipart) {
        const prices = body.getAll('price_cents')
        const [price] = prices

        if ((!body.has('variants') || prices.length > 0) && (
            prices.length !== 1 ||
            typeof price !== 'string' ||
            !/^\d+$/.test(price) ||
            !Number.isSafeInteger(Number(price))
        )) {
            return Response.json(
                { detail: 'El precio debe ser un entero en centavos' },
                { status: 422 }
            )
        }
    }

    try {
        const data = await requestCreateProduct(restaurantId, body)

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
