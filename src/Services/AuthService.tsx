import {useContext, useState} from "react";
import {TokenContext} from "../App";

const AuthService = () => {
    interface User {
        id: number,
        firstname: string,
        lastname: string,
        patronymic: string,
        role: Role
    }

    interface Role {
        id: number,
        name: string
    }

    const [loggedInUser, setLoggedInUser] = useState(null)
    const [error, setError] = useState(null);
    let token = useContext(TokenContext)

    const login = async (credentials: any) => {
        try {
            debugger;
            const response = await fetch('/User/Login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to login')
            }

            const userData = await response.json()
            setLoggedInUser(userData)
            localStorage.setItem('token', userData.token)
            window.dispatchEvent(new Event("storage"))
            setError(null)
        } catch (error: any) {
            setError(error.message)
        }
    }

    const register = async (userData: any) => {
        try {
            const response = await fetch('/User/AddUser', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', 
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to register');
            }

            const registeredUser = await response.json();
            setLoggedInUser(registeredUser);
            setError(null);
        } catch (error: any) {
            setError(error.message);
        }
    };

    const logout = () => {
        localStorage.setItem('token', 'undefined')
        setLoggedInUser(null);
        window.dispatchEvent(new Event("storage"))
    };

    const getUser = async (): Promise<any> => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('/User/GetUserByToken', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) {
                throw new Error('Failed to fetch user data');
            }
            const data = await response.json();
            console.log(data)
            return data;
        } catch (error) {
            console.error('Error fetching user data:', error);
            return null; // Возвращаем null в случае ошибки
        }
    }

    return {
        loggedInUser,
        error,
        login,
        register,
        logout,
        getUser
    };
}

export default AuthService;
