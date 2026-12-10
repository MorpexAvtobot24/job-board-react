const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://remotive.com/api'

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    throw new HttpError(`Помилка запиту: ${response.status} ${response.statusText}`, response.status)
  }

  return response.json() as Promise<T>
}
