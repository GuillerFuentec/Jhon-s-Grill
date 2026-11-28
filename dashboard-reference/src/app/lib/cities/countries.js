import 'server-only'
import isISO31661Alpha2 from 'validator/lib/isISO31661Alpha2.js'

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const names = new Intl.DisplayNames('en', { type: 'region' })

export const countries = Array.from(letters, (first) =>
    Array.from(letters, (second) => first + second)
).flat()
    .filter((code) => isISO31661Alpha2(code))
    .map((code) => ({ code, name: names.of(code) }))
    .sort((left, right) => left.name.localeCompare(right.name, 'en'))

const nameByCode = new Map(countries.map(({ code, name }) => [code, name]))

export function countryName(code) {
    return nameByCode.get(code)
}
