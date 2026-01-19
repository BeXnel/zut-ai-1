const API_KEY = 'fbd48bce33272cee1dc337aa61c38428';

class WeatherClient {
    constructor(apiKey, language = 'pl') {
        this.apiKey = apiKey;
        this.language = language;
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.iconUrl = 'https://openweathermap.org/img/wn/';
        this.forecastData = null;
        this.currentWeatherData = null;
        this.#initializeEventListeners();
    }

    #initializeEventListeners() {
        this.#initializePrintWeatherListener();
    }

    #initializePrintWeatherListener() {
        document.getElementById('get-weather-btn').addEventListener('click', async () => {
            const cityName = document.getElementById('city-name-input').value;
            await this.#fetchWeatherData(cityName);
            this.#printWeather();
        });
    }

    async #fetchWeatherData(cityName) {
        if (this.forecastData || this.currentWeatherData) {
            await this.clearWeatherDisplay();
        }

        this.forecastData = await this.getWeatherForecast(cityName);
        this.currentWeatherData = await this.getCurrentWeather(cityName);
        console.log(this.forecastData)
    }

    async clearWeatherDisplay() {
        const weatherWrapper = document.querySelector('.weather-wrapper');
        weatherWrapper.innerHTML = '';
        await this.showLoader();
    }

    async showLoader() {
        const loader = document.querySelector('.loader');
        loader.style.display = 'inline-block';
        await new Promise(resolve => setTimeout(resolve, 500));

        loader.style.display = 'none';
    }

    #printWeather() {
        if (this.currentWeatherData) {
            this.printWeatherBox(this.currentWeatherData);
        }

        if (this.forecastData) {
            this.printForecast(this.forecastData);
        }
    }

    async getWeatherForecast(city) {
        const url = `${this.baseUrl}/forecast?q=${city}&appid=${this.apiKey}&units=metric&lang=${this.language}`;
        const response = await fetch(url);
        const data = await response.json();

        return data;
    }

    async getCurrentWeather(city) {
        const url = `${this.baseUrl}/weather?q=${city}&appid=${this.apiKey}&units=metric&lang=${this.language}`;

        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('GET', url);
            xhr.onload = () => {
                if (xhr.status === 200) {
                    resolve(JSON.parse(xhr.responseText));
                } else {
                    reject(new Error('Request failed with status ' + xhr.status));
                }
            };

            xhr.onerror = () => reject(new Error('Network error'));
            xhr.send();
        });
    }

    printForecast(forecastData) {
        forecastData.list.forEach((forecast) => {
            this.printForecastItem(forecast);
        });
    }

    printWeatherBox(weatherData, date = new Date()) {
        const weatherWrapper = document.querySelector('.weather-wrapper');
        const weatherBox = document.createElement('div');
        weatherBox.className = 'weather-box';
        const weatherDataDiv = document.createElement('div');
        weatherDataDiv.className = 'weather-data';

        const weatherIconImg = this.#createWeatherIconElement(
            weatherData.weather[0].icon,
            weatherData.weather[0].description
        );

        weatherDataDiv.innerHTML = `
            <h2>${date.toLocaleString()}</h2>
            <h3>${weatherData.main.temp} °C</h3>
            <p>Odczuwalne: ${weatherData.main.feels_like} °C</p>
            <p>Prędkość wiatru: ${weatherData.wind.speed} m/s</p>
            <p>Wilgotność: ${weatherData.main.humidity}%</p>
            <p>${weatherData.weather[0].description}</p>
        `;

        weatherBox.appendChild(weatherIconImg);
        weatherBox.appendChild(weatherDataDiv);
        weatherWrapper.appendChild(weatherBox);
    }

    printForecastItem(forecastItemData) {
        const weatherWrapper = document.querySelector('.weather-wrapper');
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';

        const weatherIconImg = this.#createWeatherIconElement(
            forecastItemData.weather[0].icon,
            forecastItemData.weather[0].description
        );

        const temperatureItem = this.createTemperatureItem(forecastItemData.main.temp, forecastItemData.main.feels_like);
        const humidityItem = this.createHumidityItem(forecastItemData.main.humidity);
        const windItem = this.createWindItem(forecastItemData.wind.speed);

        forecastItem.innerHTML = `
            <h3>${new Date(forecastItemData.dt * 1000).toLocaleString()}</h3>
        `;

        forecastItem.prepend(weatherIconImg);
        forecastItem.appendChild(temperatureItem);
        forecastItem.appendChild(humidityItem);
        forecastItem.appendChild(windItem);
        weatherWrapper.appendChild(forecastItem);
    }

    createTemperatureItem(temperature, feelsLike, addPrefix = false) {
        const item = document.createElement('p');
        const prefix = addPrefix ? 'Temperatura: ' : '';
        item.innerHTML = `<p>${prefix}${temperature} °C (odczuwalne: ${feelsLike} °C)`;

        return item;
    }

    createHumidityItem(humidity, addPrefix = false) {
        const item = document.createElement('p');
        const prefix = addPrefix ? 'Wilgotność: ' : '';
        item.innerHTML = `<p>${prefix}💧${humidity}%`;

        return item;
    }

     createWindItem(windSpeed, addPrefix = false) {
        const item = document.createElement('p');
        const prefix = addPrefix ? 'Prędkość wiatru: ' : '';
        item.innerHTML = `<p>${prefix}💨${windSpeed} m/s`;

        return item;
    }

    #createWeatherIconElement(iconCode, description) {
        const iconUrl = this.getWeatherIconUrl(iconCode);
        const img = document.createElement('img');
        img.src = iconUrl;
        img.alt = description;
        img.className = 'weather-icon';

        return img;
    }

    getWeatherIconUrl(iconCode) {
        return `${this.iconUrl}${iconCode}@4x.png`;
    }

}

document.addEventListener('DOMContentLoaded', () => {
    const weatherClient = new WeatherClient(API_KEY);
    console.log('WeatherClient initialized:', weatherClient);
});
