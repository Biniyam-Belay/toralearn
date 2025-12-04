export const getYoutubeId = (url: string): string | null => {
    if (!url) return null;
    const cleanUrl = url.trim();

    try {
        // Handle youtu.be explicitly
        if (cleanUrl.includes('youtu.be/')) {
            return cleanUrl.split('youtu.be/')[1].split(/[?#]/)[0];
        }

        // Handle youtube.com/watch?v=
        if (cleanUrl.includes('youtube.com/watch')) {
            const urlObj = new URL(cleanUrl);
            return urlObj.searchParams.get('v');
        }

        // Handle youtube.com/embed/
        if (cleanUrl.includes('youtube.com/embed/')) {
            return cleanUrl.split('embed/')[1].split(/[?#]/)[0];
        }

        // Handle youtube.com/v/
        if (cleanUrl.includes('youtube.com/v/')) {
            return cleanUrl.split('v/')[1].split(/[?#]/)[0];
        }

    } catch (e) {
        console.error("Error parsing YouTube URL:", e);
    }

    // Fallback to regex for other formats or if URL parsing fails
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = cleanUrl.match(regExp);
    return (match && match[2]) ? match[2] : null;
};
