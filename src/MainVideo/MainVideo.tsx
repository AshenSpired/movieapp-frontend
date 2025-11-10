import {FaBookmark, FaVolumeMute, FaVolumeUp} from "react-icons/fa";
import styles from "./MainVideo.module.scss";
import {useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import { getMediaUrl } from "../utils/mediaUtils";

interface MainVideoProps {
    videoId?: number;
    mainBlockRef: React.RefObject<HTMLDivElement>;
}

interface ButtonTextMap {
    [key: string]: string;
}

const MainVideo = ({ videoId = 1, mainBlockRef }: MainVideoProps) => {
    useEffect(() => {
        getMovie(videoId)
    }, [videoId]);
    const [muted, setMuted] = useState(true);
    const [video, setVideo] = useState<any>(null);
    const [isVideoLoading, setIsVideoLoading] = useState(false);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [iconAnimation, setIconAnimation] = useState(false);

    const getButtonText = (mediaType: string): string => {
        console.log(mediaType)
        const buttonTextMap: ButtonTextMap = {
            'Фильмы' : 'О фильме',
            'Сериалы' : 'О сериале',
            'Спорт' : 'Смотреть'
        }

        return buttonTextMap[mediaType] || '...';
    }

    const toggleMute = () => {
        setMuted(!muted);
        setIconAnimation(true);
        setTimeout(() => setIconAnimation(false), 1000)
    };
    
    const handleVideoLoadStart = () => {
        setIsVideoLoading(true);
        setIsVideoReady(false);
    }
    
    const handleVideoCanPlay = () => {
        setIsVideoReady(true);
    }
    
    const handleVideoLoadedData = () => {
        setIsVideoLoading(true);
    }
    
    const handleVideoError = () => {
        setIsVideoLoading(false);
        console.error('Ошибка загрузки видео');
    }

    const getMovie = (videoId: number) => {
        console.log(videoId)
        fetch(`/Movie/GetMovie?id=${videoId}`, {
            method: 'POST'
        })
            .then(async res => {
                debugger;
                if (!res.ok) {
                    throw new Error('Произошла ошибка');
                }
                const data = await res.json();
                if (!data) {
                    throw new Error('Пустой ответ');
                }
                console.log(data)
                setVideo(data);
                
                setIsVideoLoading(true);
                setIsVideoReady(false);
            })
            .catch(error => {
                console.error('Ошибка при получении основных категорий:', error);
            });
    }

    return (
        <div ref={mainBlockRef} className={styles.main_video__block} onClick={toggleMute}>
            {video && (
                <div className={styles.video}>
                    <video
                        id="main-video"
                        src={getMediaUrl(video.media.previewURL)}
                        className={styles.main_video__video}
                        muted={muted}
                        autoPlay
                        loop
                        playsInline
                        onLoadStart={handleVideoLoadStart}
                        onLoadedData={handleVideoLoadedData}
                        onCanPlay={handleVideoCanPlay}
                        onError={handleVideoError}
                        style={{ width: '100%', height: '100%', objectFit: 'cover'}}
                    />
                    <div
                        className={`${styles.volume_icon} ${iconAnimation ? 'fadeInOut' : ''}`}
                        style={{ position: 'absolute', bottom: '10px', right: '10px', color: 'white', fontSize: '30px', cursor: "pointer" }}
                        onClick={toggleMute}
                    >
                        {muted ? <FaVolumeMute /> : <FaVolumeUp />}
                    </div>
                        <div className={`${styles.video_info} ${styles.fadeInOut}`}>
                            <div className={styles.preview_image}>
                                <div className={styles.preview_image__image_container}><img src={getMediaUrl(video.media.previewImageURL)}/></div>
                                <div className={styles.preview_image__name}>{video.name}</div>
                                <div className={styles.preview_image__description}>{video.media.description}</div>
                                <br/>
                                <div className={styles.button_container}>
                                    <Link to={`/movie/${video.id}`} style={{ textDecoration: 'none', color: 'inherit',transition: 'opacity 0.3s' }}>
                                        <button className={styles.info_button}>
                                            {getButtonText(video.media.category.name)}
                                        </button>
                                    </Link>
                                    <button className={styles.bookmark_button}><FaBookmark/></button>
                                </div>
                            </div>
                        </div>
                </div>
            )}
        </div>
    );

};
export default MainVideo;
