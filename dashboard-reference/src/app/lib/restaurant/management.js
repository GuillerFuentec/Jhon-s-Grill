import 'server-only'

import { notFound } from 'next/navigation'
import { requireAdmin } from '@/app/lib/auth/user'
import { listCities } from '@/app/lib/cities/cities'
import { getAllRestaurants, getRestaurantById } from './restaurant'
import { restaurantRouteId } from './navigation'

export async function getRestaurantDirectory() {
    await requireAdmin()

    const [restaurants, cities] = await Promise.all([getAllRestaurants(), listCities()])
    return { restaurants, cities }
}

export async function getManagedRestaurant(restaurantId) {
    await requireAdmin()
    const id = restaurantRouteId(restaurantId)
    if (!id) notFound()

    const restaurants = await getAllRestaurants()
    if (!restaurants.ok) return restaurants

    const summary = restaurants.data.find((restaurant) => String(restaurant.id) === id)
    const cityId = restaurantRouteId(summary?.city_id)
    if (!cityId) notFound()

    const result = await getRestaurantById(cityId, id)
    if (result.status === 404) notFound()
    return result
}
