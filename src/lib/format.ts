const JAKARTA_TIME_ZONE = 'Asia/Jakarta'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: JAKARTA_TIME_ZONE,
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: JAKARTA_TIME_ZONE,
})

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const LOCAL_ISO_DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/
const dateInputFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: JAKARTA_TIME_ZONE })

function parseDate(value: string | null | undefined): Date | undefined {
  const text = value?.trim()
  if (!text) return undefined

  const datePart = text.slice(0, 10)
  if (ISO_DATE_PATTERN.test(datePart)) {
    const calendarDate = new Date(`${datePart}T00:00:00Z`)
    if (
      Number.isNaN(calendarDate.getTime()) ||
      calendarDate.toISOString().slice(0, 10) !== datePart
    ) {
      return undefined
    }
  }

  const dateWithTimezone = ISO_DATE_PATTERN.test(text)
    ? `${text}T00:00:00+07:00`
    : LOCAL_ISO_DATE_TIME_PATTERN.test(text)
      ? `${text.replace(' ', 'T')}+07:00`
      : text
  const parsedDate = new Date(dateWithTimezone)
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate
}

export function formatDate(value: string | null | undefined): string {
  const date = parseDate(value)
  return date ? dateFormatter.format(date) : '-'
}

export function formatDateTime(value: string | null | undefined): string {
  const dateTime = parseDate(value)
  return dateTime
    ? dateTimeFormatter.format(dateTime).replace(' pukul ', ', ').replace('.', ':')
    : '-'
}

export function todayJakarta(now = new Date()): string {
  return dateInputFormatter.format(now)
}
