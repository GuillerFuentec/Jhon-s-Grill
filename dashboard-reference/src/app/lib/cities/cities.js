import { cache } from "react"
import { getSession } from "@/app/lib/auth/session"
import { fetchCities, createCities, requestCityTaxUpdate, requestDeleteCity  } from "@/app/lib/cities/city_service"

export const listCities = cache(async () => {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    const result = await fetchCities(token)
    if (result.status === 401 || result.status === 403) {
        return result
    }
    if (!result.ok) throw new Error('No se pudo verificar la sesión')
    return result
})

async function mutateCity(request) {
    const token = await getSession()
    if (!token) {
        return {
            ok: false,
            status: 401,
            data: { detail: 'No autenticado' },
        }
    }
    const result = await request(token)
    if (result.status >= 500) throw new Error('FastAPI no pudo completar la operación de ciudad')
    return result
}

export const createCity = (body) => mutateCity((token) => createCities({ body, token }))

export const updateCityTax = (cityId, body) =>
    mutateCity((token) => requestCityTaxUpdate(cityId, { body, token }))

export const deleteCity = (cityId) => mutateCity((token) => requestDeleteCity(cityId, { token }))
