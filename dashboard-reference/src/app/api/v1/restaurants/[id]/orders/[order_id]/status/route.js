import { validateOrigin } from '@/app/lib/auth/csrf'
import { requestUpdateOrderStatus } from '@/app/lib/orders/orders'

function isValidId(value) {
    const id = Number(value)
    return /^\d+$/.test(value) && Number.isSafeInteger(id) && id > 0
}

export async function PATCH(request, { params }) {
    if (!validateOrigin(request)) {
        return Response.json({ detail: 'Origen no permitido' }, { status: 403 })
    }

    const { id, order_id } = await params
    if (!isValidId(id) || !isValidId(order_id)) {
        return Response.json({ detail: 'Restaurante o pedido inválido' }, { status: 422 })
    }

    let body
    try {
        body = await request.json()
    } catch {
        return Response.json({ detail: 'JSON inválido' }, { status: 400 })
    }

    if (typeof body?.status !== 'string' || !body.status.trim()) {
        return Response.json({ detail: 'El estado es obligatorio' }, { status: 422 })
    }

    try {
        const result = await requestUpdateOrderStatus(id, order_id , body.status)
        return Response.json(result.data, { status: result.status })
    } catch {
        return Response.json({ detail: 'No se pudo actualizar el pedido' }, { status: 502 })
    }
}