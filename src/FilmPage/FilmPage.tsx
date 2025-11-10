import {useParams} from "react-router-dom";
import styles from './FilmPage.module.scss'

const FilmPage = () => {
    let { id } = useParams()

    return (
        <div className={styles.main_block}>
            <h2>Film Page</h2>
            <p>Number: { id }</p>
        </div>
    )
}

export default FilmPage;
