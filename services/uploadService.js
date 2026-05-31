const BASE_URL = 'https://lamington01.ifn666.com/api';

//upload the images
export const uploadImage = async (tokenToString, imageUri) => {
    //Send the image FormData type
    const formData = new FormData();
    formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'photo.jpg',
    });

    const response = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${tokenToString}`,
        },
        body: formData,
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Image upload failed');
    return data;
};