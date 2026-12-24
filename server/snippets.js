const snippets = [

    // ==================== C (25) ====================
    {
        language: "C",
        code: `int factorial(int n) {
    int result = 1;

    for (int i = 2; i <= n; i++) {
        result *= i;
    }

    return result;
}`
    },
    {
        language: "C",
        code: `int isPrime(int n) {
    if (n < 2) return 0;

    for (int i = 2; i <= n / i; i++) {
        if (n % i == 0) return 0;
    }

    return 1;
}`
    },
    {
        language: "C",
        code: `void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}`
    },
    {
        language: "C",
        code: `void reverseArray(int arr[], int size) {
    int left = 0;
    int right = size - 1;

    while (left < right) {
        int temp = arr[left];
        arr[left++] = arr[right];
        arr[right--] = temp;
    }
}`
    },
    {
        language: "C",
        code: `int findMin(int arr[], int size) {
    int min = arr[0];

    for (int i = 1; i < size; i++) {
        if (arr[i] < min) {
            min = arr[i];
        }
    }

    return min;
}`
    },
    {
        language: "C",
        code: `void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}`
    },
    {
        language: "C",
        code: `int stringLength(const char *str) {
    int length = 0;

    while (str[length] != '\\0') {
        length++;
    }

    return length;
}`
    },
    {
        language: "C",
        code: `void copyString(char *dest, const char *src) {
    while ((*dest++ = *src++) != '\\0') {
    }
}`
    },
    {
        language: "C",
        code: `int countVowels(const char *str) {
    int count = 0;

    for (; *str; str++) {
        switch (*str) {
            case 'a': case 'e': case 'i': case 'o': case 'u':
            case 'A': case 'E': case 'I': case 'O': case 'U':
                count++;
        }
    }

    return count;
}`
    },
    {
        language: "C",
        code: `int fibonacci(int n) {
    int a = 0;
    int b = 1;

    for (int i = 0; i < n; i++) {
        int next = a + b;
        a = b;
        b = next;
    }

    return a;
}`
    },
    {
        language: "C",
        code: `int sumDigits(int n) {
    int sum = 0;

    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }

    return sum;
}`
    },
    {
        language: "C",
        code: `int reverseNumber(int n) {
    int reversed = 0;

    while (n != 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }

    return reversed;
}`
    },
    {
        language: "C",
        code: `#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        printf("7 x %d = %d\\n", i, 7 * i);
    }

    return 0;
}`
    },
    {
        language: "C",
        code: `#include <stdio.h>

int main(void) {
    int rows = 5;

    for (int i = 1; i <= rows; i++) {
        for (int j = 0; j < i; j++) {
            printf("*");
        }
        printf("\\n");
    }

    return 0;
}`
    },
    {
        language: "C",
        code: `struct Point {
    int x;
    int y;
};

int squaredDistance(struct Point a, struct Point b) {
    int dx = a.x - b.x;
    int dy = a.y - b.y;

    return dx * dx + dy * dy;
}`
    },
    {
        language: "C",
        code: `#include <stdlib.h>

int *createArray(int size) {
    int *arr = malloc(size * sizeof *arr);

    if (arr == NULL) return NULL;

    for (int i = 0; i < size; i++) {
        arr[i] = i * i;
    }

    return arr;
}`
    },
    {
        language: "C",
        code: `int linearSearch(const int arr[], int size, int key) {
    for (int i = 0; i < size; i++) {
        if (arr[i] == key) {
            return i;
        }
    }

    return -1;
}`
    },
    {
        language: "C",
        code: `int power(int base, int exp) {
    int result = 1;

    while (exp > 0) {
        if (exp & 1) result *= base;
        exp >>= 1;
        if (exp > 0) base *= base;
    }

    return result;
}`
    },
    {
        language: "C",
        code: `int countSetBits(unsigned int n) {
    int count = 0;

    while (n) {
        n &= n - 1;
        count++;
    }

    return count;
}`
    },
    {
        language: "C",
        code: `int isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`
    },
    {
        language: "C",
        code: `void addMatrices(int a[2][2], int b[2][2], int out[2][2]) {
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            out[i][j] = a[i][j] + b[i][j];
        }
    }
}`
    },
    {
        language: "C",
        code: `#include <stdlib.h>

struct Node {
    int value;
    struct Node *next;
};

struct Node *push(struct Node *head, int value) {
    struct Node *node = malloc(sizeof *node);

    if (node == NULL) return head;

    node->value = value;
    node->next = head;
    return node;
}`
    },
    {
        language: "C",
        code: `#include <ctype.h>

void toUpperCase(char *str) {
    while (*str) {
        *str = toupper((unsigned char)*str);
        str++;
    }
}`
    },
    {
        language: "C",
        code: `#include <stdio.h>

void writeMessage(const char *path) {
    FILE *file = fopen(path, "w");

    if (file == NULL) {
        perror("fopen");
        return;
    }

    fprintf(file, "Hello, file!\\n");
    fclose(file);
}`
    },
    {
        language: "C",
        code: `double average(const int arr[], int size) {
    if (size == 0) return 0.0;

    long total = 0;

    for (int i = 0; i < size; i++) {
        total += arr[i];
    }

    return (double)total / size;
}`
    },

    // ==================== C++ (25) ====================
    {
        language: "C++",
        code: `int sumVector(const vector<int>& nums) {
    int total = 0;

    for (int x : nums) {
        total += x;
    }

    return total;
}`
    },
    {
        language: "C++",
        code: `string reverseString(string text) {
    reverse(text.begin(), text.end());
    return text;
}`
    },
    {
        language: "C++",
        code: `bool isAnagram(string a, string b) {
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());

    return a == b;
}`
    },
    {
        language: "C++",
        code: `class Rectangle {
public:
    Rectangle(double w, double h) : width(w), height(h) {}

    double area() const {
        return width * height;
    }

private:
    double width;
    double height;
};`
    },
    {
        language: "C++",
        code: `template <typename T>
T maxValue(T a, T b) {
    return (a > b) ? a : b;
}`
    },
    {
        language: "C++",
        code: `map<char, int> charFrequency(const string& text) {
    map<char, int> freq;

    for (char c : text) {
        freq[c]++;
    }

    return freq;
}`
    },
    {
        language: "C++",
        code: `vector<int> removeDuplicates(const vector<int>& nums) {
    set<int> unique(nums.begin(), nums.end());
    return vector<int>(unique.begin(), unique.end());
}`
    },
    {
        language: "C++",
        code: `bool isBalanced(const string& s) {
    stack<char> st;

    for (char c : s) {
        if (c == '(') {
            st.push(c);
        } else if (c == ')') {
            if (st.empty()) return false;
            st.pop();
        }
    }

    return st.empty();
}`
    },
    {
        language: "C++",
        code: `void printQueue(queue<int> q) {
    while (!q.empty()) {
        cout << q.front() << " ";
        q.pop();
    }
}`
    },
    {
        language: "C++",
        code: `int maxSubarray(const vector<int>& nums) {
    int best = nums[0];
    int current = nums[0];

    for (size_t i = 1; i < nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }

    return best;
}`
    },
    {
        language: "C++",
        code: `vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;

    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }

    return {};
}`
    },
    {
        language: "C++",
        code: `void selectionSort(vector<int>& arr) {
    for (size_t i = 0; i < arr.size(); i++) {
        auto smallest = min_element(arr.begin() + i, arr.end());
        iter_swap(arr.begin() + i, smallest);
    }
}`
    },
    {
        language: "C++",
        code: `int countEven(const vector<int>& nums) {
    return count_if(nums.begin(), nums.end(), [](int x) {
        return x % 2 == 0;
    });
}`
    },
    {
        language: "C++",
        code: `class Counter {
    int value = 0;

public:
    void increment() { value++; }
    void reset() { value = 0; }
    int get() const { return value; }
};`
    },
    {
        language: "C++",
        code: `class Animal {
public:
    virtual string sound() const = 0;
    virtual ~Animal() = default;
};

class Dog : public Animal {
public:
    string sound() const override {
        return "Woof";
    }
};`
    },
    {
        language: "C++",
        code: `long long fibonacci(int n, unordered_map<int, long long>& memo) {
    if (n < 2) return n;
    if (memo.count(n)) return memo[n];

    return memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
}`
    },
    {
        language: "C++",
        code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;

    cout << "Enter your name: ";
    getline(cin, name);
    cout << "Hello, " << name << "!" << endl;

    return 0;
}`
    },
    {
        language: "C++",
        code: `vector<string> split(const string& text) {
    istringstream stream(text);
    vector<string> words;
    string word;

    while (stream >> word) {
        words.push_back(word);
    }

    return words;
}`
    },
    {
        language: "C++",
        code: `int findSecondLargest(vector<int> nums) {
    sort(nums.rbegin(), nums.rend());

    for (int x : nums) {
        if (x < nums[0]) return x;
    }

    return -1;
}`
    },
    {
        language: "C++",
        code: `vector<vector<int>> transpose(const vector<vector<int>>& m) {
    vector<vector<int>> result(m[0].size(), vector<int>(m.size()));

    for (size_t i = 0; i < m.size(); i++) {
        for (size_t j = 0; j < m[0].size(); j++) {
            result[j][i] = m[i][j];
        }
    }

    return result;
}`
    },
    {
        language: "C++",
        code: `int kthLargest(const vector<int>& nums, int k) {
    priority_queue<int> heap(nums.begin(), nums.end());

    while (--k > 0) {
        heap.pop();
    }

    return heap.top();
}`
    },
    {
        language: "C++",
        code: `double safeDivide(double a, double b) {
    if (b == 0) {
        throw invalid_argument("Division by zero");
    }

    return a / b;
}`
    },
    {
        language: "C++",
        code: `unique_ptr<vector<int>> makeSequence(int n) {
    auto seq = make_unique<vector<int>>(n);
    iota(seq->begin(), seq->end(), 1);

    return seq;
}`
    },
    {
        language: "C++",
        code: `struct Student {
    string name;
    int score;
};

void sortByScore(vector<Student>& students) {
    sort(students.begin(), students.end(),
         [](const Student& a, const Student& b) {
             return a.score > b.score;
         });
}`
    },
    {
        language: "C++",
        code: `string toBinary(unsigned int n) {
    if (n == 0) return "0";

    string bits;

    while (n > 0) {
        bits += char('0' + n % 2);
        n /= 2;
    }

    reverse(bits.begin(), bits.end());
    return bits;
}`
    },

    // ==================== Python (25) ====================
    {
        language: "Python",
        code: `def is_prime(n):
    if n < 2:
        return False

    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False

    return True`
    },
    {
        language: "Python",
        code: `def fibonacci(n):
    a, b = 0, 1
    sequence = []

    for _ in range(n):
        sequence.append(a)
        a, b = b, a + b

    return sequence`
    },
    {
        language: "Python",
        code: `def reverse_words(sentence):
    words = sentence.split()
    return " ".join(reversed(words))


print(reverse_words("code every single day"))`
    },
    {
        language: "Python",
        code: `def count_vowels(text):
    return sum(1 for char in text.lower() if char in "aeiou")`
    },
    {
        language: "Python",
        code: `from collections import Counter


def most_common_word(text):
    words = text.lower().split()

    if not words:
        return None

    return Counter(words).most_common(1)[0][0]`
    },
    {
        language: "Python",
        code: `def flatten(items):
    result = []

    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)

    return result`
    },
    {
        language: "Python",
        code: `def bubble_sort(arr):
    n = len(arr)

    for i in range(n):
        swapped = False

        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True

        if not swapped:
            break

    return arr`
    },
    {
        language: "Python",
        code: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1

    while low <= high:
        mid = (low + high) // 2

        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1

    return -1`
    },
    {
        language: "Python",
        code: `class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        return self.items.pop() if self.items else None

    def peek(self):
        return self.items[-1] if self.items else None`
    },
    {
        language: "Python",
        code: `def fizzbuzz(limit):
    for i in range(1, limit + 1):
        if i % 15 == 0:
            print("FizzBuzz")
        elif i % 3 == 0:
            print("Fizz")
        elif i % 5 == 0:
            print("Buzz")
        else:
            print(i)`
    },
    {
        language: "Python",
        code: `squares = [x * x for x in range(1, 11)]
evens = [x for x in squares if x % 2 == 0]

print("Squares:", squares)
print("Even squares:", evens)`
    },
    {
        language: "Python",
        code: `def read_lines(path):
    try:
        with open(path, "r", encoding="utf-8") as file:
            return [line.strip() for line in file]
    except FileNotFoundError:
        return []`
    },
    {
        language: "Python",
        code: `def is_anagram(first, second):
    clean = lambda s: sorted(s.replace(" ", "").lower())
    return clean(first) == clean(second)`
    },
    {
        language: "Python",
        code: `def gcd(a, b):
    while b:
        a, b = b, a % b

    return abs(a)


def lcm(a, b):
    if a == 0 or b == 0:
        return 0

    return abs(a * b) // gcd(a, b)`
    },
    {
        language: "Python",
        code: `def group_by_length(words):
    groups = {}

    for word in words:
        groups.setdefault(len(word), []).append(word)

    return groups`
    },
    {
        language: "Python",
        code: `import random


def guess_number():
    secret = random.randint(1, 100)

    while True:
        guess = int(input("Guess: "))

        if guess == secret:
            print("Correct!")
            break

        print("Too low" if guess < secret else "Too high")`
    },
    {
        language: "Python",
        code: `import time


def timer(func):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"Took {time.perf_counter() - start:.4f}s")
        return result

    return wrapper`
    },
    {
        language: "Python",
        code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1


for number in countdown(5):
    print(number)`
    },
    {
        language: "Python",
        code: `from dataclasses import dataclass


@dataclass
class Book:
    title: str
    author: str
    pages: int

    def is_long(self):
        return self.pages > 400`
    },
    {
        language: "Python",
        code: `def caesar_cipher(text, shift):
    result = ""

    for char in text:
        if "a" <= char <= "z":
            result += chr((ord(char) - ord("a") + shift) % 26 + ord("a"))
        elif "A" <= char <= "Z":
            result += chr((ord(char) - ord("A") + shift) % 26 + ord("A"))
        else:
            result += char

    return result`
    },
    {
        language: "Python",
        code: `def merge_sorted(left, right):
    merged = []
    i = j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    return merged + left[i:] + right[j:]`
    },
    {
        language: "Python",
        code: `def transpose(matrix):
    return [list(row) for row in zip(*matrix)]


print(transpose([[1, 2, 3], [4, 5, 6]]))`
    },
    {
        language: "Python",
        code: `import json


def save_scores(scores, path):
    with open(path, "w") as file:
        json.dump(scores, file, indent=2)`
    },
    {
        language: "Python",
        code: `def celsius_to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32


for temp in [0, 25, 100]:
    print(f"{temp}C = {celsius_to_fahrenheit(temp):.1f}F")`
    },
    {
        language: "Python",
        code: `def unique_in_order(items):
    seen = set()
    result = []

    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)

    return result`
    },

    // ==================== JavaScript (25) ====================
    {
        language: "JavaScript",
        code: `function reverseString(text) {
    return [...text].reverse().join("");
}

