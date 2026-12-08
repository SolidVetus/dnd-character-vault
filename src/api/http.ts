export const API_BASE_URL = 'http://127.0.0.1:3000/api'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function getUserFacingErrorMessage(status: number, serverMessage: string) {
  if (status === 413) return 'Файл превышает допустимый размер.'
  if (status >= 500) return 'На сервере произошла ошибка. Попробуйте позже.'

  const technicalMessage = /ошибка валидации|body\/|\bmust\b|failed to fetch/i.test(serverMessage)
  if (technicalMessage) return 'Проверьте введённые данные и попробуйте снова.'

  return serverMessage || 'Не удалось выполнить запрос. Попробуйте снова.'
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)

  if (
    options.body !== undefined &&
    options.body !== null &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        'Не удалось подключиться к серверу. Проверьте соединение и попробуйте снова.',
        0,
      )
    }
    throw error
  }

  if (!response.ok) {
    let serverMessage = ''

    try {
      const error = (await response.json()) as { message?: string }
      serverMessage = error.message || ''
    } catch {}

    throw new ApiError(getUserFacingErrorMessage(response.status, serverMessage), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
