import {MdOutlineAccountCircle} from "react-icons/md";
import styles from "./Header.module.scss";
import modalStyles from "./ModalAccountWindow.module.scss"
import {FaMagnifyingGlass} from "react-icons/fa6";
import {CiMenuBurger} from "react-icons/ci";
import {ChangeEvent, FormEvent, useContext, useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import NavigationHeaderSection from "../NavigationHeaderSection/NavigationHeaderSecton";
import AuthService from "../Services/AuthService";
import {TokenContext} from "../App";
import {IoIosLogOut} from "react-icons/io";
import authService from "../Services/AuthService";
import {TiShoppingCart} from "react-icons/ti";
import {FaTimes} from "react-icons/fa";

interface FormData {
    firstname: string;
    email: string;
    password: string;
}

interface HeaderProps {
    onSearchToggle: () => void;
    onSearchChange: (value: string) => void;
    searchVisible: boolean;
    onSearchClear: () => void;
}

const Modal = ({ onClose }: { onClose: () => void }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [lastname, setLastName] = useState('');
    const [patronymic, setPatronymic] = useState('');


    const [isLoginMode, setIsLoginMode] = useState(true); // Добавляем состояние для отслеживания текущего режима

    const authService = AuthService();
    const token = useContext(TokenContext);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        if (id === 'firstname') {
            setName(value);
        } else if (id === 'email') {
            setEmail(value);
        } else if (id === 'password') {
            setPassword(value);
        } else if (id == 'lastname') {
            setLastName(value)
        } else if (id == 'patronymic') {
            setPatronymic(value)
        }
    };

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = {
            name: name,
            email: email,
            password: password
        }

        try {
            await authService.login(formData);
            onClose();
        } catch (error: any) {
            console.error(error.message)
        }
    };

    const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (name === '' || email === '' || password === '' ) {
            throw new Error("Не заполенны необходимые поля.")
        }
        const formData = {
            firstname: name,
            email: email,
            password: password,
            lastname: lastname,
            patronymic: patronymic
        }

        try {
            await authService.register(formData)
            onClose()
        } catch (error: any) {
            console.log(error.message)
        }
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        if (isLoginMode) {
            handleLogin(e)
        } else {
            handleRegister(e)
        }
    }

    const getCurrentDateTimeString = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = `${now.getMonth() + 1}`.padStart(2, '0'); // добавляем ноль перед месяцем, если нужно
        const day = `${now.getDate()}`.padStart(2, '0'); // добавляем ноль перед днем, если нужно
        return `${year}-${month}-${day}`;
    };
    const [currentDate, setCurrentDate] = useState(getCurrentDateTimeString())

    return (
        <div className={modalStyles.modalOverlay} onClick={onClose}>
            <div className={modalStyles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={modalStyles.toggleContainer}>
                    <button
                        className={`${modalStyles.toggleButton} ${isLoginMode ? modalStyles.active : ''}`}
                        onClick={() => setIsLoginMode(true)}
                    >
                        Вход
                    </button>
                    <button
                        className={`${modalStyles.toggleButton} ${!isLoginMode ? modalStyles.active : ''}`}
                        onClick={() => setIsLoginMode(false)}
                    >
                        Регистрация
                    </button>
                </div>
                <h2 style={{ textAlign: 'center' }}>{isLoginMode ? 'Вход' : 'Регистрация'}</h2>
                <form onSubmit={handleSubmit}>
                    {!isLoginMode && (
                        <>
                        <div className={modalStyles.inputContainer}>
                            <input type="text" id="lastname" placeholder=" " onChange={handleChange} autoComplete="off" />
                            <label htmlFor="lastname">Фамилия</label>
                        </div>
                        <div className={modalStyles.inputContainer}>
                            <input type="text" id="firstname" placeholder=" " onChange={handleChange} autoComplete="off" />
                            <label htmlFor="firstname">Имя</label>
                        </div>
                        <div className={modalStyles.inputContainer}>
                            <input type="text" id="patronymic" placeholder=" " onChange={handleChange} autoComplete="off" />
                            <label htmlFor="patronymic">Отчество</label>
                        </div>
                        <div className={modalStyles.inputContainer}>
                            <input
                                type="date"
                                id="date_of_birth"
                                value={currentDate}
                                onChange={handleChange}/>
                            <label htmlFor="date_of_birth">Дата рождения</label>
                        </div>

                        </>
                    )}

                    <div className={modalStyles.inputContainer}>
                        <input type="text" id="email" placeholder=" " onChange={handleChange} autoComplete={isLoginMode ? "on" : "off"} />
                        <label htmlFor="email">Email</label>
                    </div>
                    <div className={modalStyles.inputContainer}>
                        <input type="password" id="password" placeholder=" " onChange={handleChange} autoComplete={isLoginMode ? "on" : "new-password"} />
                        <label htmlFor="password">Пароль</label>
                    </div>
                    <div className={modalStyles.sumbit_button_container}>
                        <button className={modalStyles.submit_button} type="submit">{isLoginMode ? 'Войти' : 'Зарегистрироваться'}</button>
                        <button className={modalStyles.submit_button} onClick={onClose}>Закрыть</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Header: React.FC<HeaderProps> = ({onSearchToggle, onSearchChange, searchVisible, onSearchClear}) => {
    const authService = AuthService()

    const [position, setPosition] = useState(window.pageYOffset);
    const [visible, setVisible] = useState(true);
    const [mainCategories, setMainCategories] = useState<any[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchValue, setSearchValue] = useState('')
    const [user, setUser] = useState<any>(null)
    const inputRef = useRef<HTMLInputElement>(null);
    const token = useContext(TokenContext)

    const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchValue(value)
        onSearchChange(value)
    }

    const handleSearchButtonClick = () => {
        onSearchToggle();

    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const creds = await authService.getUser();
                console.log(token)
                if (!creds) {
                    setUser(undefined)
                } else {
                    setUser(creds);
                }

            } catch (error) {
                console.error('Error setting user data:', error);
            }
        };
        fetchData();
    }, [token]);

    /*useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (inputRef.current && !((inputRef.current as HTMLInputElement).contains(event.target as Node))) {
                onSearchToggle()
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [inputRef]);*/



    useEffect(() => {
        getMainCategories();
        const handleScroll = () => {
            const moving = window.pageYOffset;

            setVisible(moving === 0 || position > moving);
            setPosition(moving);
        };
        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [position]);

    const toggleModal = () => {
        setIsModalOpen(!isModalOpen)
        if (isModalOpen) {
            document.body.classList.add('modalOpen')
        } else {
            document.body.classList.add('modalOpen')
        }
    }


    const getMainCategories = () => {
        fetch('/Navigation/GetMainCategories')
            .then(async res => {
                if (!res.ok) {
                    throw new Error('Произошла ошибка');
                }
                const data = await res.json(); // Преобразование ответа в JSON
                setMainCategories(data);
            })
            .catch(error => {
                console.error('Ошибка при получении основных категорий:', error);
            });
    };

    const handleMenuToggle = () => {
        setIsMenuOpen(true);
    };

    const handleMouseLeave = () => {
        setIsMenuOpen(false);
    };

    const handleClearSearch = () => {
        setSearchValue('')
        onSearchClear();
    }

    return (
        <>
            {isModalOpen && createPortal(<Modal onClose={toggleModal}/>, document.body)}
            {visible && (
                <div className={`${styles.header} 
                ${visible ? '' : styles.headerHidden}`}>
                    <div
                        className={`${styles.header__menu_block}  
                        ${isMenuOpen ? styles.headerHighlighted : ''}`}
                        onMouseEnter={handleMenuToggle}
                        onMouseLeave={handleMouseLeave}
                    >
                        <div className={styles.header__menu_block__menu}>
                            <CiMenuBurger style={{ color: 'white', fontSize: '30px' }} />
                        </div>
                        <div className={styles.header__menu_block__logo}>
                            <h2 style={{ color: 'white' }}>MIE.RU</h2>
                        </div>
                        <div className={styles.navigation_header__block}>
                            {isMenuOpen && <NavigationHeaderSection />}
                        </div>

                    </div>
                    { !searchVisible && (
                        <div className={styles.header__center_navigation}>
                            {mainCategories.length > 0 && mainCategories.map((item, index) => (
                                <div key={index} className={styles.header__center_navigation__item}>{item.name}</div>
                            ))}
                            <div className={styles.header__center_navigation__item} onClick={handleSearchButtonClick}><FaMagnifyingGlass /></div>
                        </div>
                    )}

                    { searchVisible && (
                        <div className={`${styles.header__center_navigation__search} ${searchVisible ? styles.slide_in : styles.slide_out}`} ref={inputRef}>
                            <input className={styles.header__center_navigation__search_input} value={searchValue} onChange={handleSearchInputChange}/>
                                <div className={styles.clear_search_icon} onClick={handleClearSearch}>
                                    <FaTimes/>
                                </div>
                        </div>
                    )
                    }

                    { !user && (
                        <div className={styles.header__account} onClick={toggleModal}>
                            <MdOutlineAccountCircle/>
                        </div>
                    )}
                    { user && (
                        <div className={styles.header__account_block}>
                            <div className={styles.header__name}>
                                {user?.firstname + ' ' + user?.lastname}
                            </div>
                            <div className={styles.header__account} onClick={authService.logout}><IoIosLogOut /></div>
                        </div>
                    )}

                </div>
            )}
        </>
    );
}

export default Header;