console.log(reverseString("JavaScript"));`
    },
    {
        language: "JavaScript",
        code: `function isEven(number) {
    return number % 2 === 0;
}

const evens = [1, 2, 3, 4, 5, 6].filter(isEven);
console.log(evens);`
    },
    {
        language: "JavaScript",
        code: `function sumArray(numbers) {
    return numbers.reduce((total, n) => total + n, 0);
}

console.log(sumArray([10, 20, 30]));`
    },
    {
        language: "JavaScript",
        code: `function removeDuplicates(items) {
    return [...new Set(items)];
}`
    },
    {
        language: "JavaScript",
        code: `function capitalizeWords(sentence) {
    return sentence
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}`
    },
    {
        language: "JavaScript",
        code: `function debounce(callback, delay) {
    let timeoutId;

    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => callback.apply(this, args), delay);
    };
}`
    },
    {
        language: "JavaScript",
        code: `async function fetchUser(id) {
    try {
        const response = await fetch("/api/users/" + id);

        if (!response.ok) {
            throw new Error("Request failed: " + response.status);
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}`
    },
    {
        language: "JavaScript",
        code: `function groupBy(items, key) {
    return items.reduce((groups, item) => {
        const value = item[key];
        (groups[value] ||= []).push(item);
        return groups;
    }, {});
}`
    },
    {
        language: "JavaScript",
        code: `class BankAccount {
    #balance = 0;

    deposit(amount) {
        if (amount > 0) this.#balance += amount;
    }

    get balance() {
        return this.#balance;
    }
}`
    },
    {
        language: "JavaScript",
        code: `function chunk(array, size) {
    const result = [];

    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
    }

    return result;
}`
    },
    {
        language: "JavaScript",
        code: `function randomColor() {
    const value = Math.floor(Math.random() * 0x1000000);
    return "#" + value.toString(16).padStart(6, "0");
}

console.log(randomColor());`
    },
    {
        language: "JavaScript",
        code: `const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function countdown(from) {
    for (let i = from; i > 0; i--) {
        console.log(i);
        await delay(1000);
    }
}`
    },
    {
        language: "JavaScript",
        code: `function isPalindrome(text) {
    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
    return clean === [...clean].reverse().join("");
}`
    },
    {
        language: "JavaScript",
        code: `function flattenDeep(array) {
    return array.reduce(
        (flat, item) =>
            flat.concat(Array.isArray(item) ? flattenDeep(item) : item),
        []
    );
}`
    },
    {
        language: "JavaScript",
        code: `function memoize(fn) {
    const cache = new Map();

    return function (n) {
        if (!cache.has(n)) {
            cache.set(n, fn(n));
        }

        return cache.get(n);
    };
}`
    },
    {
        language: "JavaScript",
        code: `const users = [
    { name: "Asha", age: 25 },
    { name: "Ravi", age: 17 },
    { name: "Meera", age: 31 }
];

const adults = users
    .filter(user => user.age >= 18)
    .map(user => user.name);

console.log(adults);`
    },
    {
        language: "JavaScript",
        code: `function binarySearch(sorted, target) {
    let low = 0;
    let high = sorted.length - 1;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);

        if (sorted[mid] === target) return mid;
        if (sorted[mid] < target) low = mid + 1;
        else high = mid - 1;
    }

    return -1;
}`
    },
    {
        language: "JavaScript",
        code: `function charFrequency(text) {
    const frequency = new Map();

    for (const char of text) {
        frequency.set(char, (frequency.get(char) || 0) + 1);
    }

    return frequency;
}`
    },
    {
        language: "JavaScript",
        code: `function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return [year, month, day].join("-");
}`
    },
    {
        language: "JavaScript",
        code: `const button = document.querySelector("#counter");
