const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const scoreList = document.querySelector("#score-list");

// Timer values: [minutes, seconds, hundredths, total hundredths]
var timer = [0, 0, 0, 0];
var interval;
var timerRunning = false;
var testComplete = false;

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

    // Save the score only once per test
    if (!testComplete) {
      testComplete = true;
      saveScore(theTimer.innerHTML);
      displayTopScores();
    }
  } else if (textEntered == originTextMatch) {
    // Typing correctly so far: blue border
    testWrapper.style.borderColor = "#65CCF3";
  } else {
    // Typo detected: red border
    testWrapper.style.borderColor = "#D32F2F";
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

  testArea.value = "";
  theTimer.innerHTML = "00:00:00";
  testWrapper.style.borderColor = "grey";
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("keypress", start, false);
testArea.addEventListener("keyup", spellCheck, false);
resetButton.addEventListener("click", reset, false);

// Show any saved scores when the page first loads
displayTopScores();
