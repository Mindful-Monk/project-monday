// Image validation utilities for thumbnail generation

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

export interface ImageValidationResult {
    isValid: boolean;
    error?: string;
}

export const validateImageFile = (file: File): ImageValidationResult => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return {
            isValid: false,
            error: 'Please upload only JPEG, PNG, or WebP images.'
        };
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return {
            isValid: false,
            error: 'Image size must be less than 10MB.'
        };
    }

    return { isValid: true };
};
