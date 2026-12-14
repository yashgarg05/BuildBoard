import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PasswordInput from '../components/PasswordInput.jsx'

function ControlledPasswordField({ hasError = false }) {
  const [value, setValue] = useState('')
  return (
    <PasswordInput
      id="test-password"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      hasError={hasError}
    />
  )
}

describe('PasswordInput UI component', () => {
  test('toggles password visibility and updates typed value', async () => {
    const user = userEvent.setup()
    render(<ControlledPasswordField />)

    const input = document.getElementById('test-password')
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveAttribute('aria-invalid', 'false')

    await user.type(input, 'secret123')
    expect(input).toHaveValue('secret123')

    const showButton = screen.getByRole('button', { name: /show password/i })
    await user.click(showButton)

    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /hide password/i }))
    expect(input).toHaveAttribute('type', 'password')
  })

  test('marks input as aria-invalid when hasError is true', () => {
    render(<ControlledPasswordField hasError />)
    const input = document.getElementById('test-password')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })
})
