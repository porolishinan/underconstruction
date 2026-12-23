const fs = require("fs");

// Read the downloaded word list
const content = fs.readFileSync("words.txt", "utf8");

// Convert the text into an array of words
const words = content
    .split(/\s+/)
    .map(word => word.trim().toLowerCase())
    .filter(word => /^[a-z]+$/.test(word));

// Remove duplicate words
const uniqueWords = [...new Set(words)];

// Convert the array into JSON
const json = JSON.stringify(uniqueWords, null, 2);

// Write the JSON data into words.json
fs.writeFileSync("words.json", json);

console.log(`Created words.json with ${uniqueWords.length} words.`);