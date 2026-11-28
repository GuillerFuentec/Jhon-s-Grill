
import { apiRequest } from "@/app/lib/api/client";

export const createRestaurantsService = {
    create: (city_id, data) =>
        apiRequest(`/cities/${city_id}/restaurants`, {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

export const updateRestaurantStatusService = {
    create: (city_id, restaurant_id, data) =>
        apiRequest(`/cities/${city_id}/restaurants/${restaurant_id}/status`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
};

export const deleteRestaurantService = {
    create: (city_id, restaurant_id) =>
        apiRequest(`/cities/${city_id}/restaurants/${restaurant_id}`, {
            method: "DELETE",
        }),
};

export const deleteMultipleRestaurantService = {
    create: (city_id, data) =>
        apiRequest(`/cities/${city_id}/restaurants/`, {
            method: "DELETE",
            body: JSON.stringify(data),
        }),
};

export const getAllRestaurantService = {
    create: () =>
        apiRequest(`/cities/restaurants`, {
            method: "GET",
        }),
};

export const getRestaurantByIdService = {
    create: (city_id, restaurant_id) =>
        apiRequest(`/cities/${city_id}/restaurants/${restaurant_id}`, {
            method: "GET",
        }),
};
