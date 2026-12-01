
const answer = document.getElementById("answer");
const buttons = document.querySelector(".buttons");
const heartButton = document.querySelector(".heart-button");

let currentInput = "0";
let firstOperand = null;
let operator = null;
let expression = "";

let waitingForSecondOperand = false;
let chaosMode = false;
let isLoading = false;
let justEvaluated = false;
let unsupportedExpression = false;

let toastTimeout = null;
let displayBeforeToast = null;

const messages = [
    "Consulting Barbie's mathematics degree...",
    "Checking with NASA...",
    "Asking the universe for help...",
    "Downloading additional brain cells...",
    "Math is not mathing...",
    "Summoning divine intervention...",
];

function updateDisplay() {
    answer.textContent = unsupportedExpression
        ? "too much math"
        : expression || currentInput;
}

function showModeToast(message) {

    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }

    if (displayBeforeToast === null) {
        displayBeforeToast = answer.textContent;
    }

    answer.textContent = message;

    toastTimeout = setTimeout(function() {
        answer.textContent = displayBeforeToast;
        displayBeforeToast = null;
        toastTimeout = null;
    }, 2000);
}

heartButton.addEventListener("click", function() {

    if (isLoading) return;

    chaosMode = !chaosMode;

    currentInput = "0";
    firstOperand = null;
    operator = null;
    expression = "";

    waitingForSecondOperand = false;
    justEvaluated = false;
    unsupportedExpression = false;

    updateDisplay();

    if (chaosMode) {
        heartButton.textContent = "♥";
        heartButton.classList.add("active");
        heartButton.setAttribute("aria-pressed", "true");

        showModeToast("CHAOS MODE: ON");
    }

    else {
        heartButton.textContent = "♡";
        heartButton.classList.remove("active");
        heartButton.setAttribute("aria-pressed", "false");

        showModeToast("CHAOS MODE: OFF");
    }

});

function inputDigit(digit) {

    if (justEvaluated) {
        currentInput = digit;
        expression = digit;
        firstOperand = null;
        operator = null;
        unsupportedExpression = false;
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        currentInput = digit;
        expression += digit;
        waitingForSecondOperand = false;
    }

    else {
        currentInput = currentInput === "0"
            ? digit
            : currentInput + digit;

        if (expression === "") {
            expression = currentInput;
        }

        else {
            expression += digit;
        }
    }

    updateDisplay();
}

function inputDecimal() {

    if (justEvaluated) {
        currentInput = "0";
        expression = "0";
        firstOperand = null;
        operator = null;
        unsupportedExpression = false;
        justEvaluated = false;
    }

    if (waitingForSecondOperand) {
        currentInput = "0";
        expression += "0";
        waitingForSecondOperand = false;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
        expression += ".";
    }

    updateDisplay();
}

function calculate(a, b, op) {

    switch (op) {

        case "+":
            return a + b;

        case "−":
            return a - b;

        case "×":
            return a * b;

        case "÷":
            if (b === 0) return null;
            return a / b;

        default:
            return b;
    }
}

function chooseOperator(nextOperator) {

    if (operator !== null && !waitingForSecondOperand) {
        unsupportedExpression = true;
        expression += nextOperator;
        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        expression = expression.slice(0, -1) + nextOperator;
    }

    else {
        firstOperand = Number(currentInput);
        expression += nextOperator;
    }

    operator = nextOperator;
    waitingForSecondOperand = true;
    justEvaluated = false;

    updateDisplay();
}

function pressEquals() {

    if (chaosMode) {

        if (currentInput === "21092005" && operator === null) {

            if (toastTimeout) {
                clearTimeout(toastTimeout);
                toastTimeout = null;
                displayBeforeToast = null;
            }

            answer.textContent = "♥";

            currentInput = "0";
            expression = "";
            firstOperand = null;
            operator = null;
            waitingForSecondOperand = false;
            justEvaluated = true;

            return;
        }

        startChaosLoading("HELLO WORLD ♡");
        return;
    }

    if (unsupportedExpression) {
        answer.textContent = "too much math";
        return;
    }

    if (operator === null || firstOperand === null || waitingForSecondOperand) {
        return;
    }

    const secondOperand = Number(currentInput);

    const result = calculate(
        firstOperand,
        secondOperand,
        operator
    );

    if (result === null) {
        currentInput = "Cannot divide by zero";
    }

    else {
        currentInput = String(Number(result.toFixed(10)));
    }

    expression = currentInput;
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;

    updateDisplay();
}

function startChaosLoading(finalMessage) {

    isLoading = true;

    if (toastTimeout) {
        clearTimeout(toastTimeout);
        toastTimeout = null;
        displayBeforeToast = null;
    }

    let messageCount = 0;

    function showNextMessage() {

        if (messageCount < messages.length) {

            answer.textContent = messages[messageCount];

            messageCount++;

            setTimeout(showNextMessage, 800);
        }

        else {

            answer.textContent = finalMessage;

            isLoading = false;
            justEvaluated = true;

            currentInput = "0";
            expression = "";
            firstOperand = null;
            operator = null;
            waitingForSecondOperand = false;
            unsupportedExpression = false;
        }
    }

    showNextMessage();
}

function clearCalculator() {

    currentInput = "0";
    firstOperand = null;
    operator = null;
    expression = "";

    waitingForSecondOperand = false;
    justEvaluated = false;
    unsupportedExpression = false;

    updateDisplay();
}

function changeSign() {

    if (currentInput === "0" || currentInput === "Error") {
        return;
    }

    const oldValue = currentInput;

    currentInput = String(Number(currentInput) * -1);

    expression = expression.slice(
        0,
        expression.length - oldValue.length
    ) + currentInput;

    updateDisplay();
}

function calculatePercentage() {

    if (operator !== null) {
        unsupportedExpression = true;
        updateDisplay();
        return;
    }

    currentInput = String(Number(currentInput) / 100);
    expression = currentInput;

    updateDisplay();
}

buttons.addEventListener("click", function(event) {

    const clickedButton = event.target.closest("button");

    if (!clickedButton) return;

    if (clickedButton.classList.contains("heart-button")) {
        return;
    }

    if (isLoading) return;

    if (toastTimeout) {
        clearTimeout(toastTimeout);
        toastTimeout = null;
        displayBeforeToast = null;
    }

    const value = clickedButton.textContent.trim();

    if (/^[0-9]$/.test(value)) {
        inputDigit(value);
    }

    else if (value === ".") {
        inputDecimal();
    }

    else if (["+", "−", "×", "÷"].includes(value)) {
        chooseOperator(value);
    }

    else if (value === "=") {
        pressEquals();
    }

    else if (value === "AC") {
        clearCalculator();
    }

    else if (value === "±") {
        changeSign();
    }

    else if (value === "%") {
        calculatePercentage();
    }

});
