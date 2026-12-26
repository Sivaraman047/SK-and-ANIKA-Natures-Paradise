export interface ApiMeta {
  requestId: string;
  timestamp: string;
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta: ApiMeta;
}

export interface ApiError {
  success: false;
  message: string;
  errorCode: string;
  errors?: Array<{ field?: string; message: string }>;
  meta: ApiMeta;
}
