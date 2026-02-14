export interface UploadedImage {
  url: string;
  // public_id: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data?: UploadedImage[];
}
