/**
 * 智能计算器 - JavaScript
 * 支持标准计算和科学计算
 */

class Calculator {
    constructor() {
        this.displayResult = document.getElementById('result');
        this.displayExpression = document.getElementById('expression');
        this.scientificKeypad = document.getElementById('scientificKeypad');
        this.modeToggle = document.getElementById('modeToggle');
        
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.isScientificMode = false;
        this.expression = '';
        
        this.init();
    }
    
    init() {
        // 绑定按钮事件
        this.bindButtonEvents();
        
        // 绑定键盘事件
        this.bindKeyboardEvents();
        
        // 绑定模式切换
        this.modeToggle.addEventListener('click', () => this.toggleMode());
        
        // 初始化显示
        this.updateDisplay();
    }
    
    bindButtonEvents() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget;
                
                if (target.dataset.value !== undefined) {
                    this.inputDigit(target.dataset.value);
                } else if (target.dataset.action) {
                    this.handleAction(target.dataset.action);
                }
                
                // 添加点击反馈动画
                target.classList.add('active');
                setTimeout(() => target.classList.remove('active'), 100);
            });
        });
    }
    
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            const key = e.key;
            
            // 数字键
            if (/^[0-9.]$/.test(key)) {
                e.preventDefault();
                this.inputDigit(key);
            }
            // 运算符
            else if (key === '+') {
                e.preventDefault();
                this.handleAction('add');
            } else if (key === '-') {
                e.preventDefault();
                this.handleAction('subtract');
            } else if (key === '*') {
                e.preventDefault();
                this.handleAction('multiply');
            } else if (key === '/') {
                e.preventDefault();
                this.handleAction('divide');
            }
            // 回车/等号
            else if (key === 'Enter' || key === '=') {
                e.preventDefault();
                this.handleAction('equals');
            }
            // 退格
            else if (key === 'Backspace') {
                e.preventDefault();
                this.handleAction('backspace');
            }
            // 删除/清空
            else if (key === 'Delete' || key === 'Escape') {
                e.preventDefault();
                this.handleAction('clear');
            }
            // 百分号
            else if (key === '%') {
                e.preventDefault();
                this.handleAction('percent');
            }
            // 科学计算函数
            else if (key === 's' && e.shiftKey) {
                e.preventDefault();
                this.handleAction('sin');
            } else if (key === 'c' && !e.shiftKey) {
                e.preventDefault();
                this.handleAction('cos');
            } else if (key === 't' && !e.shiftKey) {
                e.preventDefault();
                this.handleAction('tan');
            } else if (key === 'l' && !e.shiftKey) {
                e.preventDefault();
                this.handleAction('log');
            } else if (key === 'l' && e.shiftKey) {
                e.preventDefault();
                this.handleAction('ln');
            } else if (key === 'q') {
                e.preventDefault();
                this.handleAction('sqrt');
            } else if (key === 'p' && !e.shiftKey) {
                e.preventDefault();
                this.handleAction('pi');
            } else if (key === 'e' && !e.ctrlKey) {
                e.preventDefault();
                this.handleAction('e');
            }
        });
    }
    
    toggleMode() {
        this.isScientificMode = !this.isScientificMode;
        this.scientificKeypad.classList.toggle('visible', this.isScientificMode);
        this.modeToggle.textContent = this.isScientificMode ? '标准' : '科学';
        this.modeToggle.previousElementSibling.textContent = this.isScientificMode ? '科学' : '标准';
    }
    
    inputDigit(digit) {
        if (this.waitingForOperand) {
            this.currentValue = digit === '.' ? '0.' : digit;
            this.waitingForOperand = false;
        } else {
            // 处理小数点
            if (digit === '.') {
                if (this.currentValue.includes('.')) return;
                this.currentValue += '.';
            } else {
                // 限制数字长度
                if (this.currentValue.replace(/[^0-9]/g, '').length >= 15) return;
                this.currentValue = this.currentValue === '0' ? digit : this.currentValue + digit;
            }
        }
        this.updateDisplay();
    }
    
    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'add':
                this.setOperator('+');
                break;
            case 'subtract':
                this.setOperator('-');
                break;
            case 'multiply':
                this.setOperator('×');
                break;
            case 'divide':
                this.setOperator('÷');
                break;
            case 'equals':
                this.calculate();
                break;
            case 'percent':
                this.percent();
                break;
            // 科学计算函数
            case 'sin':
                this.scientificFunction(Math.sin);
                break;
            case 'cos':
                this.scientificFunction(Math.cos);
                break;
            case 'tan':
                this.scientificFunction(Math.tan);
                break;
            case 'log':
                this.scientificFunction(Math.log10);
                break;
            case 'ln':
                this.scientificFunction(Math.log);
                break;
            case 'sqrt':
                this.scientificFunction(Math.sqrt);
                break;
            case 'pow':
                this.scientificFunction(x => x * x, 'x²');
                break;
            case 'pow3':
                this.scientificFunction(x => x * x * x, 'x³');
                break;
            case 'factorial':
                this.factorial();
                break;
            case 'pi':
                this.inputConstant(Math.PI, 'π');
                break;
            case 'e':
                this.inputConstant(Math.E, 'e');
                break;
        }
    }
    
    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.expression = '';
        this.updateDisplay();
    }
    
    backspace() {
        if (this.waitingForOperand) return;
        
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }
    
    setOperator(nextOperator) {
        const inputValue = parseFloat(this.currentValue);
        
        // 如果已有前一个值和运算符，先计算
        if (this.previousValue && !this.waitingForOperand && this.operator) {
            const result = this.performCalculation(parseFloat(this.previousValue), inputValue, this.operator);
            if (result === null) {
                this.displayError();
                return;
            }
            this.currentValue = String(result);
            this.previousValue = this.currentValue;
        } else {
            this.previousValue = this.currentValue;
        }
        
        this.operator = nextOperator;
        this.waitingForOperand = true;
        this.expression = `${this.formatNumber(this.previousValue)} ${nextOperator}`;
        this.updateDisplay();
    }
    
    calculate() {
        if (!this.operator || this.waitingForOperand) return;
        
        const inputValue = parseFloat(this.currentValue);
        const result = this.performCalculation(parseFloat(this.previousValue), inputValue, this.operator);
        
        if (result === null) {
            this.displayError();
            return;
        }
        
        this.expression = `${this.formatNumber(this.previousValue)} ${this.operator} ${this.formatNumber(inputValue)} =`;
        this.currentValue = String(result);
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = true;
        
        this.updateDisplay();
    }
    
    performCalculation(a, b, operator) {
        switch (operator) {
            case '+':
                return a + b;
            case '-':
            case '−':
                return a - b;
            case '×':
                return a * b;
            case '÷':
                if (b === 0) return null;
                return a / b;
            default:
                return b;
        }
    }
    
    percent() {
        const value = parseFloat(this.currentValue);
        if (this.operator && this.previousValue) {
            // 如果有运算符，计算百分比
            const baseValue = parseFloat(this.previousValue);
            this.currentValue = String(baseValue * value / 100);
        } else {
            // 否则直接转换为小数
            this.currentValue = String(value / 100);
        }
        this.updateDisplay();
    }
    
    scientificFunction(fn, displayName = null) {
        const value = parseFloat(this.currentValue);
        let result;
        
        try {
            if (displayName === 'x²' || displayName === 'x³') {
                result = fn(value);
                this.expression = `${displayName}(${this.formatNumber(value)})`;
            } else {
                // 三角函数使用度数
                const radians = value * Math.PI / 180;
                if (fn === Math.sin || fn === Math.cos || fn === Math.tan) {
                    result = fn(radians);
                } else {
                    result = fn(value);
                }
                const funcName = displayName || fn.name;
                this.expression = `${funcName}(${this.formatNumber(value)})`;
            }
            
            if (!isFinite(result)) {
                this.displayError('数学错误');
                return;
            }
            
            this.currentValue = String(result);
            this.waitingForOperand = true;
            this.updateDisplay();
        } catch (e) {
            this.displayError();
        }
    }
    
    factorial() {
        const value = parseFloat(this.currentValue);
        
        if (value < 0 || !Number.isInteger(value)) {
            this.displayError('只能计算非负整数的阶乘');
            return;
        }
        
        if (value > 170) {
            this.displayError('数值过大');
            return;
        }
        
        let result = 1;
        for (let i = 2; i <= value; i++) {
            result *= i;
        }
        
        this.expression = `${value}!`;
        this.currentValue = String(result);
        this.waitingForOperand = true;
        this.updateDisplay();
    }
    
    inputConstant(value, displayName) {
        if (this.waitingForOperand) {
            this.currentValue = this.formatNumber(value);
            this.waitingForOperand = false;
        } else {
            this.clear();
            this.currentValue = this.formatNumber(value);
        }
        this.expression = displayName;
        this.updateDisplay();
    }
    
    displayError(message = '错误') {
        this.currentValue = message;
        this.displayResult.textContent = message;
        this.displayResult.classList.add('shake');
        
        setTimeout(() => {
            this.displayResult.classList.remove('shake');
            this.clear();
        }, 1000);
    }
    
    formatNumber(num) {
        if (!isFinite(num)) return '错误';
        
        // 转为字符串处理
        const str = String(num);
        
        // 如果是整数，不显示小数点
        if (num === Math.floor(num) && Math.abs(num) < 1e15) {
            return str;
        }
        
        // 格式化显示
        const result = parseFloat(num.toPrecision(12));
        return result.toString();
    }
    
    updateDisplay() {
        // 更新表达式显示
        if (this.expression) {
            this.displayExpression.textContent = this.expression;
        } else {
            this.displayExpression.textContent = '';
        }
        
        // 更新结果显示
        let displayValue = this.currentValue;
        
        // 科学计数法显示处理
        if (Math.abs(parseFloat(displayValue)) > 1e12 || 
            (Math.abs(parseFloat(displayValue)) < 1e-6 && parseFloat(displayValue) !== 0)) {
            displayValue = parseFloat(displayValue).toExponential(6);
        }
        
        this.displayResult.textContent = displayValue;
        
        // 根据数字长度调整字体大小
        const length = displayValue.replace('.', '').length;
        this.displayResult.classList.remove('small', 'large');
        
        if (length > 12) {
            this.displayResult.classList.add('small');
        } else if (length > 9) {
            this.displayResult.classList.add('large');
        }
    }
}

// 页面加载完成后初始化计算器
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
