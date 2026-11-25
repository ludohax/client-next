const environment = process.env.NEXT_PUBLIC_APP_ENV || 'DEV';
export const IS_PROD = environment === 'PROD';
export const IS_DEV = !IS_PROD;
const localHost =
  typeof window === 'undefined' ? 'localhost' : window.location.hostname;
const staging = environment === 'STAGING';
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (IS_PROD
    ? 'https://cf-api.ludoroom.com/api'
    : staging
    ? 'https://api.staging.ludoroom.com/api'
    : `http://${localHost}:5000/api`);
export const WS_ENDPOINT =
  process.env.NEXT_PUBLIC_WS_URL ||
  (IS_PROD
    ? 'https://cf-ws.ludoroom.com'
    : staging
    ? 'https://ws.staging.ludoroom.com'
    : `http://${localHost}:5300`);
export const RUNNING_GAMES_URL =
  process.env.NEXT_PUBLIC_RUNNING_GAMES_URL ||
  (IS_PROD
    ? 'https://running-games.ludoroom.com'
    : staging
    ? 'https://running-games.staging.ludoroom.com'
    : `http://${localHost}:5500`);
