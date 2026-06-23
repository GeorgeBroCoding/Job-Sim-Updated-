export type TimeOfDay = "dawn" | "day" | "dusk" | "night";
export type WeatherType = "clear" | "rain" | "snow" | "fog" | "storm";
export type HolidaySeason = "none" | "winter" | "autumn" | "spooky" | "spring";

export interface SceneConditions {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  holiday: HolidaySeason;
}

export function getHolidaySeason(): HolidaySeason {
  const m = new Date().getMonth();
  if (m === 9) return "spooky";
  if (m === 10 || m === 11 || m === 0) return "winter";
  if (m === 2 || m === 3) return "spring";
  if (m === 7 || m === 8) return "autumn";
  return "none";
}

export function rollSceneConditions(isIndoor: boolean): SceneConditions {
  const r = Math.random();
  const timeOfDay: TimeOfDay = r < 0.2 ? "dawn" : r < 0.6 ? "day" : r < 0.85 ? "dusk" : "night";
  let weather: WeatherType = "clear";
  if (!isIndoor) {
    const w = Math.random();
    if (w > 0.4 && w < 0.55) weather = "rain";
    else if (w >= 0.55 && w < 0.65) weather = "snow";
    else if (w >= 0.65 && w < 0.75) weather = "fog";
    else if (w >= 0.75 && w < 0.80) weather = "storm";
  }
  return { timeOfDay, weather, holiday: getHolidaySeason() };
}
