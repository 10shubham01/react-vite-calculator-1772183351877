import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

type Operator = '+' | '-' | '*' | '/'

type PendingOp = {
  operator: Operator
  value: number
}

const formatNumber = (value: number) => {
  if (!Number.isFinite(value)) return 'Error'
  const rounded = Number(value.toPrecision(12))
  return rounded.toString()
}

const compute = (left: number, right: number, operator: Operator) => {
  switch (operator) {
    case '+':
      return left + right
    case '-':
      return left - right
    case '*':
      return left * right
    case '/':
      return right === 0 ? Number.NaN : left / right
    default:
      return right
  }
}

function App() {
  const [display, setDisplay] = useState('0')
  const [pending, setPending] = useState<PendingOp | null>(null)
  const [replaceOnNext, setReplaceOnNext] = useState(true)

  const expression = useMemo(() => {
    if (!pending) return ''
    return `${formatNumber(pending.value)} ${pending.operator}`
  }, [pending])

  const resetAll = useCallback(() => {
    setDisplay('0')
    setPending(null)
    setReplaceOnNext(true)
  }, [])

  const inputDigit = useCallback(
    (digit: string) => {
      setDisplay((current) => {
        if (replaceOnNext || current === 'Error') {
          setReplaceOnNext(false)
          return digit
        }
        if (current === '0' && digit === '0') return current
        if (current === '0' && digit !== '.') return digit
        return current + digit
      })
    },
    [replaceOnNext]
  )

  const inputDecimal = useCallback(() => {
    setDisplay((current) => {
      if (replaceOnNext || current === 'Error') {
        setReplaceOnNext(false)
        return '0.'
      }
      if (current.includes('.')) return current
      return current + '.'
    })
  }, [replaceOnNext])

  const handleOperator = useCallback(
    (operator: Operator) => {
      if (display === 'Error') {
        resetAll()
        return
      }

      const currentValue = Number(display)

      if (pending && !replaceOnNext) {
        const result = compute(pending.value, currentValue, pending.operator)
        const formatted = formatNumber(result)
        setDisplay(formatted)
        if (formatted === 'Error') {
          setPending(null)
          setReplaceOnNext(true)
          return
        }
        setPending({ operator, value: result })
      } else {
        setPending({ operator, value: currentValue })
      }

      setReplaceOnNext(true)
    },
    [display, pending, replaceOnNext, resetAll]
  )

  const handleEquals = useCallback(() => {
    if (!pending || display === 'Error') return

    const currentValue = Number(display)
    const result = compute(pending.value, currentValue, pending.operator)
    const formatted = formatNumber(result)
    setDisplay(formatted)
    setPending(null)
    setReplaceOnNext(true)
  }, [display, pending])

  const handleBackspace = useCallback(() => {
    if (replaceOnNext || display === 'Error') {
      setDisplay('0')
      setReplaceOnNext(true)
      return
    }

    setDisplay((current) => {
      if (current.length <= 1) return '0'
      return current.slice(0, -1)
    })
  }, [display, replaceOnNext])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { key } = event
      if (key >= '0' && key <= '9') {
        event.preventDefault()
        inputDigit(key)
        return
      }
      if (key === '.') {
        event.preventDefault()
        inputDecimal()
        return
      }
      if (key === 'Enter' || key === '=') {
        event.preventDefault()
        handleEquals()
        return
      }
      if (key === 'Backspace') {
        event.preventDefault()
        handleBackspace()
        return
      }
      if (key === 'Escape') {
        event.preventDefault()
        resetAll()
        return
      }
      if (key === '+' || key === '-' || key === '*' || key === '/') {
        event.preventDefault()
        handleOperator(key as Operator)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    handleBackspace,
    handleEquals,
    handleOperator,
    inputDecimal,
    inputDigit,
    resetAll,
  ])

  return (
    <div className="app">
      <main className="calculator" aria-label="Calculator">
        <header className="header">
          <div>
            <p className="kicker">Calculator</p>
            <h1>Minimal</h1>
          </div>
          <span className="status">Ready</span>
        </header>

        <section className="display" aria-live="polite" aria-atomic="true">
          <div className="expression">{expression}</div>
          <div className="value" role="status">
            {display}
          </div>
        </section>

        <section className="grid">
          <button className="btn ghost" onClick={resetAll} aria-label="Clear">
            C
          </button>
          <button
            className="btn ghost"
            onClick={handleBackspace}
            aria-label="Backspace"
          >
            DEL
          </button>
          <button
            className="btn operator"
            onClick={() => handleOperator('/')}
            aria-label="Divide"
          >
            /
          </button>
          <button
            className="btn operator"
            onClick={() => handleOperator('*')}
            aria-label="Multiply"
          >
            *
          </button>

          {['7', '8', '9'].map((digit) => (
            <button key={digit} className="btn" onClick={() => inputDigit(digit)}>
              {digit}
            </button>
          ))}
          <button
            className="btn operator"
            onClick={() => handleOperator('-')}
            aria-label="Subtract"
          >
            -
          </button>

          {['4', '5', '6'].map((digit) => (
            <button key={digit} className="btn" onClick={() => inputDigit(digit)}>
              {digit}
            </button>
          ))}
          <button
            className="btn operator"
            onClick={() => handleOperator('+')}
            aria-label="Add"
          >
            +
          </button>

          {['1', '2', '3'].map((digit) => (
            <button key={digit} className="btn" onClick={() => inputDigit(digit)}>
              {digit}
            </button>
          ))}

          <button className="btn zero" onClick={() => inputDigit('0')}>
            0
          </button>
          <button className="btn" onClick={inputDecimal}>
            .
          </button>
          <button className="btn equals" onClick={handleEquals}>
            =
          </button>
        </section>
      </main>
    </div>
  )
}

export default App
