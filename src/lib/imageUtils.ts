/**
 * Convert an image URL to a base64 data URI.
 * Shared utility — used by EditTabContent, EnhanceTabContent, EditThumbnail, GeneratedImageDisplay.
 */
export async function imageUrlToBase64(imgUrl: string): Promise<string> {
    try {
        const response = await fetch(imgUrl);
        if (!response.ok) throw new Error(`Failed to fetch image: ${response.status}`);
        const blob = await response.blob();
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.error("Error converting image to base64:", error);
        return "";
    }
}
