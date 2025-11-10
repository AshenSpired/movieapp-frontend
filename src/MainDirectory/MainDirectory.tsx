import React, { useEffect, useState, useRef } from 'react';
import { FaGreaterThan, FaLessThan } from 'react-icons/fa';
import styles from './MainDirectory.module.scss';
import {IoIosArrowBack, IoIosArrowForward} from "react-icons/io";
import ItemPreview from "../ItemPreview/ItemPreview";
import {getMediaUrl} from "../utils/mediaUtils";
import {Simulate} from "react-dom/test-utils";
import select = Simulate.select;
import toggle = Simulate.toggle;

interface Category {
    id: number;
    pageNumber: number;
    name: string;
    movies: Movie[];
}

interface Movie {
    id: number,
    name: string
    media: Media
}

interface Media {
    previewImageURL: string;
}


const MainDirectory = ({ onVideoClick, searchValue, searchVisible }: { onVideoClick: (videoId: number, categoryId: number) => void; searchValue: string; searchVisible: boolean }) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
    const pageSize = 5;
    const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const movieContainerRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [toggleDetails, setToggleDetails] = useState<boolean>(false);
    const [scrollVisibility, setScrollVisibility] = useState<{[key: number]: { left: boolean; right: boolean }}[]>([]);
    const containerWidth: number = 1800;

    useEffect(() => {
        movieContainerRefs.current.forEach((container, index) => {
            if (container) {
                debugger;
                const newScrollVisibility: {[key: number]: {left: boolean; right: boolean}} = {};
                let totalWidth = 0;
                const movieItems = container.querySelectorAll('[class^="MainDirectory_movie_item"]');
                const categoryId = movieItems[0]!.className!.split(' ')!.find(className => className.startsWith('category_'))!.split('_')[1]
                if (categoryId) {
                    const categoryIdNumber = parseInt(categoryId);
                    for (let i = 0; i < movieItems.length; i++) {
                        totalWidth += movieItems[i].clientWidth;
                        if (i === 5) break;
                    }
                    newScrollVisibility[categoryIdNumber] = {
                        left: container.scrollLeft > 0 ? true : false,
                        right: (totalWidth > containerWidth) && (container.scrollLeft < totalWidth - containerWidth) ? true : false
                    }
                    setScrollVisibility(prevState => [...prevState, newScrollVisibility]);
                }
            }
        });
    }, [categories, containerWidth]);

    const handleScroll = (categoryId: number) => {
        const container = movieContainerRefs.current[categoryId]?.querySelector('[class^="MainDirectory_movies_and_next"]');
        if (container) {
            setScrollVisibility(prevState => (
                prevState.map(state => {
                    if (state[categoryId]) {
                        return {
                            ...state,
                            [categoryId]: {
                                ...state[categoryId],
                                left: container.scrollLeft > 0,
                                right: container.scrollLeft < container.scrollWidth - container.clientWidth
                            }
                        };
                    }
                    return state;
                })
            ));
        }
    };

    const handleScrollLeft = (container: HTMLDivElement | null, categoryId: number) => {
        if (container) {
            const movie = container.querySelector('[class^="MainDirectory_movies_and_next"]');
            setScrollVisibility(prevState => {
                return prevState.map(state => {
                    if (state[categoryId]) {
                        return { ...state, [categoryId]: { ...state[categoryId], right: true } };
                    }
                    return state;
                });
            });
            movie!.scrollTo({
                left: container.scrollLeft - containerWidth,
                behavior: 'smooth'
            });
        }
    };

    const handleScrollRight = (container: HTMLDivElement | null, categoryId: number) => {
        if (container) {
            const movie = container.querySelector('[class^="MainDirectory_movies_and_next"]');
            setScrollVisibility(prevState => {
                return prevState.map(state => {
                    if (state[categoryId]) {
                        return { ...state, [categoryId]: { ...state[categoryId], left: true } };
                    }
                    return state;
                });
            });
            movie!.scrollTo({
                left: container.scrollLeft + containerWidth,
                behavior: 'smooth'
            })

        }
    }

    const SearchMoviesWithCategories = async (searchValue: string) => {
        console.log(searchValue)
        await fetch(`/Movie/SearchAllMovies`, {
            method: 'POST',
            body: JSON.stringify({query: (searchValue === '' ? null : searchValue)})
        })
            .then(async res => {
                const data: Category[] = await res.json();
                console.log(data)
                setCategories(data);
            });
    };

    const GetAllMovies = async () => {
        await fetch(`/Movie/GetAllMovies`, {
            method: 'POST'
        })
            .then(async res => {
                const data: Category[] = await res.json();
                console.log(data)
                setCategories(data);
            });
    }

    const handleVideoClick = (videoId: number, categoryId: number) => {
        debugger;
        onVideoClick(videoId, categoryId);
        
        setToggleDetails(!toggleDetails);
        
        if (videoId != selectedMovieId) {
            setToggleDetails(true);
        }

        setSelectedMovieId(videoId);
    };

    useEffect(() => {
        if (searchValue === '') {
            setSelectedMovieId(null)
        }
        SearchMoviesWithCategories(searchValue);
    }, [searchValue, searchVisible]);

    useEffect(() => {
        if (!searchVisible) {
            GetAllMovies()
        }

    }, [searchVisible])

    useEffect(() => {
        if (selectedMovieId !== null) {
            scrollIntervalRef.current = setInterval(() => {
                const elements = document.querySelectorAll(`.${styles.movie_title}`);
                elements.forEach((element: Element) => {
                    const el = element as HTMLElement;
                    if (el.scrollLeft >= el.scrollWidth - el.clientWidth) {
                        el.scrollLeft = 0;
                    } else {
                        el.scrollLeft += 1;
                    }
                });
            }, 50);
        } else {
            const elements = document.querySelectorAll(`.${styles.movie_title}`);
            elements.forEach((element: Element) => {
                const el = element as HTMLElement;
                el.scrollLeft = 0;
            });
        }
        return () => {
            if (scrollIntervalRef.current) {
                clearInterval(scrollIntervalRef.current);
            }
        };
    }, [selectedMovieId]);

    console.log(categories)
    return (
        <div className={styles.main_block}>
            {categories && categories.length > 0 && (
                categories.map((category, index) => (
                    (category && category.movies && category.movies.length > 0 && (
                        <React.Fragment key={category.id}> 
                            <div className={styles.movie_container} ref={(container) => {
                                movieContainerRefs.current[category.id] = container;
                            }}>
                                {scrollVisibility.find(scroll => scroll[category.id])?.[category.id]?.left && (
                                    <div
                                        className={styles.middle_left_arrow}
                                        onClick={() => handleScrollLeft(movieContainerRefs.current[category.id], category.id)}
                                        onMouseEnter={(e) => e.currentTarget.classList.add(styles.hover)}
                                        onMouseLeave={(e) => e.currentTarget.classList.remove(styles.hover)}
                                    >
                                        <IoIosArrowBack/>
                                    </div>
                                )}
                                <div className={styles.category_container}>
                                    {category.name}
                                </div>
                                {scrollVisibility.find(scroll => scroll[category.id])?.[category.id]?.right && (
                                    <div
                                        className={styles.middle_right_arrow}
                                        onClick={() => handleScrollRight(movieContainerRefs.current[category.id], category.id)}
                                        onMouseEnter={(e) => e.currentTarget.classList.add(styles.hover)}
                                        onMouseLeave={(e) => e.currentTarget.classList.remove(styles.hover)}
                                    >
                                        <IoIosArrowForward/>
                                    </div>
                                )}
                                <div className={styles.movies_and_next} onScroll={() => handleScroll(category.id)}>
                                    {category.movies.map((movie, index) => (
                                        <div
                                            key={movie.id}
                                            className={`${styles.movie_item} category_${category.id}`}
                                            onClick={() => {
                                                handleVideoClick(movie.id, category.id)
                                            }
                                            }
                                        >
                                            <div className={styles.movie_preview_item}>
                                                <div
                                                    className={`${selectedMovieId === movie.id && toggleDetails ? styles.selected_movie : ''}`}>
                                                    <img src={getMediaUrl(movie.media.previewImageURL)}
                                                         alt={movie.name}/>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {selectedMovieId && category.movies.find(movie => movie.id == selectedMovieId) && toggleDetails && (
                                <ItemPreview videoId={selectedMovieId} categoryId={category.id}/>
                            )}
                        </React.Fragment>
                    ))
                ))
            )}
        </div>
    );

};

export default MainDirectory;
