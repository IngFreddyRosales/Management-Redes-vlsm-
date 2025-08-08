import api from './Api';

export const getAllVlans = async () => {
    try{
        const response = await api.get('/vlans');
        return response.data;
    }catch (error) {
        console.error('Error fetching VLANs:', error);
        throw error;
    }
}

export const getAllRealNetworks = async () => {
    try{
        const response = await api.get('/vlans/real_networks');
        return response.data;
    }catch (error) {
        console.error('Error fetching Real Networks:', error);
        throw error;
    }
}

export const updateVlan = async (vlanId, vlanData) => {
    try{
        const response = await api.put(`/vlans/update/${vlanId}`, vlanData);
        return response.data;
    }catch (error) {
        console.error('Error updating VLAN:', error);
        throw error;
    }
}

export const getVlanById = async (vlanId) => {
    try{
        const response = await api.get(`/vlans/${vlanId}`);
        return response.data;
    }catch (error) {
        console.error('Error fetching VLAN by ID:', error);}
}

export const deleteVlan = async (vlanId) => {
    try{
        const response = await api.delete(`/vlans/delete/${vlanId}`);
        return response.data;
    }catch (error) {
        console.error('Error deleting VLAN:', error);
        throw error;
    }
}