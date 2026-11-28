import { apiRequest } from "@/app/lib/api/client";

export function restaurantOrdersOptions(restaurantId, page = 1, perPage = 20) {
    const query = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    })

    return {
        queryKey: ['restaurant-orders', restaurantId, page, perPage],
        queryFn: ({ signal }) =>
            apiRequest(`/restaurants/${restaurantId}/orders?${query}`, { signal }),
    }
}

export function updateRestaurantOrderStatus(restaurantId, orderId, status) {
    return apiRequest(`/restaurants/${restaurantId}/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    })
}



