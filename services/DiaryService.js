const BASE_URL = 'https://lamington01.ifn666.com/api';

//bring the diary entry

export const getALLEntries = async (token) =>  {
    const response = await fetch(`${BASE_URL}/diary-entries`, {
        method: 'GET',
        headers: {Authorization: `Bearer ${token}`},
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Get diary entries fail');
    return data;
};
//bring the entries by the date
export const getEntriesByDate = async (token, date) => {
    const response = await fetch(`${BASE_URL}/diary-entries/${date}`, {
        method: 'GET',
        headers: {Authorization: `Bearer ${token}`},
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Get diary entries by date failed');
    return data;
};
//bring the speicif entry-log order
export const getLogs = async (token, entryId) => {
    const response = await fetch(`${BASE_URL}/diary-entries/${entryId}/logs`, {
        method: 'GET',
        headers: {Authorization: `Bearer ${token}`},
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Get logs failed');
    return data;
};

//Add new log
export const addLog = async (token, entryId, mealType, foodItemId, memo, image = null) => {
    const response = await fetch(`${BASE_URL}/diary-entries/${entryId}/logs`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({mealType, foodItemId, memo, imageUrl: image}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Add log failed');
    return data;
};

//Fix the log
export const updateLog = async (token, entryId, logId, mealType, foodItemId, memo, image = null) => {
    const response= await fetch(`${BASE_URL}/diary-entries/${entryId}/logs/${logId}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
             'Content-Type': 'application/json',

        },
        body: JSON.stringify({memo}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Update log failed');
    return data;
};
//Delete the log   
export const deleteLog = async (token, entryId, logId) => {
    const response = await fetch(`${BASE_URL}/diary-entries/${entryId}/logs/${logId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Delete log failed');
    return data;
};