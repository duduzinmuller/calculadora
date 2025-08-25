class AdvancedGamerCalculator {
  constructor() {
    this.display = document.getElementById("display");
    this.expressionDisplay = document.getElementById("expression");
    this.historyContainer = document.getElementById("history");
    this.expression = "";
    this.currentInput = "0";
    this.waitingForNewNumber = false;
    this.history = [];

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    for (let i = 0; i <= 9; i++) {
      const button = document.getElementById(this.getNumberButtonId(i));
      if (button) {
        button.addEventListener("click", () => this.inputNumber(i.toString()));
      }
    }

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
      .getElementById("power")
      .addEventListener("click", () => this.inputOperator("^"));
    document
      .getElementById("sqrt")
      .addEventListener("click", () => this.inputFunction("sqrt"));
    document
      .getElementById("factorial")
      .addEventListener("click", () => this.inputFunction("!"));
    document
      .getElementById("log")
      .addEventListener("click", () => this.inputFunction("log"));
    document
      .getElementById("percent")
      .addEventListener("click", () => this.inputFunction("%"));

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
    document
      .getElementById("clearHistory")
      .addEventListener("click", () => this.clearHistory());

    document.addEventListener("keydown", (e) => this.handleKeyboard(e));
  }

  getNumberButtonId(num) {
    const names = [
      "zero",
      "one",
      "two",
      "three",
      "four",
      "five",
      "six",
      "seven",
      "eight",
      "nine",
    ];
    return names[num];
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

  inputOperator(operator) {
    if (this.expression === "" || this.waitingForNewNumber) {
      this.expression =
        this.currentInput + " " + this.getOperatorSymbol(operator) + " ";
    } else {
      this.expression +=
        this.currentInput + " " + this.getOperatorSymbol(operator) + " ";
    }

    this.waitingForNewNumber = true;
    this.updateExpressionDisplay();
    this.addGlowEffect("operator");
  }

  inputFunction(func) {
    try {
      let result;
      const current = parseFloat(this.currentInput);

      switch (func) {
        case "sqrt":
          if (current < 0) {
            this.showError("ERRO: √ de número negativo");
            return;
          }
          result = Math.sqrt(current);
          this.addToHistory(`√${current} = ${result}`);
          break;
        case "!":
          if (current < 0 || !Number.isInteger(current) || current > 170) {
            this.showError("ERRO: Fatorial inválido");
            return;
          }
          result = this.factorial(current);
          this.addToHistory(`${current}! = ${result}`);
          break;
        case "log":
          if (current <= 0) {
            this.showError("ERRO: log de número ≤ 0");
            return;
          }
          result = Math.log10(current);
          this.addToHistory(`log(${current}) = ${result}`);
          break;
        case "%":
          result = current / 100;
          this.addToHistory(`${current}% = ${result}`);
          break;
      }

      this.currentInput = this.formatResult(result);
      this.expression = "";
      this.waitingForNewNumber = true;
      this.updateDisplay();
      this.updateExpressionDisplay();
      this.addGlowEffect("equals");
    } catch (error) {
      this.showError("ERRO: Cálculo inválido");
    }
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
    try {
      if (this.expression === "") {
        return;
      }

      const fullExpression = this.expression + this.currentInput;
      const result = this.evaluateExpression(fullExpression);

      this.addToHistory(`${fullExpression} = ${result}`);

      this.currentInput = this.formatResult(result);
      this.expression = "";
      this.waitingForNewNumber = true;
      this.updateDisplay();
      this.updateExpressionDisplay();
      this.addGlowEffect("equals");
    } catch (error) {
      this.showError("ERRO: Expressão inválida");
    }
  }

  evaluateExpression(expression) {
    expression = expression
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-");

    expression = expression.replace(
      /(\d+(?:\.\d+)?)\s*\^\s*(\d+(?:\.\d+)?)/g,
      "Math.pow($1, $2)"
    );

    return Function('"use strict"; return (' + expression + ")")();
  }

  factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  }

  formatResult(result) {
    if (isNaN(result) || !isFinite(result)) {
      throw new Error("Resultado inválido");
    }

    if (Math.abs(result) > 1e12 || (Math.abs(result) < 1e-6 && result !== 0)) {
      return result.toExponential(6);
    } else {
      return parseFloat(result.toFixed(10)).toString();
    }
  }

  getOperatorSymbol(operator) {
    const symbols = {
      "+": "+",
      "-": "−",
      "*": "×",
      "/": "÷",
      "^": "^",
    };
    return symbols[operator] || operator;
  }

  clear() {
    this.currentInput = "0";
    this.expression = "";
    this.waitingForNewNumber = false;
    this.updateDisplay();
    this.updateExpressionDisplay();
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

  updateExpressionDisplay() {
    this.expressionDisplay.textContent = this.expression;
  }

  addToHistory(calculation) {
    this.history.unshift(calculation);
    if (this.history.length > 10) {
      this.history.pop();
    }
    this.updateHistoryDisplay();
  }

  updateHistoryDisplay() {
    if (this.history.length === 0) {
      this.historyContainer.innerHTML =
        '<p class="text-cyan-400/50 text-xs text-center py-2">Nenhum cálculo ainda</p>';
      return;
    }

    this.historyContainer.innerHTML = this.history
      .map(
        (calc) =>
          `<div class="text-cyan-400/70 text-xs font-mono p-2 bg-slate-800/50 rounded border border-cyan-500/10 hover:border-cyan-500/30 transition-colors cursor-pointer" onclick="calculator.useHistoryResult('${calc}')">${calc}</div>`
      )
      .join("");
  }

  useHistoryResult(calculation) {
    const result = calculation.split(" = ")[1];
    if (result) {
      this.currentInput = result;
      this.expression = "";
      this.waitingForNewNumber = true;
      this.updateDisplay();
      this.updateExpressionDisplay();
    }
  }

  clearHistory() {
    this.history = [];
    this.updateHistoryDisplay();
    this.addGlowEffect("clear");
  }

  showError(message) {
    this.display.textContent = message;
    this.display.style.color = "#ff4444";
    setTimeout(() => {
      this.display.style.color = "#22d3ee";
      this.clear();
    }, 2500);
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
    } else if (e.key === "+") {
      this.inputOperator("+");
    } else if (e.key === "-") {
      this.inputOperator("-");
    } else if (e.key === "*") {
      this.inputOperator("*");
    } else if (e.key === "/") {
      this.inputOperator("/");
    } else if (e.key === "^") {
      this.inputOperator("^");
    } else if (e.key === "Enter" || e.key === "=") {
      this.calculate();
    } else if (e.key === "Escape" || e.key === "c" || e.key === "C") {
      this.clear();
    } else if (e.key === "Backspace") {
      this.delete();
    } else if (e.key === "s" || e.key === "S") {
      this.inputFunction("sqrt");
    } else if (e.key === "!") {
      this.inputFunction("!");
    } else if (e.key === "l" || e.key === "L") {
      this.inputFunction("log");
    } else if (e.key === "%") {
      this.inputFunction("%");
    }
  }
}

let calculator;
document.addEventListener("DOMContentLoaded", () => {
  calculator = new AdvancedGamerCalculator();
  const calculatorElement = document.querySelector(".glow-primary");
  calculatorElement.style.transform = "scale(0.8)";
  calculatorElement.style.opacity = "0";

  setTimeout(() => {
    calculatorElement.style.transform = "scale(1)";
    calculatorElement.style.opacity = "1";
    calculatorElement.style.transition = "all 0.5s ease-out";
  }, 100);
});
