/* eslint-disable react-hooks/exhaustive-deps */
import { StatusBar } from 'expo-status-bar';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from 'twrnc';
import { CalendarDaysIcon, MagnifyingGlassIcon, MapPinIcon } from 'react-native-heroicons/outline';
import { useAtom } from 'jotai';
import { locationQueryAtom, searchQueryAtom, toggleInputAtom } from '../atoms';
import { useEffect, useMemo, useState } from 'react';
import debounce from 'debounce';
import { LocationType } from '../types';
import Loader from '../components/Loader';

export default function HomeScreen() {
  const [toggleInput, setToggleInput] = useAtom(toggleInputAtom);

  // Start with the same city for both
  const [searchQuery, setSearchQuery] = useState({ city: 'Abuja', days: 12 });
  const [locationQuery, setLocationQuery] = useState({ city: 'Abuja' });

  const [forecast, setForecast] = useState<any>(null);
  const [location, setLocation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch forecast data
  const fetchForecastData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const forecastAtom = searchQueryAtom(searchQuery);
      const forecastData = await forecastAtom.read();

      if (forecastData) {
        setForecast(forecastData);
      } else {
        setError('Failed to fetch weather data');
      }
    } catch (err) {
      console.error('Forecast error:', err);
      setError('Failed to fetch weather data');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch location data
  const fetchLocationData = async () => {
    try {
      const locationAtom = locationQueryAtom(locationQuery);
      const locationData = await locationAtom.read();

      if (locationData) {
        setLocation(locationData);
      }
    } catch (err) {
      console.error('Location error:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchForecastData();
  }, [searchQuery]);

  // Load location suggestions when searching
  useEffect(() => {
    if (toggleInput) {
      fetchLocationData();
    }
  }, [locationQuery, toggleInput]);

  const handleLocation = (query: string) => {
    if (query.trim().length > 0) {
      setLocationQuery({ city: query });
    }
  };

  const debouncedSearch = debounce((query: string) => {
    if (query.trim().length > 0) {
      handleLocation(query);
    }
  }, 300);

  const handleLocationSelect = (locationName: string) => {
    setSearchQuery({ ...searchQuery, city: locationName });
    setToggleInput(false);
  };

  // Derived values
  const localTime = forecast?.location?.localtime;
  const ct = useMemo(() => (localTime ? new Date(localTime) : new Date()), [localTime]);
  const rt = useMemo(
    () =>
      ct.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    [ct]
  );
  const hour = ct.getHours();
  const isDay = hour >= 6 && hour < 18;

  const city = forecast?.location?.name ?? 'NA';
  const country = forecast?.location?.country ?? 'NA';
  const weatherIcon = forecast?.current?.condition?.icon ?? '';
  const currentTemp = forecast?.current?.temp_c;
  const condition = forecast?.current?.condition?.text ?? 'NA';
  const windSpeed = forecast?.current?.wind_kph ?? 'NA';
  const humidity = forecast?.current?.humidity ?? 'NA';
  const forecastDays = forecast?.forecast?.forecastday ?? [];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Image
        blurRadius={70}
        source={require('../assets/images/bg.png')}
        alt="Background Image"
        style={styles.backgroundImage}
      />

      {isLoading ? (
        <Loader />
      ) : error ? (
        <SafeAreaView style={styles.safeAreaView}>
          <View style={tw`flex-1 justify-center items-center`}>
            <Text style={tw`text-white text-lg mb-4`}>{error}</Text>
            <TouchableOpacity
              onPress={fetchForecastData}
              style={tw`bg-blue-500 px-6 py-3 rounded-lg`}>
              <Text style={tw`text-white font-semibold`}>Retry</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      ) : (
        <SafeAreaView style={styles.safeAreaView}>
          <View style={styles.contentContainer}>
            <View
              style={[
                styles.inputContainer,
                toggleInput ? tw`bg-[#365154] rounded-[50px]` : tw`bg-transparent`,
              ]}>
              {toggleInput && (
                <TextInput
                  onChangeText={debouncedSearch}
                  placeholder="Search city..."
                  placeholderTextColor="lightgray"
                  style={styles.input}
                  autoFocus
                />
              )}
              <TouchableOpacity
                style={styles.searchIcon}
                onPress={() => setToggleInput(!toggleInput)}>
                <MagnifyingGlassIcon size={20} color="white" />
              </TouchableOpacity>
            </View>

            {/* location dropdown */}
            {toggleInput && location && location.length > 0 && (
              <View style={styles.locationContainer}>
                {location.map((lct: LocationType, idx: number) => {
                  return (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => handleLocationSelect(lct.name)}
                      style={[
                        styles.locationContent,
                        idx !== location.length - 1 && tw`border-b border-b-gray-400`,
                      ]}>
                      <MapPinIcon size="20" color="gray" />
                      <Text style={styles.locationText}>
                        {lct.name}, {lct.country}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* forecast */}
            <View style={styles.forecastContainer}>
              {/* location */}
              <Text style={styles.forecastCity}>
                {city}, <Text style={styles.forecastCountry}>{country}</Text>
              </Text>

              {/* weather image */}
              <View style={styles.forecastImageContainer}>
                <Image
                  source={{ uri: 'https:' + weatherIcon }}
                  style={styles.forecastImage}
                  alt="Clouds"
                />
              </View>

              {/* temperature */}
              <View style={styles.forecastTempContainer}>
                <Text style={styles.forecastTempText}>
                  {currentTemp ? Math.round(currentTemp) : 'NA'}&#176;
                </Text>
                <Text style={styles.forecastTempSumm}>{condition || 'NA'}</Text>
              </View>
            </View>

            {/* other stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statsContent}>
                <Image source={require('../assets/icons/wind.png')} style={styles.statsIcon} />
                <Text style={styles.statsText}> {windSpeed} KM</Text>
              </View>

              <View style={styles.statsContent}>
                <Image source={require('../assets/icons/drop.png')} style={styles.statsIcon} />
                <Text style={styles.statsText}> {humidity} %</Text>
              </View>

              <View style={styles.statsContent}>
                <Image
                  source={
                    isDay ? require('../assets/icons/sun.png') : require('../assets/icons/moon.png')
                  }
                  style={styles.statsIcon}
                />

                <Text style={styles.statsText}> {rt}</Text>
              </View>
            </View>
          </View>

          {/* future forecast */}
          <View style={styles.futureContainer}>
            <View style={styles.futureContent}>
              <CalendarDaysIcon size={22} color="white" />
              <Text style={styles.futureText}>Daily forecast</Text>
            </View>

            <ScrollView
              horizontal
              contentContainerStyle={{ paddingHorizontal: 15 }}
              showsHorizontalScrollIndicator={false}>
              {forecastDays.length > 0
                ? forecastDays.map((day: any, idx: number) => {
                    const date = new Date(day.date);
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

                    return (
                      <View key={idx} style={styles.dailyStatsContainer}>
                        <Image
                          source={{ uri: 'https:' + day.day.condition.icon }}
                          style={styles.dailyStatsImage}
                          alt="Icon"
                        />
                        <Text style={styles.dailyStatsDays}>{dayName}</Text>
                        <Text style={styles.dailyStatsTemp}>
                          {Math.round(day.day.avgtemp_c)}&#176;
                        </Text>
                      </View>
                    );
                  })
                : // Fallback if no forecast data
                  Array.from({ length: 3 }).map((_, idx) => (
                    <View key={idx} style={styles.dailyStatsContainer}>
                      <Image
                        source={require('../assets/images/heavyrain.png')}
                        style={styles.dailyStatsImage}
                        alt="Icon"
                      />
                      <Text style={styles.dailyStatsDays}>Loading...</Text>
                      <Text style={styles.dailyStatsTemp}>--&#176;</Text>
                    </View>
                  ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = {
  container: tw`flex-1 relative`,
  backgroundImage: tw`absolute h-full w-full`,
  safeAreaView: tw`flex flex-1`,
  contentContainer: tw`mx-4 my-4 relative z-10`,
  inputContainer: tw`flex-row justify-end items-center rounded-[100px]`,
  input: tw`pl-4 h-10 flex-1 text-sm text-white`,
  searchIcon: tw`rounded-[100px] bg-[#6f8385] p-2 m-1`,
  locationContainer: tw`absolute w-full bg-gray-300 top-12 rounded-3xl z-50`,
  locationContent: tw`flex-row items-center border-0 p-3 px-4`,
  locationText: tw`text-black text-base ml-2`,
  forecastContainer: tw`mx-4 justify-around mt-14`,
  forecastCity: tw`text-white text-center text-3xl font-bold`,
  forecastCountry: tw`text-xl font-semibold text-gray-300`,
  forecastImageContainer: tw`flex-row justify-center my-6`,
  forecastImage: tw`w-48 h-48`,
  forecastTempContainer: tw`space-y-2`,
  forecastTempText: tw`text-center font-bold text-white text-3xl`,
  forecastTempSumm: tw`text-center text-white text-lg tracking-widest  mb-2`,
  statsContainer: tw`flex-row justify-between mx-4 my-2`,
  statsContent: tw`flex-row space-x-2 items-center`,
  statsIcon: tw`h-6 w-6`,
  statsText: tw`text-white font-semibold text-base`,
  futureContainer: tw`mb-2 space-y-3`,
  futureContent: tw`flex-row items-center mx-5 space-x-2`,
  futureText: tw`ml-1 text-white text-base`,
  dailyStatsContainer: tw`flex justify-center mt-3 items-center w-24 rounded-[20px] py-3 bg-[#285059] space-y-2 mx-1`,
  dailyStatsImage: tw`h-11 w-11`,
  dailyStatsDays: tw`text-white`,
  dailyStatsTemp: tw`text-white text-xl font-semibold`,
};
