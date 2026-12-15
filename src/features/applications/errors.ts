import { MockApiError } from '../../api/mockApi';

export function getApiErrorMessage(cause: unknown, fallback: string): string {
  return cause instanceof MockApiError ? cause.message : fallback;
}
