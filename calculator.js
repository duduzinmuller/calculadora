class GamerCalculator {
  constructor() {
    this.display = document.getElementById("display");
    this.currentInput = "0";
    this.previousInput = "";
    this.operator = "";
    this.waitingForNewNumber = false;

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    document
      .getElementById("zero")
      .addEventListener("click", () => this.inputNumber("0"));
    document
      .getElementById("one")
      .addEventListener("click", () => this.inputNumber("1"));
    document
      .getElementById("two")
      .addEventListener("click", () => this.inputNumber("2"));
    document
      .getElementById("three")
      .addEventListener("click", () => this.inputNumber("3"));
    document
      .getElementById("four")
      .addEventListener("click", () => this.inputNumber("4"));
    document
      .getElementById("five")
      .addEventListener("click", () => this.inputNumber("5"));
    document
      .getElementById("six")
      .addEventListener("click", () => this.inputNumber("6"));
    document
      .getElementById("seven")
      .addEventListener("click", () => this.inputNumber("7"));
    document
      .getElementById("eight")
      .addEventListener("click", () => this.inputNumber("8"));
    document
      .getElementById("nine")
      .addEventListener("click", () => this.inputNumber("9"));

    document
      .getElementById("add")
      .addEventListener("click", () => this.inputOperator("+"));
    document
      .getElementById("subtract")
      .addEventListener("click", () => this.inputOperator("-"));
    document
      .getElementById("multiply")
      .addEventListener("click", () => this.inputOperator("*"));
    document
      .getElementById("divide")
      .addEventListener("click", () => this.inputOperator("/"));

    document
      .getElementById("equals")
      .addEventListener("click", () => this.calculate());
    document
      .getElementById("clear")
      .addEventListener("click", () => this.clear());
    document
      .getElementById("delete")
      .addEventListener("click", () => this.delete());
    document
      .getElementById("decimal")
      .addEventListener("click", () => this.inputDecimal());

    document.addEventListener("keydown", (e) => this.handleKeyboard(e));
  }

  inputNumber(num) {
    if (this.waitingForNewNumber) {
      this.currentInput = num;
      this.waitingForNewNumber = false;
    } else {
      this.currentInput =
        this.currentInput === "0" ? num : this.currentInput + num;
    }
    this.updateDisplay();
    this.addGlowEffect();
  }

  inputOperator(nextOperator) {
    const inputValue = parseFloat(this.currentInput);

    if (this.previousInput === "") {
      this.previousInput = inputValue;
    } else if (this.operator) {
      const currentValue = this.previousInput || 0;
      const newValue = this.performCalculation();

      this.currentInput = String(newValue);
      this.previousInput = newValue;
    }

    this.waitingForNewNumber = true;
    this.operator = nextOperator;
    this.updateDisplay();
    this.addGlowEffect("operator");
  }

  inputDecimal() {
    if (this.waitingForNewNumber) {
      this.currentInput = "0.";
      this.waitingForNewNumber = false;
    } else if (this.currentInput.indexOf(".") === -1) {
      this.currentInput += ".";
    }
    this.updateDisplay();
  }

  calculate() {
    const result = this.performCalculation();

    if (result !== null) {
      this.currentInput = String(result);
      this.previousInput = "";
      this.operator = "";
      this.waitingForNewNumber = true;
      this.updateDisplay();
      this.addGlowEffect("equals");
    }
  }

  performCalculation() {
    const prev = parseFloat(this.previousInput);
    const current = parseFloat(this.currentInput);

    if (isNaN(prev) || isNaN(current)) return null;

    let result;
    switch (this.operator) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        if (current === 0) {
          this.showError("ERRO: DIV/0");
          return null;
        }
        result = prev / current;
        break;
      default:
        return null;
    }

    return Math.round((result + Number.EPSILON) * 100000000) / 100000000;
  }

  clear() {
    this.currentInput = "0";
    this.previousInput = "";
    this.operator = "";
    this.waitingForNewNumber = false;
    this.updateDisplay();
    this.addGlowEffect("clear");
  }

  delete() {
    if (this.currentInput.length > 1) {
      this.currentInput = this.currentInput.slice(0, -1);
    } else {
      this.currentInput = "0";
    }
    this.updateDisplay();
  }

  updateDisplay() {
    let displayValue = this.currentInput;
    if (displayValue.length > 12) {
      const num = parseFloat(displayValue);
      displayValue = num.toExponential(6);
    }

    this.display.textContent = displayValue;
  }

  showError(message) {
    this.display.textContent = message;
    this.display.style.color = "#ff4444";
    setTimeout(() => {
      this.display.style.color = "#22d3ee";
      this.clear();
    }, 2000);
  }

  addGlowEffect(type = "default") {
    const calculator = document.querySelector(".glow-primary");

    calculator.classList.remove("glow-secondary", "glow-accent");

    switch (type) {
      case "operator":
        calculator.classList.add("glow-secondary");
        setTimeout(() => calculator.classList.remove("glow-secondary"), 300);
        break;
      case "equals":
        calculator.classList.add("glow-accent");
        setTimeout(() => calculator.classList.remove("glow-accent"), 500);
        break;
      case "clear":
        calculator.style.boxShadow = "0 0 30px hsl(0, 100%, 50%, 0.5)";
        setTimeout(() => {
          calculator.style.boxShadow =
            "0 0 20px hsl(180, 100%, 50%, 0.3), 0 0 40px hsl(180, 100%, 50%, 0.1)";
        }, 300);
        break;
    }
  }

  handleKeyboard(e) {
    e.preventDefault();

    if (e.key >= "0" && e.key <= "9") {
      this.inputNumber(e.key);
    } else if (e.key === ".") {
      this.inputDecimal();
    } else if (
      e.key === "+" ||
      e.key === "-" ||
      e.key === "*" ||
      e.key === "/"
    ) {
      this.inputOperator(e.key);
    } else if (e.key === "Enter" || e.key === "=") {
      this.calculate();
    } else if (e.key === "Escape" || e.key === "c" || e.key === "C") {
      this.clear();
    } else if (e.key === "Backspace") {
      this.delete();
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new GamerCalculator();

  const calculator = document.querySelector(".glow-primary");
  calculator.style.transform = "scale(0.8)";
  calculator.style.opacity = "0";

  setTimeout(() => {
    calculator.style.transform = "scale(1)";
    calculator.style.opacity = "1";
    calculator.style.transition = "all 0.5s ease-out";
  }, 100);
});
