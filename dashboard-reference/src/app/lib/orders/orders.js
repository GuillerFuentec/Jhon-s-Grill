import { getSession } from "@/app/lib/auth/session"
import { getAllOrdersByRest, updateOrderStatus } from '@/app/lib/orders/orders_service'


export async function getAllOrdersByRestaurants(restaurant_id, { page, perPage } = {}) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }

    return getAllOrdersByRest(restaurant_id, { token, page, perPage })
}

export async function requestUpdateOrderStatus(restaurantId, orderId, status) {
    const token = await getSession()

    if (!token) {
        return { ok: false, status: 401, data: { detail: 'No autenticado' } }
    }

    return updateOrderStatus(restaurantId, orderId, { status, token })
}






