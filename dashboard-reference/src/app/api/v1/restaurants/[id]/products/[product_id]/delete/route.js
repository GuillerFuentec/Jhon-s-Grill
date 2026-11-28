import { validateOrigin } from "@/app/lib/auth/csrf";
import { requestDeleteProduct } from "@/app/lib/product/product";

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
        const { data, status } = await requestDeleteProduct(restaurantId, productId)
        if (status === 204) return new Response(null, { status: 204 })

        return Response.json(data, { status })
    } catch {
        return Response.json({ detail: 'No se pudo eliminar el producto' }, { status: 502 })
    }
}