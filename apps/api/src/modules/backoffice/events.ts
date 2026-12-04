export const activityEvents = [
  "menu:home", "menu:games", "menu:playground", "menu:translations", "menu:print-and-play",
  "menu:about", "menu:engineering", "menu:contact", "menu:account",
  "item:possessed", "item:potato-tomato", "item:cat-avenue", "item:city-line",
  "item:tangmo-tangmo-tangmo", "item:neko-knows",
  "play:city-line", "play:tangmo-tangmo-tangmo"
] as const
export type ActivityEvent = typeof activityEvents[number]
