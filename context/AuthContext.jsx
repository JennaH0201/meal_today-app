import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Provider component
export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] =useState(null);
    
    useEffect(() => {
        const loadToken = async () => {
            try {
                const savedToken = await SecureStore.getItemAsync('authToken');
                const savedUser = await SecureStore.getItemAsync ('user');
                if(savedToken){
                    setToken(savedToken);
                    setUser(JSON.parse(savedUser));
                }
            } catch (error) {
                console.error('Failed to load the token:  ', error);
            }
            finally{
                setIsLoading(false);
            }
        };
        loadToken();   

    }, []);
    

    const login = async (newToken, userData) => {
        await SecureStore.setItemAsync('authToken', newToken);
        await SecureStore.setItemAsync('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
    };
    const logout = async () => {
        await SecureStore.deleteItemAsync('authToken');
        await SecureStore.deleteItemAsync('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value= {{ token, user, login, logout, isLoading}}>
            {children}
        </AuthContext.Provider>

    );

}



