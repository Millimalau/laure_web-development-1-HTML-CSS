// Työpaja 7 – JSON ja AJAX

// ---------- Harjoitus 1: JSONin perusteet ----------

var text = '{ "employees" : [' +
    '{ "firstName":"John" , "lastName":"Doe" },' +
    '{ "firstName":"Anna" , "lastName":"Smith" },' +
    '{ "firstName":"Peter" , "lastName":"Jones" } ]}';

var data = JSON.parse(text);

function showNames() {
    var names = data.employees.map(function (person) {
        return person.firstName + " " + person.lastName;
    });
    document.getElementById("jsondata").innerHTML = names.join("<br>");
}

function showAll() {
    var output = "";
    for (var i = 0; i < data.employees.length; i++) {
        var person = data.employees[i];
        output += "<p><strong>Työntekijä " + (i + 1) + "</strong><br>";
        for (var key in person) {
            output += key + ": " + person[key] + "<br>";
        }
        output += "</p>";
    }
    document.getElementById("jsondata").innerHTML = output;
}

// ---------- Yhteinen AJAX-funktio ----------

function ajaxGet(url, targetId, onSuccess) {
    var target = document.getElementById(targetId);
    var xhr = new XMLHttpRequest();

    xhr.onload = function () {
        if (xhr.status === 200) {
            onSuccess(xhr.responseText, target);
        } else if (xhr.status === 404) {
            target.textContent = "Tietoja ei löytynyt. Tarkista hakusana.";
        } else if (xhr.status === 401) {
            target.textContent = "API-avain puuttuu tai on virheellinen.";
        } else {
            target.textContent = "Virhe haussa: " + xhr.status;
        }
    };

    xhr.onerror = function () {
        target.textContent = "Verkkovirhe. Tarkista internetyhteys.";
    };

    target.textContent = "Ladataan...";
    xhr.open("GET", url);
    xhr.send();
}

// Estää haetun datan tulkitsemisen HTML-koodiksi
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ---------- Harjoitus 2: JSON verkosta ----------

var MOVIE_URL = "https://www.omdbapi.com/?s=star+wars&apikey=cbbc6750";

function loadRaw() {
    ajaxGet(MOVIE_URL, "rawdata", function (response, target) {
        target.textContent = response;
    });
}

function loadParsed() {
    ajaxGet(MOVIE_URL, "rawdata", function (response, target) {
        var result = JSON.parse(response);

        if (result.Response === "False") {
            target.textContent = "Virhe: " + result.Error;
            return;
        }

        var table = "<table><tr><th>Kuva</th><th>Nimi</th><th>Vuosi</th><th>Tyyppi</th><th>IMDb ID</th></tr>";

        result.Search.forEach(function (movie) {
            var image = movie.Poster !== "N/A"
                ? '<img src="' + escapeHtml(movie.Poster) + '" alt="' + escapeHtml(movie.Title) + '" width="100">'
                : "Ei kuvaa";

            table += "<tr><td>" + image + "</td>" +
                "<td>" + escapeHtml(movie.Title) + "</td>" +
                "<td>" + escapeHtml(movie.Year) + "</td>" +
                "<td>" + escapeHtml(movie.Type) + "</td>" +
                "<td>" + escapeHtml(movie.imdbID) + "</td></tr>";
        });

        target.innerHTML = table + "</table>";
    });
}

// ---------- Harjoitus 3: OpenWeatherMap ----------

var API_KEY = "YOUR_API_KEY"; // lisää oma avaimesi tähän

function weatherUrl(city) {
    return "https://api.openweathermap.org/data/2.5/weather?q=" +
        encodeURIComponent(city) +
        "&units=metric&lang=fi&appid=" + API_KEY;
}

// Raakadata valitusta kaupungista
function getRawWeather() {
    var city = document.getElementById("city").value;
    ajaxGet(weatherUrl(city), "weatherdata", function (response, target) {
        target.textContent = response;
    });
}

// Parsittu data
function getWeather(city) {
    ajaxGet(weatherUrl(city), "weatherdata", function (response, target) {
        var weather = JSON.parse(response);

        target.innerHTML =
            "<h3>" + escapeHtml(weather.name) + ", " + escapeHtml(weather.sys.country) + "</h3>" +
            '<img src="https://openweathermap.org/img/wn/' + escapeHtml(weather.weather[0].icon) + '@2x.png" alt="">' +
            "<p>Sää: " + escapeHtml(weather.weather[0].description) + "<br>" +
            "Lämpötila: " + weather.main.temp + " °C<br>" +
            "Pilvisyys: " + weather.clouds.all + " %<br>" +
            "Ilmankosteus: " + weather.main.humidity + " %</p>";
    });
}

function searchWeather() {
    var city = document.getElementById("citysearch").value.trim();

    if (city === "") {
        document.getElementById("weatherdata").textContent = "Kirjoita ensin kaupungin nimi.";
        return;
    }
    getWeather(city);
}

// Haku toimii myös Enter-näppäimellä
document.getElementById("citysearch").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});