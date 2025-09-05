import type { TimeDuration } from '@servicenow/sdk/core'

function prefixZeroIfNeeded(n: number) {
    return n < 10 ? `0${n}` : `${n}`
}

export function formatDateToPlatformFormat(date: Date | undefined): string {
    if (date === undefined) {
        return '1970-01-01 00:00:00'
    }
    return `${date.getUTCFullYear()}-${prefixZeroIfNeeded(date.getUTCMonth() + 1)}-${prefixZeroIfNeeded(date.getUTCDate())} ${prefixZeroIfNeeded(date.getUTCHours())}:${prefixZeroIfNeeded(date.getUTCMinutes())}:${prefixZeroIfNeeded(date.getUTCSeconds())}`
}

export function parseGlideDuration(dateTimeStr: string | undefined): TimeDuration | undefined {
    if (!dateTimeStr) {
        return undefined
    }

    const components = parseDateTime(dateTimeStr)
    if (!components) {
        return undefined
    }

    // Create Date objects for both the input time and epoch
    const inputDate = new Date(
        components.year,
        components.month - 1,
        components.day,
        components.hours,
        components.minutes,
        components.seconds
    )
    const epochDate = new Date(1970, 0, 1, 0, 0, 0)

    let diffMs = inputDate.getTime() - epochDate.getTime()

    const duration: TimeDuration = {}

    // Calculate days
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    if (days > 0) {
        duration.days = days
        diffMs -= days * 1000 * 60 * 60 * 24
    }

    // Calculate hours
    const hours = Math.floor(diffMs / (1000 * 60 * 60))
    if (hours > 0) {
        duration.hours = hours
        diffMs -= hours * 1000 * 60 * 60
    }

    // Calculate minutes
    const minutes = Math.floor(diffMs / (1000 * 60))
    if (minutes > 0) {
        duration.minutes = minutes
        diffMs -= minutes * 1000 * 60
    }

    // Calculate seconds
    const seconds = Math.floor(diffMs / 1000)
    if (seconds > 0) {
        duration.seconds = seconds
    }

    return duration
}

export function parseDateTime(dateTimeStr: string | undefined) {
    if (!dateTimeStr) {
        return undefined
    }
    const regex = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/
    const match = dateTimeStr.match(regex)

    if (match) {
        const [, year, month, day, hours, minutes, seconds] = match

        return {
            year: Number(year),
            month: Number(month),
            day: Number(day),
            hours: Number(hours),
            minutes: Number(minutes),
            seconds: Number(seconds),
        }
    }
    return undefined
}

export function durationFieldToXML(duration: TimeDuration): Date {
    const durationInMs = toMilliseconds(
        duration['days'] !== undefined ? duration['days'] : 0,
        duration['hours'] !== undefined ? duration['hours'] : 0,
        duration['minutes'] !== undefined ? duration['minutes'] : 0,
        duration['seconds'] !== undefined ? duration['seconds'] : 0
    )
    return new Date(durationInMs)
}

function toMilliseconds(days: number, hours: number, minutes: number, seconds: number): number {
    const msInDay = 24 * 60 * 60 * 1000
    const msInHour = 60 * 60 * 1000
    const msInMinute = 60 * 1000
    const msInSecond = 1000

    return days * msInDay + hours * msInHour + minutes * msInMinute + seconds * msInSecond
}