let clicks = 0;

button.addEventListener("click", () => {
    clicks++;
    button.textContent = "Clicked " + clicks + " times";
});`
    },
    {
        language: "JavaScript",
        code: `function deepClone(value) {
    if (value === null || typeof value !== "object") {
        return value;
    }

    if (Array.isArray(value)) {
        return value.map(deepClone);
    }

    return Object.fromEntries(
        Object.entries(value).map(([key, val]) => [key, deepClone(val)])
    );
}`
    },
    {
        language: "JavaScript",
        code: `class Queue {
    constructor() {
        this.items = [];
    }

    enqueue(item) {
        this.items.push(item);
    }

    dequeue() {
        return this.items.shift();
    }

    get size() {
        return this.items.length;
    }
}`
    },
    {
        language: "JavaScript",
        code: `function fizzBuzz(n) {
    for (let i = 1; i <= n; i++) {
        let output = "";

        if (i % 3 === 0) output += "Fizz";
        if (i % 5 === 0) output += "Buzz";

        console.log(output || i);
    }
}`
    },
    {
        language: "JavaScript",
        code: `function throttle(callback, limit) {
    let waiting = false;

    return function (...args) {
        if (waiting) return;

        callback.apply(this, args);
        waiting = true;
        setTimeout(() => (waiting = false), limit);
    };
}`
    },
    {
        language: "JavaScript",
        code: `function saveTodos(todos) {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
    return JSON.parse(localStorage.getItem("todos")) || [];
}`
    }

];

module.exports = snippets;