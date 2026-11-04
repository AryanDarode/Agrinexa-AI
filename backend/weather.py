import os
import requests
from dotenv import load_dotenv

load_dotenv()

# Common alias mapping for OpenWeatherMap city lookup
WEATHER_CITY_ALIASES = {
    "ahilyanagar": "Ahmednagar",
    "chhatrapati sambhajinagar": "Aurangabad",
    "sambhajinagar": "Aurangabad",
    "dharashiv": "Osmanabad",
    "beed": "Bid"
}

def get_weather(city=None, lat=None, lon=None):
    api_key = os.getenv("OPENWEATHER_API_KEY")
    if not api_key:
        return None

    url = "https://api.openweathermap.org/data/2.5/weather"

    # Prioritize precise coordinates if available
    if lat is not None and lon is not None:
        params = {
            "lat": float(lat),
            "lon": float(lon),
            "appid": api_key,
            "units": "metric"
        }
    elif city:
        clean_city = str(city).strip()
        # If city has state suffix (e.g. "Pune, Maharashtra"), use first part
        if "," in clean_city:
            clean_city = clean_city.split(",")[0].strip()

        lookup_city = WEATHER_CITY_ALIASES.get(clean_city.lower(), clean_city)
        params = {
            "q": f"{lookup_city},IN",
            "appid": api_key,
            "units": "metric"
        }
    else:
        return None

    try:
        response = requests.get(url, params=params, timeout=8)
        if response.status_code != 200:
            # Fallback if with ',IN' it failed, try raw query
            if city and "q" in params and params["q"].endswith(",IN"):
                params["q"] = clean_city
                fallback_res = requests.get(url, params=params, timeout=8)
                if fallback_res.status_code == 200:
                    response = fallback_res
                else:
                    return None
            else:
                return None

        data = response.json()
        coords = data.get("coord", {})

        weather_data = {
            "Location": data.get("name") or city or "Farm Location",
            "Latitude": coords.get("lat", lat),
            "Longitude": coords.get("lon", lon),
            "Temperature_C": data["main"]["temp"],
            "Humidity_%": data["main"]["humidity"],
            "Wind_Speed_m_s": data["wind"]["speed"],
            "Rainfall_mm": data.get("rain", {}).get("1h", 0),
            "Cloud_%": data.get("clouds", {}).get("all", 0),
            "Condition": data["weather"][0]["description"] if data.get("weather") else "Clear"
        }

        return weather_data
    except Exception as e:
        print(f"Weather fetch error: {e}")
        return None