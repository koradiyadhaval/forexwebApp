export interface SigninInterface {
  sessionId: string;
  requestId: string;
  userId: number;
  error?: string | string[];
  code?: number;
}
