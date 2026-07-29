export interface SuccessResponse<T> {
    success: true;
    data: T;
}

export interface ErrorResponse {
    success: false;
    error: string;
}

export interface AIResponse {
    status: "ready" | "generating" | "error";
    message: string;
}
