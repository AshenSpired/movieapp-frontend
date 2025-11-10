import React, {createContext, useEffect, useMemo, useState} from 'react';
import logo from './logo.svg';
import './App.css';
import {Route, Router, Routes} from 'react-router-dom';
import MainPage from "./MainPage/MainPage";
import FilmPage from "./FilmPage/FilmPage";

export const TokenContext = createContext('undefined');
function App() {
    const [token, setToken] = useState('undefined')
    const contextValue = useMemo(() => token, [token])
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setToken(token);
        }
    }, [localStorage.getItem('token')]);

    useEffect(() => {
        const handleStorageChange = () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken !== null) {
                setToken(prevToken => {
                    console.log(storedToken);
                    return storedToken;
                });
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

  return (
    <div className="App">
        <TokenContext.Provider value={token}>
            <Routes>
                <Route path='/' element={<MainPage/>}></Route>
                <Route path='/movie/:id' element={<FilmPage/>}></Route>
            </Routes>
        </TokenContext.Provider>
    </div>
  );
}

export default App;
