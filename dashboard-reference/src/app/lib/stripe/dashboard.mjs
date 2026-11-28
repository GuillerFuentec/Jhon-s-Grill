import { z } from 'zod'

export const PERIODS = [
  { value: 'last_week', label: 'Last week', days: 7 },
  { value: 'last_two', label: 'Last two weeks', days: 14 },
  { value: 'last_month', label: 'Last month', days: 30 },
  { value: 'last_quarter', label: 'Last quarter', days: 90 },
]

export function normalizePeriod(value) {
  return PERIODS.some((period) => period.value === value) ? value : 'last_week'
}

const integer = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER)
const totals = z.object({ revenue_minor: integer, payment_count: integer, customer_count: integer })
const overview = z.object({
  period: z.enum(PERIODS.map((entry) => entry.value)),
  currency: z.string().regex(/^[A-Z]{3}$/),
  is_admin: z.boolean(),
  selected_restaurant_id: integer.positive().nullish(),
  selected_city_id: integer.positive().nullish(),
  cities: z
    .array(z.object({ id: integer.positive(), name: z.string(), state: z.string(), country: z.string() }))
    .optional(),
  restaurants: z.array(
    z.object({
      id: integer.positive(),
      name: z.string(),
      role: z.enum(['admin', 'owner', 'manager']),
      can_manage_stripe: z.boolean(),
      connected: z.boolean(),
      charges_enabled: z.boolean(),
      payouts_enabled: z.boolean(),
    })
  ),
  current: totals,
  previous: totals,
  platform_fees: z.object({ current: integer, previous: integer }).nullish(),
  recent_orders: z
    .array(
      z.object({
        id: integer.positive(),
        payment_id: integer.positive(),
        order_number: integer.positive(),
        restaurant_id: integer.positive(),
        restaurant_name: z.string(),
        customer_name: z.string(),
        date: z.string().refine((value) => Number.isFinite(Date.parse(value))),
        amount_minor: integer,
      })
    )
    .max(10),
})

const ZERO_DECIMAL_CURRENCIES = new Set([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'JPY',
  'KMF',
  'KRW',
  'MGA',
  'PYG',
  'RWF',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
])
const THREE_DECIMAL_CURRENCIES = new Set(['BHD', 'JOD', 'KWD', 'OMR', 'TND'])

export function formatMoney(amount, currency) {
  currency = currency.toUpperCase()
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : THREE_DECIMAL_CURRENCIES.has(currency) ? 3 : 2
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount / 10 ** decimals)
}

function percentageChange(current, previous) {
  if (previous === 0) return current === 0 ? '0.0%' : null
  const change = ((current - previous) / previous) * 100
  return `${change > 0 ? '+' : ''}${change.toFixed(1)}%`
}

export function validRestaurantId(value) {
  return typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
}

export async function loadDashboard({
  token,
  userRole,
  period,
  restaurantId,
  cityId,
  apiUrl,
  currency = 'USD',
  fetcher = fetch,
}) {
  if (!token) return { status: 'unauthorized', message: 'Sign in to view your dashboard.' }
  if (restaurantId != null && restaurantId !== '' && !validRestaurantId(restaurantId)) {
    return { status: 'invalid', message: 'Select a valid business.' }
  }
  if (cityId != null && cityId !== '' && !validRestaurantId(cityId)) {
    return { status: 'invalid', message: 'Select a valid city.' }
  }
  const selectedCityId = cityId ? Number(cityId) : null
  if (selectedCityId != null && userRole !== 'admin') {
    return { status: 'forbidden', message: 'Only the global administrator can filter by city.' }
  }
  if (!apiUrl) return { status: 'unavailable', message: 'Dashboard data is currently unavailable.' }
  period = normalizePeriod(period)
  currency = currency.trim().toUpperCase()
  if (!/^[A-Z]{3}$/.test(currency)) return { status: 'unavailable', message: 'Dashboard currency is not configured.' }
  const selectedId = restaurantId ? Number(restaurantId) : null
  try {
    const params = new URLSearchParams({ period, currency })
    if (selectedId != null) params.set('restaurant_id', String(selectedId))
    if (selectedCityId != null) params.set('city_id', String(selectedCityId))
    const response = await fetcher(`${apiUrl.replace(/\/$/, '')}/dashboard/overview?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    if (response.status === 403) return { status: 'forbidden', message: 'You do not have access to this business.' }
    if (response.status === 404 && selectedCityId != null)
      return { status: 'invalid', message: 'The selected city was not found.' }
    if (!response.ok) throw new Error('Dashboard API unavailable')
    const data = overview.parse(await response.json())
    if (
      data.period !== period ||
      data.currency !== currency ||
      data.is_admin !== (userRole === 'admin') ||
      (data.selected_restaurant_id ?? null) !== selectedId ||
      (data.selected_city_id ?? null) !== selectedCityId ||
      (data.is_admin && !data.cities) ||
      (selectedCityId != null && !data.cities?.some((city) => city.id === selectedCityId))
    )
      throw new Error('Unexpected dashboard scope')
    const allowed = new Set(data.restaurants.map((entry) => entry.id))
    if (
      (selectedId != null && !allowed.has(selectedId)) ||
      data.recent_orders.some(
        (order) => !allowed.has(order.restaurant_id) || (selectedId != null && order.restaurant_id !== selectedId)
      )
    ) {
      throw new Error('Unexpected business data')
    }
    const metric = (current, previous, money = false) => ({
      value: money ? formatMoney(current, currency) : current.toLocaleString('en-US'),
      change: percentageChange(current, previous),
    })
    return {
      status: 'ready',
      currency,
      isAdmin: data.is_admin,
      restaurants: data.restaurants,
      restaurantId: selectedId,
      ...(data.is_admin ? { cities: data.cities, cityId: selectedCityId } : {}),
      revenue: metric(data.current.revenue_minor, data.previous.revenue_minor, true),
      average: metric(
        data.current.payment_count ? data.current.revenue_minor / data.current.payment_count : 0,
        data.previous.payment_count ? data.previous.revenue_minor / data.previous.payment_count : 0,
        true
      ),
      payments: metric(data.current.payment_count, data.previous.payment_count),
      customers: metric(data.current.customer_count, data.previous.customer_count),
      platformFees: data.is_admin && data.platform_fees ? formatMoney(data.platform_fees.current, currency) : null,
      orders: data.recent_orders.map((order) => ({
        id: order.id,
        paymentId: order.payment_id,
        number: order.order_number,
        date: new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(order.date)),
        customer: order.customer_name,
        event: order.restaurant_name,
        amount: formatMoney(order.amount_minor, currency),
      })),
    }
  } catch {
    return { status: 'unavailable', message: 'Dashboard data could not be loaded. Please try again.' }
  }
}
