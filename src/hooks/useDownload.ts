import { useCallback } from 'react';

export const useDownload = () => {
    const handleDownload = useCallback(async (url: string, fileName?: string) => {
        try {
            // Use the server-side download proxy to bypass CORS and force download
            const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(fileName || 'image')}`;
            const link = document.createElement('a');
            link.href = downloadUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download proxy failed, falling back to direct open:', error);
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }, []);

    return { handleDownload };
};
