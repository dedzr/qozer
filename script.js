let timerInterval;

let index = 0;

let score = 0;

let gameRunning = false;

const questions = [
    // {
    //     question: "What is the capital of Endia?",
    //     options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"],
    //     answer: 0,
    // },
    // {
    //     question: "What is the capital of Bangladesh?",
    //     options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"],
    //     answer: 1,
    // },
    // {
    //     question: "What is the capital of Pakistan?",
    //     options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"],
    //     answer: 2,
    // },
];

let limit = questions.length;
function showQuestions(index, willHalt) {
    const list = document.querySelector(".options");
    const questinNumber = document.querySelector(".question h2");
    const questionTitle = document.querySelector(".question h1");

    const question = questions[index];

    const correctOption = question.correct_answer;
    const options = question.incorrect_answers;

    let newOptions = [...options];
    newOptions.push(correctOption);

    newOptions.sort();
    const answerKey = newOptions.indexOf(correctOption);

    questinNumber.innerHTML = `Questions ${index + 1}`;
    questionTitle.innerHTML = question.question;
    list.innerHTML = getOptions(newOptions, answerKey, willHalt);
}

function getOptions(options, answerKey, isHalted) {
    return options
        .map((option, index) => {
            const isCorrect = answerKey == index;
            return `<button data-key="${isCorrect}" onclick="optionClicked(this)" class="option ${
                isHalted && (isCorrect ? "right" : "wrong")
            }">${option}</button>`;
        })
        .join(" ");
}

function optionClicked(element) {
    const isCorrect = element.dataset.key;

    if (isCorrect === "true") score++;

    scoreUpdate();
    resetInterval();

    showNextButton();
    showQuestions(index, true);
    disableButtons();
}

const nextButton = document.querySelector(".next");
function showNextButton() {
    nextButton.disabled = false;
}

nextButton.addEventListener("click", function () {
    if (checkIfGameEnd()) {
        gameEnd();
    }
    nextButton.disabled = true;
    index++;

    if (index < limit) {
        start(index);
    }
});

function intervalSetter() {
    timerInterval = setInterval(() => {
        const timerValue = Number(
            document.querySelector(".time-left").textContent
        );

        if (timerValue <= 0) {
            resetInterval();
            if (checkIfGameEnd()) {
                return;
            }

            showQuestions(index, true);
        } else {
            document.querySelector(".time-left").innerHTML = (
                timerValue -
                1 / 10
            ).toFixed(2);
        }
    }, 100);
}

function scoreUpdate() {
    const scoreElement = document.querySelector(".score-number");
    console.log(scoreElement);
    scoreElement.textContent = score;
}

function checkIfGameEnd() {
    if (index == limit - 1) {
        return true;
    }
    return false;
}

async function updateLeaderBroad() {
    try {
        const response = await fetch("http://localhost:3000/update", {
            method: "PUT",
            body: JSON.stringify({ score }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        const data = await response.json();
        console.log(data);
    } catch (error) {
        console.log("server error");
    }
}

const leaderBoardData = [];

async function fetchLeaderBoard() {
    try {
        const response = await fetch("http://localhost:3000/leaderboard");
        const data = await response.json();

        const dataArr = data.data.highScores;

        leaderBoardData.push(...dataArr);
    } catch (error) {
        console.log(error);
    }
}

function populateLeaderBoard() {
    const table = document.querySelector(".leaderboard-table");
    const tableBody = document.querySelector(".leaderboard-table tbody");
    leaderBoardData.forEach((data, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `<td>${index + 1}</td>
            <td>${data.name}</td>
            <td>${data.highScore}</td>`;
        tableBody.appendChild(row);
    });
}

async function gameEnd() {
    await updateLeaderBroad();
    await fetchLeaderBoard();
    populateLeaderBoard();
    document.querySelector(".quiz-container").classList.add("d-none");
    document.querySelector(".leaderboard").classList.remove("d-none");
}

function resetInterval() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    document.querySelector(".time-left").textContent = 10;
}

function disableButtons() {
    document.querySelectorAll(".option").forEach((option) => {
        option.disabled = true;
    });
}

function restart() {
    window.location.reload();
}

const startButton = document.querySelector(".start");
const restartButton = document.querySelector(".restart");
startButton.addEventListener("click", () => start(0));
restartButton.addEventListener("click", restart);

function shuffleDisabled(whatToDisable) {
    if (whatToDisable == "start") {
        startButton.disabled = true;
        restartButton.disabled = false;
    } else {
        startButton.disabled = false;

        restartButton.disabled = true;
    }
}

async function start(index = 0) {
    shuffleDisabled("start");
    if (questions.length < 1) {
        const response = await fetch(
            "https://opentdb.com/api.php?amount=10&difficulty=medium&type=multiple"
        );
        const data = await response.json();
        console.log(data.results);
        questions.push(...data.results);
        limit = questions.length;
    }
    timerValue = 10;
    resetTimer();
    if (index <= limit) {
        showQuestions(index, false);
        intervalSetter();
    } else {
        console.log("error occured");
    }
}
