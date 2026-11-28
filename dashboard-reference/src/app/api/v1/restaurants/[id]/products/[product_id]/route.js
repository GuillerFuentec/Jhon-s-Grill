import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestUpdateProduct, requestDeactivateProduct } from '@/app/lib/product/product'

export async function PATCH(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id, product_id: rawProductId } = await params
    const restaurantId = Number(id)
    const productId = Number(rawProductId)

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    if (!/^\d+$/.test(rawProductId) || !Number.isSafeInteger(productId) || productId < 1) {
        return Response.json({ detail: 'Producto inválido' }, { status: 422 })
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

    try {
        const { data, status } = await requestUpdateProduct(restaurantId, productId, body)
        return Response.json(data, { status })
    } catch {
        return Response.json({ detail: 'No se pudo actualizar el producto' }, { status: 502 })
    }
}

export async function DELETE(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id, product_id } = await params
    const restaurantId = Number(id)
    const productId = Number(product_id)

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    if (!/^\d+$/.test(product_id) || !Number.isSafeInteger(productId) || productId < 1) {
        return Response.json({ detail: 'Producto inválido' }, { status: 422 })
    }

    try {
        const { data, status } = await requestDeactivateProduct(restaurantId, productId)
        return Response.json(data, { status })
    } catch {
        return Response.json({ detail: 'No se pudo desactivar el producto' }, { status: 502 })
    }
}