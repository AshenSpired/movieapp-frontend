import styles from './Footer.module.scss';
import {FaDiscord, FaGithub, FaTelegram, FaVk} from "react-icons/fa";

import React from "react";
import {MdOutlineWorkOutline} from "react-icons/md";
import {SiHellyhansen} from "react-icons/si";
const Footer = () => {
    return (
        <div>
            <hr style={{ height: '1px', border: 'none', backgroundColor: 'lightgray' }} />
            <span style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px', color: 'white' }}>Если вам понравился сайт, возьмите меня на работу!</span>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px' }}>
                <a href="https://t.me/NothingEverHappensHere" className={styles.media_link}><FaTelegram size={24} /></a>
                <a href="https://vk.com/orchidjuice" className={styles.media_link}><FaVk size={24} /></a>
                <a href="https://discordapp.com/users/172065974109995018/" className={styles.media_link}><FaDiscord size={24} /></a>
                <a href="https://github.com/Apopheosis" className={styles.media_link}><FaGithub size={24} /></a>
                <a href="https://hh.ru/resume/6ff4fda9ff08e0b7400039ed1f353859513137" className={styles.media_link}><SiHellyhansen size={24}/></a>
            </div>
        </div>
    )
}

export default Footer;
