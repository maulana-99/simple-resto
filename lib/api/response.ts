export class APIError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string,
  ) {
    super(message)
  }
}

export function apiResponse<T>(data: T, statusCode = 200) {
  return new Response(JSON.stringify({ success: true, data }), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function apiError(error: Error | APIError, statusCode?: number) {
  if (error instanceof APIError) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        code: error.code,
      }),
      {
        status: error.statusCode,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }

  const status = statusCode || 500
  const message = error.message || 'Internal Server Error'

  return new Response(
    JSON.stringify({ success: false, error: message }),
    {
      status,
      headers: { 'Content-Type': 'application/json' },
    },
  )
}

export function validateRequired(data: Record<string, any>, fields: string[]) {
  for (const field of fields) {
    if (!data[field]) {
      throw new APIError(`${field} is required`, 400, 'VALIDATION_ERROR')
    }
  }
}

export function validateNumeric(value: any, fieldName: string): number {
  const num = Number(value)
  if (isNaN(num) || num < 0) {
    throw new APIError(`${fieldName} must be a valid positive number`, 400, 'VALIDATION_ERROR')
  }
  return num
}
