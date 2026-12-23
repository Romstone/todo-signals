import { HttpErrorResponse } from '@angular/common/http';

export function readApiErrors(error: HttpErrorResponse): string[] {
  if (error.status === 0) return ['Cannot reach the server. Please try again later.'];

  const body = parseBody(error.error);

  if (body?.errors && typeof body.errors === 'object') {
    const messages = Object.values(body.errors)
      .flat()
      .filter((message): message is string => typeof message === 'string');
    if (messages.length > 0) return messages;
  }

  if (typeof body?.title === 'string' && error.status < 500) return [body.title];

  return ['Something went wrong. Please try again.'];
}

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
