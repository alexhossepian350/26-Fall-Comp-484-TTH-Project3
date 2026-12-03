const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
var originText = originTextElement.innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const scoreList = document.querySelector("#score-list");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");

// Timer values: [minutes, seconds, hundredths, total hundredths]
var timer = [0, 0, 0, 0];
var interval;
var timerRunning = false;
var testComplete = false;
var errorCount = 0;
var hasError = false;

// Paragraphs to pick from each time the test is reset
// I had gemini create these paragraphs for me
var paragraphs = [
  "The quick brown fox jumps over the lazy dog while the sun sets behind the hills.",
  "Learning to code takes patience, practice, and a lot of trial and error.",
  "A good cup of coffee in the morning can make the whole day feel a little easier.",
  "The library was quiet except for the sound of pages turning and keyboards clicking.",
  "Every great website starts with a simple idea and a blank text editor."
];

// Pick a random paragraph from the array and show it on the page
function newParagraph() {
  var randomIndex = Math.floor(Math.random() * paragraphs.length);
  originText = paragraphs[randomIndex];
  originTextElement.innerHTML = originText;
}

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
  if (time <= 9) {
    time = "0" + time;
  }
  return time;
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
  var currentTime = leadingZero(timer[0]) + ":" + leadingZero(timer[1]) + ":" + leadingZero(timer[2]);
  theTimer.innerHTML = currentTime;
  timer[3]++;

  timer[0] = Math.floor((timer[3] / 100) / 60);
  timer[1] = Math.floor((timer[3] / 100) - (timer[0] * 60));
  timer[2] = Math.floor(timer[3] - (timer[1] * 100) - (timer[0] * 6000));

  updateWPM();
}

// Calculate and show words per minute: (Total Characters / 5) / (Total Seconds / 60)
function updateWPM() {
  var totalCharacters = testArea.value.length;
  var totalSeconds = timer[3] / 100;
  var wpm = 0;

  // Avoid dividing by zero before the timer has started
  if (totalSeconds > 0) {
    wpm = Math.round((totalCharacters / 5) / (totalSeconds / 60));
  }
  wpmDisplay.innerHTML = wpm;
}

// Match the text entered with the provided text on the page:
function spellCheck() {
  var textEntered = testArea.value;

  // The part of the origin text that should have been typed so far
  var originTextMatch = originText.substring(0, textEntered.length);

  if (textEntered == originText) {
    // Test complete: stop the timer and turn the border green
    clearInterval(interval);
    testWrapper.style.borderColor = "#0cc51b";
    hasError = false;

    // Save the score only once per test
    if (!testComplete) {
      testComplete = true;
      saveScore(theTimer.innerHTML);
      displayTopScores();
    }
  } else if (textEntered == originTextMatch) {
    // Typing correctly so far: blue border
    testWrapper.style.borderColor = "#65CCF3";
    hasError = false;
  } else {
    // Typo detected: red border
    testWrapper.style.borderColor = "#D32F2F";

    // Count a new mistake only when going from correct to incorrect
    if (!hasError) {
      hasError = true;
      errorCount++;
      errorDisplay.innerHTML = errorCount;
    }
  }
}

// Get the saved top scores from localStorage (empty list if there are none yet)
function getTopScores() {
  var savedScores = localStorage.getItem("topScores");
  if (savedScores === null) {
    return [];
  }
  return JSON.parse(savedScores);
}

// Add a new time, keep only the 3 fastest, and save them back to localStorage
function saveScore(newTime) {
  var topScores = getTopScores();
  topScores.push(newTime);
  topScores.sort(); // "MM:SS:hh" times all have the same format, so this puts fastest first
  topScores = topScores.slice(0, 3);
  localStorage.setItem("topScores", JSON.stringify(topScores));
}

// Show the top scores on the page
function displayTopScores() {
  var topScores = getTopScores();
  scoreList.innerHTML = "";

  if (topScores.length === 0) {
    scoreList.innerHTML = "<li>No scores yet</li>";
  }
  for (var i = 0; i < topScores.length; i++) {
    scoreList.innerHTML += "<li>" + topScores[i] + "</li>";
  }
}

// Start the timer:
function start() {
  var textEnteredLength = testArea.value.length;
  if (textEnteredLength === 0 && !timerRunning) {
    timerRunning = true;
    interval = setInterval(runTimer, 10);
  }
}

// Reset everything:
function reset() {
  clearInterval(interval);
  interval = null;
  timer = [0, 0, 0, 0];
  timerRunning = false;
  testComplete = false;
  errorCount = 0;
  hasError = false;

  testArea.value = "";
  wpmDisplay.innerHTML = 0;
  errorDisplay.innerHTML = 0;
  theTimer.innerHTML = "00:00:00";
  testWrapper.style.borderColor = "grey";
  newParagraph();
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("keypress", start, false);
testArea.addEventListener("keyup", spellCheck, false);
resetButton.addEventListener("click", reset, false);

// Show any saved scores and a random paragraph when the page first loads
displayTopScores();
newParagraph();
