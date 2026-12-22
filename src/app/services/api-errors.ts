import { HttpErrorResponse } from '@angular/common/http';

/**
 * Turns a failed HTTP response into messages to show the user.
 *
 * Understands ASP.NET Core's error bodies:
 * - validation errors: { "errors": { "Password": ["...", "..."], "Email": ["..."] } }
 * - other problems:    { "title": "Wrong email or password.", "status": 401 }
 */
export function readApiErrors(error: HttpErrorResponse): string[] {
  if (error.status === 0) return ['Cannot reach the server. Please try again later.'];

  const body = parseBody(error.error);

  if (body?.errors && typeof body.errors === 'object') {
    const messages = Object.values(body.errors)
      .flat()
      .filter((message): message is string => typeof message === 'string');
    if (messages.length > 0) return messages;
  }

  // Server errors (5xx) have generic titles like "Internal Server Error", which don't help the user.
  if (typeof body?.title === 'string' && error.status < 500) return [body.title];

  return ['Something went wrong. Please try again.'];
}

/** Requests made with responseType 'text' get the error body as a string, so parse it here. */
function parseBody(body: unknown): { errors?: unknown; title?: unknown } | null {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return typeof body === 'object' ? (body as { errors?: unknown; title?: unknown }) : null;
}
