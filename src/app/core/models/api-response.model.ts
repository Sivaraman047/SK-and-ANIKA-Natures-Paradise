export interface ApiMeta { requestId: string; timestamp: string; }
export interface ApiResponse<T> { success: boolean; message: string; data: T; meta: ApiMeta; }
