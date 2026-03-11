export interface ClientResponse<T> {
  isSuccess: boolean;
  statusCode: number;
  message?: string | object;
  data?: T | null;
}
