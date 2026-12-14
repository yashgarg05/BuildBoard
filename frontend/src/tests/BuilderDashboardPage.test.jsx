import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import BuilderDashboardPage from '../pages/BuilderDashboardPage.jsx'

const mockAuthState = { user: null }
const mockDemoData = {
  getUserProducts: jest.fn(() => []),
  loadServerProducts: jest.fn(),
  getProductViewCount: jest.fn(() => 0),
  getProductEnrollmentCount: jest.fn(() => 0),
  getProductFeedback: jest.fn(() => []),
  loadProductFeedback: jest.fn(),
  replyToFeedback: jest.fn(),
  toggleFeedbackHelpful: jest.fn(),
  updateProduct: jest.fn(),
  deleteProduct: jest.fn(),
  toggleProductEnrollment: jest.fn(),
  getProfile: jest.fn(() => ({ displayName: 'Laksh Builder', username: 'laksh' })),
}

jest.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => mockAuthState,
}))

jest.mock('../context/DemoDataContext.jsx', () => ({
  useDemoData: () => mockDemoData,
}))

jest.mock('../components/Navbar.jsx', () => function MockNavbar() {
  return <nav data-testid="mock-navbar">Navbar</nav>
})

jest.mock('../components/Footer.jsx', () => function MockFooter() {
  return <footer data-testid="mock-footer">Footer</footer>
})

jest.mock('../components/ExportFeedbackMenu.jsx', () => function MockExportMenu() {
  return <div data-testid="mock-export-menu" />
})

describe('BuilderDashboardPage UI & Dashboard component set', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders sign-in gate when user is unauthenticated', () => {
    mockAuthState.user = null

    render(
      <MemoryRouter>
        <BuilderDashboardPage />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /sign in to view your dashboard/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in to continue/i })).toBeInTheDocument()
  })

  test('renders builder listings, aggregate metrics, and filters feedback by category', async () => {
    const user = userEvent.setup()
    mockAuthState.user = { email: 'laksh@example.com' }

    const products = [
      {
        id: 'p1',
        slug: 'query-lens',
        name: 'QueryLens',
        tagline: 'Inspect slow SQL queries.',
        audience: 'Backend Developers',
        feedbackRequest: 'Check filter ergonomics',
        categories: ['Developer Tools'],
        stage: 'Working prototype',
      },
    ]

    const feedbackNotes = [
      {
        id: 'fb1',
        category: 'Bug or issue',
        experience: 'Export button overflows on narrow mobile viewports.',
        testerName: 'Riya',
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'fb2',
        category: 'Feature idea',
        experience: 'Add keyboard shortcut for clearing filters.',
        testerName: 'Kabir',
        createdAt: '2026-12-02T10:00:00.000Z',
      },
    ]

    mockDemoData.getUserProducts.mockReturnValue(products)
    mockDemoData.getProductViewCount.mockReturnValue(42)
    mockDemoData.getProductEnrollmentCount.mockReturnValue(9)
    mockDemoData.getProductFeedback.mockReturnValue(feedbackNotes)

    render(
      <MemoryRouter>
        <BuilderDashboardPage />
      </MemoryRouter>
    )

    expect(screen.getByText('Laksh Builder')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /prototype activity &/i })).toBeInTheDocument()
    expect(screen.getAllByText('QueryLens').length).toBeGreaterThan(0)
    expect(screen.getAllByText('42').length).toBeGreaterThanOrEqual(2)
    expect(screen.getAllByText('9').length).toBeGreaterThanOrEqual(2)

    expect(screen.getByText(/export button overflows on narrow mobile viewports/i)).toBeInTheDocument()
    expect(screen.getByText(/add keyboard shortcut for clearing filters/i)).toBeInTheDocument()

    const categoryFilter = screen.getByRole('combobox', { name: /filter by feedback category/i })
    await user.selectOptions(categoryFilter, 'Bug or issue')

    expect(screen.getByText(/export button overflows on narrow mobile viewports/i)).toBeInTheDocument()
    expect(screen.queryByText(/add keyboard shortcut for clearing filters/i)).not.toBeInTheDocument()
  })
})
