const BACKEND_URL = process.env.NODE_ENV === 'development'
    ? 'http://localhost:5163'
    : '';

export const getMediaUrl = (path: string): string => {
    return `/media/file?filePath=${encodeURIComponent(path)}`;
};

export const mediaConfig = {
    backendUrl: BACKEND_URL,
    defaultImage: '/assets/default-image.jpg',
    defaultVideo: '/assets/default-video.mp4'
};