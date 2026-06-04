# Mój lokalny pogodnik

## Wybrane ćwiczenie

Projekt rozwija ćwiczenie **4.1 Pogoda „tu i teraz” na podstawie lokalizacji telefonu**.

## Cel aplikacji

Celem aplikacji jest szybkie sprawdzenie warunków pogodowych w miejscu, w którym aktualnie znajduje się użytkownik. Aplikacja ma pomagać przed wyjściem z domu, na uczelnię, spacer albo krótką trasę po mieście.

Projekt nie jest tylko prostym odczytem temperatury. Oprócz danych liczbowych aplikacja pokazuje krótką wskazówkę, np. czy warto zabrać parasol, cieplejszą warstwę ubrania albo wodę.

## Dane z urządzenia

Aplikacja wykorzystuje dane GPS z telefonu:

- szerokość geograficzną,
- długość geograficzną.

Dostęp do lokalizacji realizowany jest przez bibliotekę `expo-location`. Przed pobraniem współrzędnych aplikacja prosi użytkownika o zgodę. Jeśli użytkownik odmówi, aplikacja pokazuje komunikat wyjaśniający problem.

## Wykorzystane biblioteki i API

### Biblioteki

- `react`
- `react-native`
- `expo`
- `expo-location`

### Publiczne API

Aplikacja korzysta z publicznego API pogodowego **Open-Meteo Forecast API**.

API zwraca między innymi:

- aktualną temperaturę,
- prędkość wiatru,
- aktualny opad,
- prognozę godzinową,
- prawdopodobieństwo opadu.

Przykładowy schemat zapytania:

```txt
https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,wind_speed_10m,precipitation&hourly=temperature_2m,precipitation_probability,precipitation&forecast_days=2
```

## Przepływ danych w aplikacji

1. Po uruchomieniu aplikacji wywoływana jest funkcja `refreshWeather()`.
2. Aplikacja prosi o zgodę na dostęp do lokalizacji.
3. Po uzyskaniu zgody pobierane są współrzędne GPS telefonu.
4. Współrzędne są zapisywane w stanie `coordinates`.
5. Na podstawie współrzędnych budowany jest adres zapytania do Open-Meteo.
6. Aplikacja pobiera dane pogodowe przez `fetch`.
7. Dane z API trafiają do stanu `weatherData`.
8. Aktualne warunki są prezentowane w kafelkach.
9. Dane godzinowe są przetwarzane do listy 24 rekordów i renderowane przez `FlatList`.
10. Na podstawie aktualnej temperatury, wiatru i opadu generowana jest krótka wskazówka pogodowa.

## Obsługa błędów i odmowy uprawnień

Aplikacja obsługuje następujące sytuacje:

- odmowa dostępu do lokalizacji,
- brak możliwości pobrania pozycji GPS,
- błąd odpowiedzi z API,
- brak kompletnych danych pogodowych,
- brak danych do wyświetlenia w prognozie godzinowej.

## Własne rozszerzenia

Projekt zawiera kilka rozszerzeń ponad minimum:

- ręczne odświeżanie danych pogodowych,
- indywidualny wygląd aplikacji w ciepłej, zielono-piaskowej kolorystyce,
- prognoza na najbliższe 24 godziny,
- wskazówka pogodowa przed wyjściem,
- wyświetlenie godziny ostatniego odświeżenia,
- osobne komponenty `WeatherTile` i `ForecastRow`.

## Ograniczenia i problemy

- Na komputerze lub w przeglądarce lokalizacja może być mniej dokładna niż na telefonie.
- Użytkownik musi wyrazić zgodę na dostęp do lokalizacji.
- Aplikacja wymaga połączenia z internetem, ponieważ dane pogodowe pochodzą z zewnętrznego API.
- Dane pogodowe zależą od dostępności usługi Open-Meteo.
- Aplikacja nie zapisuje jeszcze ostatniego wyniku w pamięci trwałej urządzenia.

## Jak uruchomić projekt

```bash
npm install
npm start
```

Projekt można uruchomić w Expo albo w CodeSandbox jako projekt **React Native with Expo**
