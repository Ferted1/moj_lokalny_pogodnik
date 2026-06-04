import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as Location from "expo-location";

function WeatherTile({ label, value, unit, hint }) {
  return (
    <View style={styles.weatherTile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue}>
        {value ?? "—"} {value !== null && value !== undefined ? unit : ""}
      </Text>
      <Text style={styles.tileHint}>{hint}</Text>
    </View>
  );
}

function ForecastRow({ time, temperature, rainChance, rain }) {
  const hour = new Date(time).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <View style={styles.forecastRow}>
      <View>
        <Text style={styles.forecastHour}>{hour}</Text>
        <Text style={styles.forecastCaption}>najbliższa prognoza</Text>
      </View>

      <View style={styles.forecastDetails}>
        <Text style={styles.forecastTemperature}>{temperature}°C</Text>
        <Text style={styles.forecastRain}>
          {rainChance}% szans na opad • {rain} mm
        </Text>
      </View>
    </View>
  );
}

function createForecastUrl(latitude, longitude) {
  return (
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    "&current=temperature_2m,wind_speed_10m,precipitation" +
    "&hourly=temperature_2m,precipitation_probability,precipitation" +
    "&forecast_days=2"
  );
}

function createPersonalWeatherTip(currentWeather) {
  if (!currentWeather) {
    return "Gdy pojawią się dane, aplikacja przygotuje krótką wskazówkę pogodową.";
  }

  const temperature = currentWeather.temperature_2m;
  const wind = currentWeather.wind_speed_10m;
  const precipitation = currentWeather.precipitation;

  if (precipitation > 0) {
    return "Pada albo właśnie zaczyna padać. Parasolka lub kaptur mogą dzisiaj uratować wyjście.";
  }

  if (wind >= 35) {
    return "Wiatr jest mocny. Lepiej zaplanować trasę tak, żeby unikać otwartych przestrzeni.";
  }

  if (temperature >= 26) {
    return "Jest ciepło. Woda, okulary przeciwsłoneczne i lżejsza trasa będą dobrym wyborem.";
  }

  if (temperature <= 5) {
    return "Jest chłodno. Przed wyjściem warto dołożyć cieplejszą warstwę ubrania.";
  }

  return "Pogoda wygląda spokojnie. To dobry moment na szybkie wyjście lub spacer.";
}

