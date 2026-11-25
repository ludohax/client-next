import type { Challenge } from '@/lib/models';
import type { CommissionSchedule } from '@/lib/models';
import Resizer from 'react-image-file-resizer';
import { handleUpdate } from './handleUpdate';

import { API_URL, RUNNING_GAMES_URL } from '@/lib/services';
export {
  API_URL,
  WS_ENDPOINT,
  RUNNING_GAMES_URL,
  IS_DEV,
  IS_PROD,
} from '@/lib/services';

export const segments = [
  '0',
  '1',
  '2',
  '5',
  '10',
  '15',
  '20',
  '25',
  '50',
  '75',
  '100',
  '250',
  '500',
  '750',
  '1000',
];
export const segColors = [
  '#55efc4',
  '#74b9ff',
  '#fab1a0',
  '#6c5ce7',
  '#ff7675',
  '#fdcb6e',
  '#0984e3',
  '#00b894',
  '#b2bec3',
  '#815CD1',
  '#d63031',
  '#e84393',
  '#ffeaa7',
  '#00cec9',
  '#FF9000',
];

function format(
  diff: number,
  divisor: number,
  unit: string,
  past: string,
  future: string,
  isInTheFuture: boolean,
) {
  var val = Math.round(Math.abs(diff) / divisor);
  if (isInTheFuture) return val <= 1 ? future : 'in ' + val + ' ' + unit + 's';
  return val <= 1 ? past : val + ' ' + unit + 's ago';
}
const units = [
  {
    max: 2760000,
    value: 60000,
    name: 'minute',
    past: 'a minute ago',
    future: 'in a minute',
  },
  {
    max: 72000000,
    value: 3600000,
    name: 'hour',
    past: 'an hour ago',
    future: 'in an hour',
  },
  {
    max: 518400000,
    value: 86400000,
    name: 'day',
    past: 'yesterday',
    future: 'tomorrow',
  },
  {
    max: 2419200000,
    value: 604800000,
    name: 'week',
    past: 'last week',
    future: 'in a week',
  },
  {
    max: 28512000000,
    value: 2592000000,
    name: 'month',
    past: 'last month',
    future: 'in a month',
  },
];

export function ago(date: { getTime: () => number }, max: string) {
  var diff = Date.now() - date.getTime();
  if (Math.abs(diff) < 60000) return 'just now';
  for (var i = 0; i < units.length; i++) {
    if (Math.abs(diff) < units[i].max || (max && units[i].name === max)) {
      return format(
        diff,
        units[i].value,
        units[i].name,
        units[i].past,
        units[i].future,
        diff < 0,
      );
    }
  }
  return format(diff, 31536000000, 'year', 'last year', 'in a year', diff < 0);
}

export function clearLocalStorage() {
  const browserId = localStorage.getItem('browserId') || '';
  localStorage.clear();
  localStorage.setItem('browserId', browserId);
}

export function assertSession({
  isValidSession,
}: {
  isValidSession?: boolean;
}) {
  if (isValidSession === false) {
    clearLocalStorage();
    window.location.href = '/login';
    return alert('Session expired, please login again.');
  }
}

function toFixed(num: number, fixed: number) {
  var re = new RegExp('^-?\\d+(?:.\\d{0,' + (fixed || -1) + '})?');
  return num?.toString()?.match(re)?.[0];
}
export function padNumbers(...args: number[]) {
  const number = toFixed(
    args.reduce((acc, number) => {
      acc += Number(number);
      return acc;
    }, 0),
    2,
  );
  return number && Number.isFinite(Number(number)) ? number : '-';
}

export function getHeader() {
  const header = getAuthHeaders();
  header.append('Content-Type', 'application/json');
  return header;
}

export function getAuthHeaders() {
  const header = new Headers();
  const id = localStorage.getItem('id');
  const key = localStorage.getItem('key');
  const phone = localStorage.getItem('userPhone');
  if (id && key) {
    header.append('id', id);
    header.append('key', key);
  }
  if (phone) header.append('user-phone', phone);
  return header;
}

export const publicVapidKey =
  'BJ8sWnq_Zr232YSRo_qo02gKEzmt3nI0hOkVJHHxT2C59exgfTeaqpOTRHzSnoeFQSbIWvJKBKcjSRdajzx8Qs4';

export const convertQueryToObject = (url: string) => {
  const arr = url.slice(1).split(/&|=/);
  const params: Record<string, string> = {};
  for (let i = 0; i < arr.length; i += 2) {
    const key = arr[i],
      value = arr[i + 1];
    params[key] = value;
  }
  return params;
};

export const getDateMonth = (date: string | number | Date) => {
  const dateArr = new Date(date).toDateString().split(' ');
  return dateArr[2] + ' ' + dateArr[1];
};
export const getTime12H = (date: string | number | Date) => {
  const d = new Date(date);
  let hours = d.getHours();
  let minutes = d.getMinutes();
  let ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minuteText = String(minutes).padStart(2, '0');
  let strTime = hours + ':' + minuteText + ' ' + ampm;
  return strTime;
};
export const mongoIdRegex = /^(?=[a-f\d]{24}$)(\d+[a-f]|[a-f]+\d)/i;
export const getHistoryBadgeBG = (status: string) => {
  let bg;
  switch (status) {
    case 'SUCCESS':
      bg = 'success';
      break;
    case 'processing':
      bg = 'warning';
      break;
    case 'PENDING':
      bg = 'secondary';
      break;
    case 'ERROR':
    case 'REVERSED':
      bg = 'danger';
      break;
    default:
      bg = 'secondary';
  }
  return bg;
};

