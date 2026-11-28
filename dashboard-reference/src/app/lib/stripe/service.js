import 'server-only'

import { getSession } from '@/app/lib/auth/session'
import { loadDashboard } from './dashboard.mjs'

export async function getStripeDashboard(user, period, restaurantId, cityId) {
  return loadDashboard({
    token: await getSession(),
    userRole: user.role,
    period,
    restaurantId,
    cityId,
    apiUrl: process.env.FASTAPI_URL,
    currency: process.env.DASHBOARD_CURRENCY || 'USD',
  })
}
