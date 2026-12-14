import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import ProductCard from '../components/ProductCard.jsx'

jest.mock('../utils/indexedDB.js', () => ({
  useIndexedDbMedia: (_mediaId, fallbackUrl) => ({ url: fallbackUrl || '' }),
}))

jest.mock('../context/DemoDataContext.jsx', () => ({
  useDemoData: () => ({
    getProfile: (email) =>
      email === 'builder@example.com'
        ? { displayName: 'Aarav Builder', username: 'aaravb' }
        : null,
  }),
}))

const sampleProduct = {
  id: 'prod-1',
  name: 'QueryLens',
  tagline: 'Visual SQL profiler for local MySQL databases.',
  categories: ['Developer Tools', 'Databases'],
  stage: 'Public Beta',
  creatorEmail: 'builder@example.com',
  enrollmentCount: 4,
  enrollmentLimit: 10,
  enrollmentPaused: false,
}

describe('ProductCard UI component', () => {
  test('renders product title, tagline, categories, and builder link in feed variant', () => {
    render(
      <MemoryRouter>
        <ProductCard product={sampleProduct} variant="feed" isBestOfWeek />
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: 'QueryLens' })).toHaveAttribute('href', '/products/prod-1')
    expect(screen.getByText('Visual SQL profiler for local MySQL databases.')).toBeInTheDocument()
    expect(screen.getByText('Best of Week')).toBeInTheDocument()
    expect(screen.getByText('Developer Tools')).toBeInTheDocument()
    expect(screen.getByText('Databases')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Aarav Builder' })).toHaveAttribute('href', '/u/aaravb')
  })

  test('shows paused status when enrollmentPaused is true', () => {
    render(
      <MemoryRouter>
        <ProductCard product={{ ...sampleProduct, enrollmentPaused: true }} variant="feed" />
      </MemoryRouter>
    )

    expect(screen.getByText(/enrollment paused/i)).toBeInTheDocument()
  })

  test('returns null when product prop is omitted', () => {
    const { container } = render(
      <MemoryRouter>
        <ProductCard product={null} />
      </MemoryRouter>
    )
    expect(container.firstChild).toBeNull()
  })
})
