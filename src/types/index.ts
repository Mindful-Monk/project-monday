// Types for the explore images functionality
export interface ImageData {
    _id: string;
    compressedUrl: string;
    url: string;
    videoTitle: string;
    createdAt: string;
    textOnThumbnail?: string;
    isTextOnThumbnail: string;
    includePerson: string;
    style: string;
    aspectRatio: string;
    customInstruction: string;
    modelVersion: string;
    author?: {
        name: string;
    };
    showInExplore: boolean;
    isPrivate: boolean;
    category: string[];
    pinnedOrder?: number;
    likeCount: number;
    isLikedByCurrentUser: boolean;
}

export interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

export interface ApiResponse {
    message: string;
    success: boolean;
    data: ImageData[];
    pagination: Pagination;
}

export const youtubeCategories = [
    'all',
    'gaming',
    'vlogs',
    'fitness',
    'education',
    'sports',
    'news & politics',
    'entertainment',
    'science',
    'tutorials',
    'business',
    'finance',
    'documentary',
];