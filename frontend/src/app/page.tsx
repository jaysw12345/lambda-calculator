'use client';

import { useState } from 'react';

type Operation = '+' | '-' | '*' | '/';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operation | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const inputDigit = (digit: string) => {
    setError(false);
    if (waitingForSecondOperand) {
      setDisplay(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    setError(false);
    if (waitingForSecondOperand) {
      setDisplay('0.');
      setWaitingForSecondOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
    setError(false);
  };

  const handleOperator = (nextOperator: Operation) => {
    const inputValue = parseFloat(display);
    setError(false);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
      setExpression(`${inputValue} ${nextOperator}`);
    } else if (operator) {
      // Chain operations
      performCalculation().then((result) => {
        if (result !== null) {
          setFirstOperand(result);
          setExpression(`${result} ${nextOperator}`);
        }
      });
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
  };

  const performCalculation = async (): Promise<number | null> => {
    if (firstOperand === null || operator === null) return null;

    const secondOperand = parseFloat(display);
    setLoading(true);

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          operand1: firstOperand,
          operand2: secondOperand,
          operator: operator,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(true);
        setDisplay(data.error);
        setLoading(false);
        return null;
      }

      const result = data.result;
      setDisplay(String(result));
      setLoading(false);
      return result;
    } catch (err) {
      setError(true);
      setDisplay('Error');
      setLoading(false);
      return null;
    }
  };

  const calculate = async () => {
    if (firstOperand === null || operator === null) return;

    const secondOperand = parseFloat(display);
    setExpression(`${firstOperand} ${operator} ${secondOperand} =`);

    const result = await performCalculation();
    if (result !== null) {
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecondOperand(true);
    }
  };

  const buttons = [
    { label: 'C', action: clear, className: 'btn-function' },
    { label: '±', action: () => setDisplay(String(-parseFloat(display))), className: 'btn-function' },
    { label: '%', action: () => setDisplay(String(parseFloat(display) / 100)), className: 'btn-function' },
    { label: '÷', action: () => handleOperator('/'), className: 'btn-operator' },
    { label: '7', action: () => inputDigit('7'), className: 'btn-number' },
    { label: '8', action: () => inputDigit('8'), className: 'btn-number' },
    { label: '9', action: () => inputDigit('9'), className: 'btn-number' },
    { label: '×', action: () => handleOperator('*'), className: 'btn-operator' },
    { label: '4', action: () => inputDigit('4'), className: 'btn-number' },
    { label: '5', action: () => inputDigit('5'), className: 'btn-number' },
    { label: '6', action: () => inputDigit('6'), className: 'btn-number' },
    { label: '−', action: () => handleOperator('-'), className: 'btn-operator' },
    { label: '1', action: () => inputDigit('1'), className: 'btn-number' },
    { label: '2', action: () => inputDigit('2'), className: 'btn-number' },
    { label: '3', action: () => inputDigit('3'), className: 'btn-number' },
    { label: '+', action: () => handleOperator('+'), className: 'btn-operator' },
    { label: '0', action: () => inputDigit('0'), className: 'btn-number btn-zero' },
    { label: '.', action: inputDecimal, className: 'btn-number' },
    { label: '=', action: calculate, className: 'btn-equals' },
  ];

  return (
    <div className="calculator">
      <div className="calculator-brand">LAMBDA CALC</div>
      <div className="display">
        <div className="display-expression">{expression}</div>
        <div className={`display-value ${loading ? 'loading' : ''} ${error ? 'error' : ''}`}>
          {display}
        </div>
      </div>
      <div className="button-grid">
        {buttons.map((btn, index) => (
          <button
            key={index}
            className={`btn ${btn.className}`}
            onClick={btn.action}
            disabled={loading}
          >
            {btn.label}
          </button>
        ))}
      </div>
      <div className="status-indicator">
        <div className="status-dot"></div>
        <span>AWS LAMBDA CONNECTED</span>
      </div>
    </div>
  );
}

