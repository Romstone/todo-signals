import { HttpErrorResponse } from '@angular/common/http';
import { readApiErrors } from './api-errors';

const response = (status: number, error: unknown) => new HttpErrorResponse({ status, error });

describe('readApiErrors', () => {
  it('explains when the server cannot be reached', () => {
    expect(readApiErrors(response(0, null))).toEqual(['Cannot reach the server. Please try again later.']);
  });

  it('lists every validation message', () => {
    const body = { errors: { Password: ['Too short.', 'Needs a lowercase letter.'], Email: ['Already exists.'] } };
    expect(readApiErrors(response(400, body))).toEqual(['Too short.', 'Needs a lowercase letter.', 'Already exists.']);
  });

  it('reads a JSON body that arrived as text', () => {
    const body = JSON.stringify({ title: 'Wrong email or password.', status: 401 });
    expect(readApiErrors(response(401, body))).toEqual(['Wrong email or password.']);
  });

  it('does not show generic server error titles', () => {
    expect(readApiErrors(response(500, { title: 'Internal Server Error' }))).toEqual(['Something went wrong. Please try again.']);
  });
});
