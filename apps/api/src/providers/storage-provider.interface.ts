export type MediaAssetKind = 'image' | 'video' | 'panorama_360' | 'glb_3d' | 'usdz_3d';

export interface PresignedUploadRequest {
  objectKey: string;
  contentType: string;
  maxBytes: number;
  assetKind: MediaAssetKind;
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  publicCdnUrl: string;
  expiresInSeconds: number;
}

export interface IObjectStorageProvider {
  readonly providerName: 'r2' | 's3' | 'none';
  createPresignedUpload(input: PresignedUploadRequest): Promise<PresignedUploadResponse>;
  getPublicUrl(objectKey: string): string;
}
