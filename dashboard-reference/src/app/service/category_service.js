import { apiRequest } from "@/app/lib/api/client";

export const createCategoryService = {
    create: (restaurant_id, data) =>
        apiRequest(`/restaurants/${restaurant_id}/categories`, {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

export const getCategoriesService = {
    create: (restaurant_id, signal) =>
        apiRequest(`/restaurants/${restaurant_id}/categories`, {
            method: "GET",
            signal,
        }),
};

export const deleteCategoryService = {
    remove: (restaurantId, categoryId) =>
        apiRequest(`/restaurants/${restaurantId}/categories/${categoryId}`, {
            method: 'DELETE',
        }),
};

export const updateCategoryService = {
    update: (restaurantId, categoryId, data) =>
        apiRequest(`/restaurants/${restaurantId}/categories/${categoryId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        }),
};

export const reorderCategoryService = {
    save: (restaurantId, categoryIds) =>
        apiRequest(`/restaurants/${restaurantId}/categories/order`, {
            method: 'PUT',
            body: JSON.stringify({ category_ids: categoryIds }),
        }),
};

export function categoryListOptions(restaurantId) {
    return {
        queryKey: ['categories', restaurantId],
        staleTime: 60_000,
        queryFn: async ({ signal }) => {
            const categories = await getCategoriesService.create(restaurantId, signal)
            return categories.toSorted(
                (left, right) => left.sort_order - right.sort_order || left.id - right.id
            )
        },
    }
}