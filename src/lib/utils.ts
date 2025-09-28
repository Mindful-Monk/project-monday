import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utility functions for the explore images feature

export const formatTimestamp = (timestamp: string): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
  });
};

export const downloadFile = async (url: string, filename: string): Promise<void> => {
  try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
      console.error('Download failed:', error);
      throw error;
  }
};

export const capitalizeFirstLetter = (string: string): string => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const generateImageFilename = (videoTitle: string, suffix: string = 'neamx'): string => {
  return `${videoTitle}-${suffix}.png`;
};

// API related utilities
export const buildApiUrl = (endpoint: string, params: Record<string, string | number> = {}): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const url = new URL(`${baseUrl}${endpoint}`);
  
  Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value.toString());
  });
  
  return url.toString();
};
