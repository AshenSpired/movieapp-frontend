import React, {useEffect, useRef, useState} from "react";
import styles from './SeriesSelect.module.scss'
import {FaDotCircle, FaPlayCircle} from "react-icons/fa";
import {IoIosArrowBack, IoIosArrowForward} from "react-icons/io";

interface SeriesSelectProps {
    seriesId: number | undefined;
}

interface Media {
    description: string,
    previewImageURL: string,
    previewURL: string,
    name: string
}

interface Episode {
    id: number,
    name: string,
    media: Media
}

interface Season {
    id: number,
    name: string,
    episodes: Episode[];
}

interface Series {
    id: number,
    name: string,
    media: Media,
    seasonCount: number,
    seasons: Season[]
}

const SeriesSelect: React.FC<SeriesSelectProps> = ({ seriesId }) => {
    const [seasonId, setSeasonId] = useState(1);
    const [series, setSeries] = useState<Series | null>(null);
    const [seasons, setSeasons] = useState<Season[]>([]);
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [selectedSeason, setSelectedSeason] = useState<Season | null>(null)
    const [isAppearing, setIsAppearing] = useState(true)
    const [scrollVisibility, setScrollVisibility] = useState<{left: boolean, right: boolean}>({left: false, right: false});
    const episodesContainerRef = useRef<HTMLDivElement | null>(null);
    const containerWidth: number = 1800;

    const getSeries = async (seriesId: number | undefined) => {
        await fetch(`/Movie/GetSeries?id=${seriesId}`, {
            method: 'POST'
        }).then(async res => {
            const data = await res.json();
            setSeries(data)
        });
    };

    useEffect(() => {
        getSeries(seriesId)

    }, [seriesId])

    useEffect(() => {
        if (series != null) {
            console.log(series)
            setSeasons(series.seasons)
            setSeasonId(1)
            getEpisodes(seasons[0]?.id)
        }
    }, [series])



    useEffect(() => {
        const season = series?.seasons.find(s => s.id === seasonId)
        console.log(seasonId)
        if (season != null) {
            setSelectedSeason(season)
            setEpisodes(season.episodes)
        }
    }, [seasonId, seasons])

    useEffect(() => {
        let totalWidth = 0;
        if (episodesContainerRef != null) {
            console.log(episodesContainerRef)
            const episodes = episodesContainerRef
                .current?.querySelectorAll('[class^="SeriesSelect_episode_item"]');
            if (episodes) {
                console.log(episodes)
                episodes.forEach((value: Element) => {
                    if (value) {
                        totalWidth += value.clientWidth
                    }
                })
                console.log((totalWidth > containerWidth))
                setScrollVisibility({
                    left: (episodesContainerRef!.current!.scrollLeft > 0),
                    right: (totalWidth > containerWidth)
                })
            }
        }

    }, [containerWidth, episodes]);

    const handleScroll = () => {
        if (episodesContainerRef && episodesContainerRef.current) {
                setScrollVisibility({
                    left: episodesContainerRef.current?.scrollLeft > 0,
                    right: episodesContainerRef.current.scrollLeft < episodesContainerRef.current.scrollWidth - episodesContainerRef.current.clientWidth
                })
        }
    };

    const handleScrollLeft = (container: HTMLDivElement | null) => {
        if (container) {
            setScrollVisibility({ left: container.scrollLeft > 0, right: container.scrollLeft + container.clientWidth < container.scrollWidth });
            container.scrollTo({
                left: container.scrollLeft - containerWidth,
                behavior: 'smooth'
            });

        }
    };

    const handleScrollRight = (container: HTMLDivElement | null) => {
        if (container) {
            console.log(container.scrollLeft)

            container.scrollTo({
                left: container.scrollLeft + containerWidth,
                behavior: 'smooth'
            })
            setScrollVisibility({left: container.scrollLeft > 0, right: container.scrollLeft + container.clientWidth < container.scrollWidth})

        }
    }

    const getEpisodes = (seasonId: number): any => {
        const season = seasons.find(s => s.id === seasonId);
        setEpisodes(season?.episodes || []);
    };


    const handleSeasonSelect = (seasonId: number, season: Season) => {
        console.log(season)
        setIsAppearing(false)
        setSeasonId(seasonId)
        getEpisodes(season.id)
        setIsAppearing(true)
    }

    function handleMouseEnter(index: number) {
        const playIcon = document.querySelectorAll('.play_icon')[index] as HTMLDivElement;
        if (playIcon) {
            playIcon.style.transform = 'translate(-50%, -50%) scale(1)';
        }

    }

    function handleMouseLeave(index: number) {
        const playIcon = document.querySelectorAll('.play_icon')[index] as HTMLDivElement;
        if (playIcon) {
            playIcon.style.transform = 'translate(-50%, -50%) scale(0)';
        }

    }

    return (
        <div className={`${styles.main_block} ${styles.appear}`}>
            Сезон
            { series && series.seasons && seasons.length > 0 && (
                seasons.map((season, index) => (

                    <div className={styles.season_select} key={index}>

                        <button
                            className={`${styles.season_select_button} ${index+1 === seasonId ? styles.selected_season : ''}`}
                            key={index}
                            onClick={() => handleSeasonSelect(index+1, season)}>
                                {index+1}
                        </button>
                    </div>

                    ))
            )}

            {episodes && episodes.length > 0 && (
                <div className={`${styles.episode_select} ${isAppearing ? styles.appear : ''}`} ref={(container) => {
                    episodesContainerRef.current = container;
                }} onScroll={() => handleScroll()}>

                    {episodes.map((episode, index) => (
                        <div className={styles.episode_item} key={index}>
                            <div className={styles.episode_image}>
                                <img
                                    src={episode.media.previewImageURL}
                                    onMouseEnter={() => handleMouseEnter(index)}
                                    onMouseLeave={() => handleMouseLeave(index)}/>
                                <div className={styles.play_icon}><FaPlayCircle/></div>
                            </div>
                            <div className={styles.episode_name}><FaDotCircle />  {index+1}.{episode.media.name}</div>
                            <div className={styles.episode_description}>{episode.media.description}</div>
                        </div>
                    ))}
                </div>
            )}

            {scrollVisibility.left && (
                <div
                    className={styles.middle_left_arrow}
                    onClick={() => handleScrollLeft(episodesContainerRef.current)}
                    onMouseEnter={(e) => e.currentTarget.classList.add(styles.hover)}
                    onMouseLeave={(e) => e.currentTarget.classList.remove(styles.hover)}
                >
                    <IoIosArrowBack/>
                </div>
            )}
            {scrollVisibility.right && (
                <div
                    className={styles.middle_right_arrow}
                    onClick={() => handleScrollRight(episodesContainerRef.current)}
                    onMouseEnter={(e) => e.currentTarget.classList.add(styles.hover)}
                    onMouseLeave={(e) => e.currentTarget.classList.remove(styles.hover)}
                >
                    <IoIosArrowForward/>
                </div>
            )}

        </div>
    );
}

export default SeriesSelect;
