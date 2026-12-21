import { render } from '@testing-library/react'

import { GoogleAnalytics } from './GoogleAnalytics'

describe('GoogleAnalytics', () => {
  it('renders nothing without a measurement ID', () => {
    // Arrange
    const measurementId = null

    // Act
    const { container } = render(
      <GoogleAnalytics measurementId={measurementId} />,
    )

    // Assert
    expect(container).toBeEmptyDOMElement()
  })
})
