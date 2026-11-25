

const randomFromArray = <T>(arr: T[] = []) => {
    return arr[Math.floor(Math.random() * arr.length)];
}

const sumArray = (arr: number[] = []) => {
    return arr.reduce((acc, cur) => acc + cur, 0);
}

const averageArray = (arr: number[] = []) => {
    return sumArray(arr) / arr.length;
}

const maxArray = (arr: number[] = []) => {
    return Math.max(...arr);
}

const minArray = (arr: number[] = []) => {
    return Math.min(...arr);
}

const shuffleArray = <T>(arr: T[] = []) => {
    return arr.sort(() => Math.random() - 0.5);
}

const randomBetween = (min = 0, max = 0) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

const delay = (ttl = 0) => new Promise((resolve) => setTimeout(resolve, ttl));

const appendZero = (number: number) => {
    return number < 10 ? '0' + number : number;
};

const isEmail = (email: string) => {
    const regeX = /[a-z0-9._%+-]+@[a-z0-9-]+[.]+[a-z]{2,5}$/;
    return !regeX.test(email);
};

const getFirstCapital = (string = '') => {
    const strings = string.split(' ');
    const map = [];
    for (const str of strings) {
        if (str == '') continue;
        map.push(str[0].toUpperCase() + str.substring(1));
    }
    return map.join(' ');
};

const appendSuffix = (string = '', length = 10, suffix = '..') => {
    return string.length > length ? string.substring(0, length) + suffix : string;
};

const appendMoneySymbolFront = (amount: string | number, symbol = '₹') => {
    return symbol + amount;
};

const milliSecondsToMinute = (seconds: number) => {
    const minutes = Math.floor(seconds / 60000);
    const remainingSeconds = Math.floor((seconds % 60000) / 1000);
    return appendZero(minutes) + ':' + appendZero(remainingSeconds);
}

const secondsToMinute = (seconds: number) => {
    return appendZero(Math.floor(seconds / 60)) + ':' + appendZero(Math.floor(seconds % 60));
}

const appendMoneySymbolBack = (amount: string | number, symbol = '₹') => {
    return amount + symbol;
};

const formatCurrency = (amount = 0) => {
    if (amount >= 1000000000) {
        return (amount / 1000000000).toFixed(1) + 'B';
    } else if (amount >= 1000000) {
        return (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
        return (amount / 1000).toFixed(1) + 'K';
    } else {
        return amount;
    }
};


export default { randomFromArray, sumArray, averageArray, maxArray, minArray, shuffleArray, randomBetween, delay, appendZero, isEmail, getFirstCapital, appendSuffix, appendMoneySymbolFront, milliSecondsToMinute, secondsToMinute, appendMoneySymbolBack, formatCurrency };