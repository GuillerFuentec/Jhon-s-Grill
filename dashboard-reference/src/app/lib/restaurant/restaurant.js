import { getSession } from "@/app/lib/auth/session"
import {
    createRestaurants,
    updateRestaurantStatus as updateRestaurant,
    deleteRestaurant as deleteRest,
    deleteMultipleRestaurant as deleteMultipleRest,
    getAllRestaurants as getAllRest,
    getRestaurantByIdRequest
} from "@/app/lib/restaurant/restaurant_service"

// *****************************POST***********************************************************
export async function createRestaurant(city_id, body) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    return createRestaurants(city_id, { body, token })
}
// *****************************Update***********************************************************
export async function updateRestaurantStatus(city_id, restaurant_id, body) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    return updateRestaurant(city_id, restaurant_id, { body, token })
}

// *****************************GET BY ID***********************************************************

export async function getRestaurantById(city_id, restaurant_id) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    return getRestaurantByIdRequest(city_id, restaurant_id, { token })
}

// *****************************Delete***********************************************************

export async function deleteRestaurant(city_id, restaurant_id) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    return deleteRest(city_id, restaurant_id, { token })
}

// *****************************Delete Multiple********************************

export async function deleteMultipleRestaurant(city_id, body) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return deleteMultipleRest(city_id, { body, token })
}

// *****************************GET RESTAURANTS********************************

export async function getAllRestaurants() {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return getAllRest(token)
}