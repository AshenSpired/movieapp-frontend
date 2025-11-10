import styles from './NavigationHeaderSection.module.scss'
import {useEffect, useState} from "react";
const NavigationHeaderSection = () => {
    const [categories, setCategories] = useState<any[]>([])
    const GetNavigationCategories = () => {
        fetch('/Navigation/GetNavigationCategories')
            .then(async res => {
                setCategories(await res.json())
            })
    }

    useEffect ( () => {
        GetNavigationCategories()
    }, [])

    return (
        <div className={styles.main_block}>
            <div className={styles.items}>
                {categories.length > 0 && categories.map((item, index) => (
                    <div key={index} className={styles.item}>{item.name}</div>
                ))}
            </div>
        </div>
    )
}
export default NavigationHeaderSection;
