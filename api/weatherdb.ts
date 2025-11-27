import axios from 'axios';
import { API_KEY, BASEURL } from '../constants';

const forecastUrl = (params: { city: string; days: number }) =>
  `${BASEURL}/forecast.json?key=${API_KEY}&q=${params.city}&days=${params.days}&aqi=no&alerts=no`;

const locationUrl = (params: { city: string }) =>
  `${BASEURL}/search.json?key=${API_KEY}&q=${params.city}`;

const apiCall = async (endpoint: string) => {
  const options = {
    method: 'GET',
    url: endpoint,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const fetchForecast = (params: { city: string; days: number }) => {
  return apiCall(forecastUrl(params));
};

export const fetchLocation = (params: { city: string }) => {
  return apiCall(locationUrl(params));
};