export default function App() {
  const [coordinates, setCoordinates] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState("unknown");
  const [isLoading, setIsLoading] = useState(false);
  const [problemMessage, setProblemMessage] = useState("");
  const [lastRefresh, setLastRefresh] = useState(null);

  async function refreshWeather() {
    try {
      setIsLoading(true);
      setProblemMessage("");

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setPermissionStatus("denied");
        setProblemMessage(
          "Nie mam dostępu do lokalizacji. Bez niej nie mogę sprawdzić pogody dla Twojego miejsca."
        );
        return;
      }

      setPermissionStatus("granted");

      const phonePosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      const { latitude, longitude } = phonePosition.coords;
      setCoordinates({ latitude, longitude });

      const apiResponse = await fetch(createForecastUrl(latitude, longitude));

      if (!apiResponse.ok) {
        throw new Error(`Serwer pogodowy zwrócił błąd: ${apiResponse.status}`);
      }

      const apiData = await apiResponse.json();

      if (!apiData.current || !apiData.hourly || !apiData.hourly.time) {
        throw new Error("Dane pogodowe są niekompletne. Spróbuj ponownie później.");
      }

      setWeatherData(apiData);
      setLastRefresh(new Date());
    } catch (error) {
      setProblemMessage(error.message || "Nie udało się pobrać danych pogodowych.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refreshWeather();
  }, []);

  const forecastFor24Hours = useMemo(() => {
    if (!weatherData?.hourly?.time) {
      return [];
    }

    return weatherData.hourly.time.slice(0, 24).map((time, index) => ({
      id: `${time}-${index}`,
      time,
      temperature: weatherData.hourly.temperature_2m[index],
      rainChance: weatherData.hourly.precipitation_probability[index],
      rain: weatherData.hourly.precipitation[index]
    }));
  }, [weatherData]);

  const currentWeather = weatherData?.current;
  const weatherTip = createPersonalWeatherTip(currentWeather);

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={forecastFor24Hours}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              <Text style={styles.kicker}>miniaplikacja pogodowa</Text>
              <Text style={styles.title}>Mój lokalny pogodnik</Text>
              <Text style={styles.subtitle}>
                Szybki podgląd warunków w miejscu, w którym właśnie jesteś.
                Aplikacja używa GPS telefonu i danych Open-Meteo.
              </Text>
            </View>

            {isLoading && (
              <View style={styles.statusCard}>
                <ActivityIndicator size="large" />
                <Text style={styles.statusText}>Sprawdzam lokalizację i pobieram pogodę...</Text>
              </View>
            )}

            {problemMessage.length > 0 && (
              <View style={styles.problemCard}>
                <Text style={styles.problemTitle}>Nie udało się pobrać danych</Text>
                <Text style={styles.problemText}>{problemMessage}</Text>
              </View>
            )}

            {permissionStatus === "denied" && (
              <View style={styles.permissionCard}>
                <Text style={styles.permissionText}>
                  W ustawieniach urządzenia możesz ponownie włączyć dostęp do lokalizacji dla tej aplikacji.
                </Text>
              </View>
            )}

            {coordinates && (
              <View style={styles.coordinatesCard}>
                <Text style={styles.sectionTitle}>Twoja pozycja</Text>
                <Text style={styles.coordinatesText}>
                  GPS: {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}
                </Text>
              </View>
            )}

            {currentWeather && (
              <View style={styles.currentCard}>
                <Text style={styles.sectionTitle}>Warunki teraz</Text>

                <View style={styles.tilesWrapper}>
                  <WeatherTile
                    label="Temperatura"
                    value={currentWeather.temperature_2m}
                    unit="°C"
                    hint="odczyt aktualny"
                  />
                  <WeatherTile
                    label="Wiatr"
                    value={currentWeather.wind_speed_10m}
                    unit="km/h"
                    hint="prędkość przy ziemi"
                  />
                  <WeatherTile
                    label="Opad"
                    value={currentWeather.precipitation}
                    unit="mm"
                    hint="bieżący pomiar"
                  />
                </View>

                <View style={styles.tipCard}>
                  <Text style={styles.tipLabel}>Wskazówka przed wyjściem</Text>
                  <Text style={styles.tipText}>{weatherTip}</Text>
                </View>

                {lastRefresh && (
                  <Text style={styles.refreshTime}>
                    Ostatnie odświeżenie:{" "}
                    {lastRefresh.toLocaleTimeString("pl-PL", {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </Text>
                )}
              </View>
            )}

            <Pressable
              onPress={refreshWeather}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.refreshButton,
                pressed && styles.refreshButtonPressed,
                isLoading && styles.refreshButtonDisabled
              ]}
            >
              <Text style={styles.refreshButtonText}>
                {isLoading ? "Odświeżanie..." : "Sprawdź pogodę ponownie"}
              </Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Najbliższe 24 godziny</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ForecastRow
            time={item.time}
            temperature={item.temperature}
            rainChance={item.rainChance}
            rain={item.rain}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.emptyText}>
              Prognoza nie jest jeszcze dostępna. Odśwież dane albo sprawdź uprawnienia lokalizacji.
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8f3ea"
  },
  content: {
    padding: 20,
    paddingBottom: 36
  },
  hero: {
    backgroundColor: "#263a29",
    borderRadius: 28,
    padding: 22,
    marginBottom: 18
  },
  kicker: {
    color: "#c8d8a8",
    textTransform: "uppercase",
    letterSpacing: 1.4,
    fontWeight: "800",
    fontSize: 12,
    marginBottom: 8
  },
  title: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "900"
  },
  subtitle: {
    color: "#e6eadf",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10
  },
  statusCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#eadfcd"
  },
  statusText: {
    marginTop: 10,
    color: "#53604e",
    fontWeight: "700"
  },
  problemCard: {
    backgroundColor: "#ffe3df",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  problemTitle: {
    color: "#9d2a1e",
    fontWeight: "900",
    marginBottom: 5
  },
  problemText: {
    color: "#9d2a1e",
    lineHeight: 20
  },
  permissionCard: {
    backgroundColor: "#fff0c9",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  permissionText: {
    color: "#765400",
    lineHeight: 20,
    fontWeight: "700"
  },
  coordinatesCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#eadfcd"
  },
  sectionTitle: {
    color: "#263a29",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 12
  },
  coordinatesText: {
    color: "#53604e",
    fontWeight: "800"
  },
  currentCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#eadfcd"
  },
  tilesWrapper: {
    gap: 10
  },
  weatherTile: {
    backgroundColor: "#f4efe3",
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: "#eadfcd"
  },
  tileLabel: {
    color: "#53604e",
    fontWeight: "800",
    marginBottom: 5
  },
  tileValue: {
    color: "#263a29",
    fontSize: 25,
    fontWeight: "900"
  },
  tileHint: {
    color: "#7a8373",
    marginTop: 4,
    fontWeight: "600"
  },
  tipCard: {
    marginTop: 14,
    backgroundColor: "#eaf2d7",
    borderRadius: 18,
    padding: 15
  },
  tipLabel: {
    color: "#365314",
    fontWeight: "900",
    marginBottom: 5
  },
  tipText: {
    color: "#365314",
    lineHeight: 20,
    fontWeight: "600"
  },
  refreshTime: {
    color: "#7a8373",
    fontWeight: "700",
    marginTop: 12
  },
  refreshButton: {
    backgroundColor: "#d97706",
    paddingVertical: 15,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 18
  },
  refreshButtonPressed: {
    opacity: 0.82
  },
  refreshButtonDisabled: {
    opacity: 0.6
  },
  refreshButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "900"
  },
  forecastRow: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eadfcd",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14
  },
  forecastHour: {
    color: "#263a29",
    fontSize: 18,
    fontWeight: "900"
  },
  forecastCaption: {
    color: "#7a8373",
    marginTop: 3,
    fontWeight: "600"
  },
  forecastDetails: {
    alignItems: "flex-end",
    flex: 1
  },
  forecastTemperature: {
    color: "#d97706",
    fontSize: 21,
    fontWeight: "900"
  },
  forecastRain: {
    color: "#53604e",
    marginTop: 4,
    textAlign: "right",
    fontWeight: "600"
  },
  emptyText: {
    color: "#53604e",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 18,
    fontWeight: "600"
  }
});
