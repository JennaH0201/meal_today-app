const BASE_URL = 'https://lamington01.ifn666.com/api';

//Rogin
export const login = async (email, password) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
        method:'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login fail');
    return data;

};

//Register
export const register = async (email, password) => {
    const response = await fetch(`${BASE_URL}/auth/register`, {
        method:'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Register fail');
    return data;

};

//Bring my info
export const getMe = async (token) => {
    const response = await fetch(`${BASE_URL}/auth/me`, {
        method:'GET',
        //Authorization header with bearer token
        headers: {'Authorization': `Bearer ${token}`},
    });
    const data = await response.json();
    //throw error if response isn't ok
    if (!response.ok) throw new Error(data.message || 'Get user info fail');
    return data;

}