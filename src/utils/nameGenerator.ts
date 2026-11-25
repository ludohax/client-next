
export const generateRandomName = (minLength = 8, maxLength = 12) => {
    // Define consonants and vowels for more natural-sounding names
    const consonants = 'bcdfghjklmnpqrstvwxyz';
    const vowels = 'aeiou';
    const capitalLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    // Determine random length between min and max
    const nameLength = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;

    let name = capitalLetters.charAt(Math.floor(Math.random() * capitalLetters.length)); // Start with capital letter

    // Generate the rest of the name alternating between consonants and vowels
    for (let i = 1; i < nameLength; i++) {
        if (i % 2 === 1) {
            // Add a vowel
            name += vowels.charAt(Math.floor(Math.random() * vowels.length));
        } else {
            // Add a consonant
            name += consonants.charAt(Math.floor(Math.random() * consonants.length));
        }
    }

    return name;
};

/**
 * Generates a full name with first and last name
 */
export const generateRandomFullName = () => {
    const firstName = "Guest"; // Fix first name as "Guest"
    const lastName = generateRandomName(4, 8); // Generate random last name

    return `${firstName} ${lastName}`;
};