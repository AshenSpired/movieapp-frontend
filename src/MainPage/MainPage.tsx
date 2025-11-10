import React, {useRef, useState} from 'react'
import Header from "../Header/Header";
import MainVideo from "../MainVideo/MainVideo";
import MainDirectory from "../MainDirectory/MainDirectory";
import Footer from "../Footer/Footer";

const MainPage = () => {
    const [videoId, setVideoId] = useState<number>(1);
    const [categoryId, setCategoryId] = useState<number>(3);
    const [searchVisible, setSearchVisible] = useState(false)
    const [searchValue, setSearchValue] = useState("")
    const mainBlockRef = useRef<HTMLDivElement>(null);
    const handleVideoSelection = (videoId: number, categoryId: number) => {
        setVideoId(videoId);
        setCategoryId(categoryId)
    }

    const toggleSearch = () => {
        setSearchVisible(!searchVisible)
    }

    const handleSearchChange = (value: string) => {
        setSearchValue(value)
    }

    const handleSearchClear = () => {
        setSearchValue('')
        setSearchVisible(false)
    }

    return (
        <div>
            <Header onSearchToggle={toggleSearch} onSearchChange={handleSearchChange} searchVisible={searchVisible} onSearchClear={handleSearchClear}/>
            {!searchVisible && <MainVideo
                videoId={videoId}
                mainBlockRef={mainBlockRef}
            />}
            {searchVisible && <div style={{height: '100px'}}></div>}
            <MainDirectory onVideoClick={handleVideoSelection} searchValue={searchValue} searchVisible={searchVisible}/>
            {!searchVisible && <Footer/>}
        </div>
    );
};

export default MainPage;
