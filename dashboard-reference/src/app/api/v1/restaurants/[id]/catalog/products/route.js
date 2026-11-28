import { requestCatalogProducts } from '@/app/lib/product/product'

export async function GET(request, { params }) {
    const { id } = await params
    const restaurantId = Number(id)
    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page') ?? '1')
    const perPage = Number(searchParams.get('per_page') ?? '20')
    const search = searchParams.get('search')?.trim()
    const category = searchParams.get('category_id')
    const categoryId = category === null ? null : Number(category)

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
        return Response.json({ detail: 'Restaurante inválido' }, { status: 422 })
    }

    if (
        !Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(perPage) || perPage < 1 || perPage > 50
    ) {
        return Response.json({ detail: 'Paginación inválida' }, { status: 422 })
    }

    if (category !== null && (!/^\d+$/.test(category) || !Number.isSafeInteger(categoryId) || categoryId < 1)) {
        return Response.json({ detail: 'Categoría inválida' }, { status: 422 })
    }

    try {
        const result = await requestCatalogProducts(restaurantId, {
            page,
            perPage,
            search,
            categoryId,
            signal: request.signal,
        })

        return Response.json(result.data, {
            status: result.status,
            headers: { 'Cache-Control': 'private, no-store' },
        })
    } catch {
        if (request.signal.aborted) {
            return new Response(null, { status: 499 })
        }

        return Response.json({ detail: 'No se pudo cargar el catálogo' }, { status: 502 })
    }
}
