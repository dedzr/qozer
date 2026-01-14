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

    if (checkIfGameEnd()) {
        gameEnd();
    }
}

const nextButton = document.querySelector(".next");
function showNextButton() {
    nextButton.disabled = false;
}

nextButton.addEventListener("click", function () {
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
                gameEnd();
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

function gameEnd() {
    gameRunning = false;

    shuffleDisabled("restart");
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
