export function paginateMbg4Fixture(data: unknown, query: URLSearchParams) {
  const requested = query.get('page')
  if (requested === null || !Array.isArray(data)) return data
  const page = Number(requested)
  const pageSize = 10
  const start = (page - 1) * pageSize
  return {
    items: data.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems: data.length,
    totalPages: Math.ceil(data.length / pageSize),
  }
}
