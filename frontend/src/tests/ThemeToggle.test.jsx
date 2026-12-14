import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { ThemeProvider } from '../context/ThemeContext.jsx'

describe('ThemeToggle UI component', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  test('renders light mode state by default and toggles to dark mode on click', async () => {
    const user = userEvent.setup()

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )

    const toggleBtn = screen.getByRole('button', { name: /switch to dark mode/i })
    expect(toggleBtn).toBeInTheDocument()
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Dark')).toBeInTheDocument()

    await user.click(toggleBtn)

    const updatedBtn = screen.getByRole('button', { name: /switch to light mode/i })
    expect(updatedBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Light')).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
  })
})
