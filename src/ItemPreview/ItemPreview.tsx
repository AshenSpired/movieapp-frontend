import styles from './ItemPreview.module.scss'
import {useEffect, useState} from "react";
import {FaBookmark, FaPlay, FaRegBookmark, FaVolumeMute, FaVolumeUp} from "react-icons/fa";
import {CiBookmarkPlus} from "react-icons/ci";
import {BsBookmarkPlusFill, BsThreeDots} from "react-icons/bs";
import SeriesSelect from "../SeriesSelect/SeriesSelect";
import {getMediaUrl} from "../utils/mediaUtils";

interface Category {
    id: number,
    name: string
}

interface Movie {
    id: number,
    name: string,
    category: Category
    media: Media
}

interface Media {
    description: string,
    previewImageURL: string,
    previewURL: string,
}


interface ButtonTextMap {
    [key: number]: string;
}

interface ItemPreviewProps {
    videoId: number | null;
    categoryId: number | null
}

const ItemPreview: React.FC<ItemPreviewProps> = ({ videoId, categoryId }) => {
    const [video, setVideo] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false)
    const [mute, setMute] = useState(true)
    const [addBookmark, setAddBookmark] = useState(false);
    const [infoMode, setInfoMode] = useState(1)


    const getMediaType = (mediaType: number): string => {
        const buttonTextMap: ButtonTextMap = {
            3 : 'О фильме',
            4 : 'О сериале',
            5 : 'Смотреть'
        }

        return buttonTextMap[mediaType] || '...';
    }

    const getMovie = async (videoId: number | null) => {
        await fetch(`/Movie/GetMovie?id=${videoId}`, {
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
            })
            .catch(error => {
                console.error('Ошибка при получении основных категорий:', error);
            });
    }

    const toggleAddBookmark = () => {
        setAddBookmark(!addBookmark)
    }

    useEffect(() => {
        setIsVisible(false)
        setInfoMode(1)
        const fetchData = async () => {

            await getMovie(videoId)

            setIsVisible(video !== undefined)
        }
        fetchData()
    }, [videoId, categoryId])

    const setInformationMode = (id: number) => {
        if (id !== 1) {
            setMute(true)
        }

        setInfoMode(id)
    }
    const toggleMute = () => {
      setMute(!mute)
    };
    return (
        <>
            { isVisible && (
                <div className={`${styles.main_block} ${isVisible ? styles.visible : ''}`}>
                    <div className={styles.toggleInfoMode}>
                        <button
                                className={`${styles.toggle_info_button} ${infoMode === 1 ? styles.active_info_button : ''}`}
                                onClick={() => setInformationMode(1)}
                                key={1}>{getMediaType(categoryId!)}</button>
                        { categoryId===4 && (
                            <button
                                className={`${styles.toggle_info_button} ${infoMode === 2 ? styles.active_info_button : ''}`}
                                onClick={() => setInformationMode(2)}
                                key={2}>Серии
                            </button>
                        )}
                        <button
                            className={`${styles.toggle_info_button} ${infoMode === 3 ? styles.active_info_button : ''}`}
                            onClick={() => setInformationMode(3)}
                            key={3}>Детали
                        </button>
                    </div>
                    <div className={`${styles.info_wrapper}`}>
                        <div className={`${styles.image_and_name} ${infoMode !== 1 ? styles.expandedInfoImage : styles.shrinkedInfoImage}`}>
                            <div className={`${styles.preview_image}`}>
                                <img src={getMediaUrl(video?.media.previewImageURL)} alt={''} className={styles.preview_image}/>
                            </div>
                            <div className={`${styles.name}`}>
                                {video?.name}
                            </div>
                        </div>
                        {infoMode === 1 && (
                            <>
                                <div className={`${styles.description} ${infoMode !== 1 ? styles.disappear : styles.appear}`}>{video?.media.description}</div>
                                <div className={`${styles.button_wrapper} ${infoMode !== 1 ? styles.disappear : styles.appear}`}>
                                    <button className={styles.info_button}> <FaPlay/> Смотреть</button>
                                    <button onMouseEnter={toggleAddBookmark} onMouseLeave={toggleAddBookmark} className={styles.info_button_misc}> {addBookmark ? <BsBookmarkPlusFill /> : <FaBookmark/>}</button>
                                    <button className={styles.info_button_misc}><BsThreeDots /></button>
                                </div>
                            </>
                        )}



                        {infoMode === 3 && (
                            <>
                                <div className={`${styles.description} ${infoMode !== 3 ? styles.disappear : styles.appear}`}>{video?.media.description}</div>

                            </>
                        )}
                        {infoMode === 2 && (
                            <SeriesSelect seriesId={video!.id}></SeriesSelect>
                        )}


                    </div>
                    <div className={`${styles.image_wrapper} ${infoMode !== 1 ? styles.blurred_video : styles.unblurred_video}`}>
                        <video
                            id="main-video"
                            src={getMediaUrl(video?.media.previewURL)}
                            className={styles.fullSizeImage}
                            muted={mute}
                            autoPlay
                            loop
                            onClick={() => infoMode === 1 ? toggleMute: setMute(true)}
                        />
                        <div
                            className={`${styles.volume_icon}`}
                            style={{ position: 'absolute', bottom: '10px', right: '80px', color: 'white', fontSize: '30px', cursor: "pointer", zIndex: '1000' }}
                            onClick={toggleMute}
                        >
                            {mute ? <FaVolumeMute /> : <FaVolumeUp />}
                        </div>
                    </div>

                </div>
            )}
        </>
    )
}

export default ItemPreview;
