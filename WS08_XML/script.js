// Store your OpenWeatherMap API key. Never commit your real key to GitHub.
const apiKey = "YOUR_API_KEY";

// Find the HTML elements we need.
const weatherdata = document.querySelector("#weatherdata");
const citySelect = document.querySelector("#city");
const searchInput = document.querySelector("#citysearch");

// Check the page language (<html lang="...">) for error messages.
const isEnglish = document.documentElement.lang.startsWith("en");


// Fetch and display the weather for the given city.
// async allows us to use await inside the function.
async function fetchWeather(city) {

    // Display a loading message.
    weatherdata.textContent = isEnglish
        ? "Loading weather data..."
        : "Haetaan säätietoja...";

    // Try to fetch and process the weather data.
    try {

        // Send a GET request to the weather API and wait for the response.
        // q selects the city (encodeURIComponent handles spaces, e.g. New York).
        // units=metric gives the temperature in Celsius.
        // mode=xml requests the data in XML format.
        // ${apiKey} inserts our API key into the URL.
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&mode=xml&appid=${apiKey}`
        );

        // Check whether the API returned a successful HTTP status.
        if (!response.ok) {
            // Create an error and jump to the catch block.
            throw new Error(`HTTP error: ${response.status}`);
        }

        // Read the response body as text and wait until it is ready.
        const xmlText = await response.text();

        // Log the raw XML so it can be inspected in the developer tools.
        console.log(xmlText);

        // Parse the XML text into a document we can search.
                const xml = new DOMParser().parseFromString(xmlText, "application/xml");

        // Read the values from the XML attributes.
        const name = xml.querySelector("city").getAttribute("name");
        const temperature = xml.querySelector("temperature").getAttribute("value");
        const clouds = xml.querySelector("clouds").getAttribute("name");
        const humidity = xml.querySelector("humidity").getAttribute("value");

        // Display the data in the div.
        weatherdata.textContent =
            `${name}: lämpötila ${temperature} °C, pilvisyys: ${clouds}, ilmankosteus ${humidity} %`;

    // Handle errors from the request or the code above.
    } catch (error) {
        console.error(error);
        weatherdata.textContent = "Säätietojen haku epäonnistui: " + error.message;
    }
}

// Fetch button
document.querySelector("#fetchWeather").addEventListener("click", function () {
    fetchWeather(citySelect.value);
});

// City dropdown
citySelect.addEventListener("change", function () {
    fetchWeather(citySelect.value);
});

// Search field
document.querySelector("#search").addEventListener("click", function () {
    const city = searchInput.value.trim();

    if (city) {
        fetchWeather(city);
    }
});