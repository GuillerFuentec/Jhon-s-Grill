import Menu from '@/img/add_menu_item/menu.svg'
import Restaurant from '@/img/add_menu_item/restaurant.svg'
import Orders from '@/img/add_menu_item/ordenes.svg'
import Billing from '@/img/add_menu_item/billing.svg'

export const RESTAURANT_ACTIONS = {
    menu: 'manage-menu',
    profile: 'info-section',
    orders: 'manage-orders',
    billing: 'billing',
    delete: 'delete-this-restaurant',
}

const sections = [
    {
        action: RESTAURANT_ACTIONS.menu,
        name: 'Menu',
        image: Menu,
        description: 'Gestiona la información del menú que se muestra en',
    },
    {
        action: RESTAURANT_ACTIONS.profile,
        name: 'Restaurant profile',
        image: Restaurant,
        description: 'Gestiona la información del restaurante que se muestra en',
    },
    {
        action: RESTAURANT_ACTIONS.orders,
        name: 'Orders',
        image: Orders,
        description: 'Gestiona las órdenes de',
    },
    {
        action: RESTAURANT_ACTIONS.billing,
        name: 'Billing',
        image: Billing,
        description: 'Gestiona los pagos de',
    },
]

export function restaurantRouteId(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return null

    const id = String(value)
    return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) ? id : null
}

export function restaurantAction(value) {
    return Object.values(RESTAURANT_ACTIONS).includes(value) ? value : RESTAURANT_ACTIONS.menu
}

export function restaurantNavigationContext({ from, city_id } = {}) {
    return { fromCity: from === 'city', cityFilter: restaurantRouteId(city_id) }
}

function withQuery(path, query) {
    const search = query.toString()
    return search ? `${path}?${search}` : path
}

export function restaurantListHref(cityFilter) {
    const query = new URLSearchParams()
    const cityId = restaurantRouteId(cityFilter)
    if (cityId) query.set('city_id', cityId)
    return withQuery('/restaurant', query)
}

export function restaurantHref(restaurantId, { action, fromCity, cityFilter, page } = {}) {
    const query = new URLSearchParams()
    if (action) query.set('action', restaurantAction(action))
    if (fromCity) query.set('from', 'city')
    if (cityFilter) query.set('city_id', cityFilter)

    const path = `/restaurant/${encodeURIComponent(restaurantId)}`
    return withQuery(page ? `${path}/${page}` : path, query)
}

export function restaurantCreateHref({ fromCity, cityFilter } = {}) {
    const query = new URLSearchParams()
    if (fromCity) query.set('from', 'city')
    if (cityFilter) query.set('city_id', cityFilter)
    return withQuery('/restaurant/create', query)
}

export function restaurantBackLink(cityId, { fromCity, cityFilter }) {
    return fromCity && cityId
        ? { href: `/cities/${cityId}`, label: 'Volver a la ciudad' }
        : { href: restaurantListHref(cityFilter), label: 'Volver a restaurantes' }
}

export function restaurantSections(restaurantId, action, context) {
    return sections.map((section) => ({
        ...section,
        href: restaurantHref(restaurantId, { ...context, action: section.action }),
        current: action === section.action,
    }))
}
