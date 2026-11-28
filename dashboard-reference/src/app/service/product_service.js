import { apiRequest } from "@/app/lib/api/client";

export const createProductService = {
    create: (restaurant_id, body) =>
        apiRequest(`/restaurants/${restaurant_id}/products`, {
            method: "POST",
            body: body instanceof FormData ? body : JSON.stringify(body),
        }),
};

export function catalogProductsKey(restaurantId) {
    return ['catalog-products', restaurantId]
}

export function catalogProductsOptions(
    restaurantId,
    page = 1,
    perPage = 20,
    { search = '', categoryId = null } = {},
) {
    const term = search.trim()
    const query = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    })

    if (term) {
        query.set('search', term)
    }
    if (categoryId !== null) {
        query.set('category_id', String(categoryId))
    }

    return {
        queryKey: [...catalogProductsKey(restaurantId), page, perPage, term, categoryId],
        staleTime: 60_000,
        // Keep the pending read across observer remounts.
        queryFn: () =>
            apiRequest(`/restaurants/${restaurantId}/catalog/products?${query}`, {
                method: 'GET',
            }),
    }
}

export const updateProductService = {
    update: (restaurantId, productId, data) =>
        apiRequest(`/restaurants/${restaurantId}/products/${productId}`, {
            method: 'PATCH',
            body: data instanceof FormData ? data : JSON.stringify(data),
        }),
}

export const deactivateProductService = {
    deactivate: (restaurantId, productId) =>
        apiRequest(`/restaurants/${restaurantId}/products/${productId}`, {
            method: 'DELETE',
        }),
}

export const deleteProductService = {
    remove: (restaurantId, productId) =>
        apiRequest(`/restaurants/${restaurantId}/products/${productId}/delete`, {
            method: 'DELETE',
        }),
}