export const getWithdrawalStatus = ({
  withdrawalStatus,
  extra,
  modifyPending,
}: {
  withdrawalStatus: string;
  extra?: unknown;
  modifyPending?: boolean;
}) => {
  if (withdrawalStatus === 'ERROR') {
    if (extra === 'REVERSED') return 'REVERSED';
    return 'FAILED';
  }
  if (modifyPending && withdrawalStatus === 'PENDING') {
    return 'Pending From Bank';
  }
  return withdrawalStatus;
};

export const getHistoryAmountSign = (historyType: string) => {
  switch (historyType) {
    case 'sell':
    case 'lose':
    case 'penalty':
    case 'dispute':
    case 'debit':
      return '(-)';
    case 'win':
    case 'refer':
    case 'buy':
    case 'credit':
      return '(+)';
    default:
      return '';
  }
};

export const getLastEightDigitsFromStr = (str: string) => {
  return str?.slice(-8)?.toUpperCase();
};

const copyFallback = (text: string) => {
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    document.execCommand('copy');

    document.body.removeChild(textArea);
  } catch (err) {
    //
  }
};

export const copyToClipboard = async (str: string | undefined) => {
  if (str === undefined) return;
  if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(str);
    } catch (err) {
      copyFallback(str);
    }
  } else {
    copyFallback(str);
  }
};

export const resizeImgFile = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    Resizer.imageFileResizer(
      file,
      500,
      700,
      'JPEG',
      100,
      0,
      (uri) => {
        if (typeof uri !== 'string') {
          reject(new Error('Could not read image'));
          return;
        }
        const type = uri.split(';')[0]?.split('/')[1];
        if (!['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'].includes(type)) {
          reject('Invalid file type, please upload an image');
        } else {
          resolve(uri);
        }
      },
      'base64',
    );
  });

export const subscribePush = async () => {
  try {
    if (!localStorage.getItem('id')) {
      assertSession({
        isValidSession: false,
      });
      return;
    }
  } catch (e) {
    console.log('notification permission error', e);
  }
};

export const getCountdownTime = (availableAfter: string | number | Date) => {
  const availableTime = new Date(availableAfter);
  const currentTime = new Date();
  const timeDiff = availableTime.getTime() - currentTime.getTime();

  if (timeDiff <= 0) {
    return { countdown: '', isPlayable: true };
  }

  const hours = Math.floor(timeDiff / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

  const formattedTime = [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    seconds.toString().padStart(2, '0'),
  ].join(':');

  return { countdown: formattedTime, isPlayable: false };
};

export function getButtonState(
  isInstalled: boolean,
  isReady: boolean,
  isSupported: boolean,
) {
  if (isInstalled === true) {
    return true;
  }
  if (isReady && isSupported) {
    return isInstalled;
  }
  return !isReady;
}

export async function fetchFreeRunningGames() {
  try {
    const res = await fetch(`${API_URL}/user/freemode-details`, {
      method: 'GET',
      headers: getHeader(),
    });
    const data = await res.json();
    return data;
  } catch (error) {
    console.error(error);
  }
}

export async function fetchRunningGames(
  setMyRunningChallenges: React.Dispatch<React.SetStateAction<Challenge[]>>,
  commissionData: CommissionSchedule | null,
) {
  try {
    const res = await fetch(RUNNING_GAMES_URL, {
      mode: 'cors',
      headers: getHeader(),
    });
    const data = await res.json();
    const currentUser = { _id: data.userId };
    handleUpdate({
      ...data,
      currentUser,
      setMyRunningChallenges,
      setRunningChallenges: () => {},
      setPlayableChallenges: () => {},
      setMyChallenges: () => {},
      commissionData,
    });
  } catch (err) {
    console.error(err);
  }
}

// Calculate remaining time in seconds from a given time
export const checkRemainingTime = (time: string | number | Date) => {
  const targetDate = new Date(time);
  const currentDate = new Date();
  const remainingTime = targetDate.getTime() - currentDate.getTime();
  return Math.max(0, Math.floor(remainingTime / 1000));
};

// Convert total seconds to a formatted time string (e.g., "2d5h30m15s")
export const secondsToTimeString = (totalSeconds: number) => {
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let result = '';

  if (days > 0) result += `${days}d`;
  if (hours > 0) result += `${hours}h`;
  if (minutes > 0) result += `${minutes}m`;

  if (seconds > 0 || result !== '') result += `${seconds}s`;
  else result = '0s';

  return result;
};

// Decrease the time string by 1 second
export const decreaseTime = (timeString: string) => {
  const regex = /(\d+)([dhms])/g;
  let totalSeconds = 0;
  let match;

  while ((match = regex.exec(timeString)) !== null) {
    const value = parseInt(match[1]);
    const unit = match[2];
    switch (unit) {
      case 'd':
        totalSeconds += value * 24 * 3600;
        break;
      case 'h':
        totalSeconds += value * 3600;
        break;
      case 'm':
        totalSeconds += value * 60;
        break;
      case 's':
        totalSeconds += value;
        break;
    }
  }

  totalSeconds = Math.max(0, totalSeconds - 1);
  return secondsToTimeString(totalSeconds);
};
