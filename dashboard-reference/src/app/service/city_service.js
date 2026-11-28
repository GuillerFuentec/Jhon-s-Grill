
import { apiRequest } from "@/app/lib/api/client";

export const createCityService = {
    create: (data) =>
        apiRequest("/cities", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};

export const updateCityTaxService = {
    create: (city_id, data) =>
        apiRequest(`/cities/${city_id}`, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),
};

export const deleteCityService = {
    create: (city_id) =>
        apiRequest(`/cities/${city_id}`, {
            method: "DELETE",
        }),
};






