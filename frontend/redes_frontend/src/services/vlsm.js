import api from './Api';


export const calculateVLSM = async (data) => {
    try {
        const response = await api.post('/vlsm/calculate', data);
        return response.data;
    } catch (error) {
        console.error('Error calculating VLSM:', error);
        throw error;
    }                                                                                   
};

