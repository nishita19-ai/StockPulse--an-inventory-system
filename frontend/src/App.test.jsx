import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

// Mock the apiClient module
vi.mock('./api/apiClient', () => {
  return {
    default: {
      get: vi.fn((url) => {
        if (url === '/dashboard/stats') {
          return Promise.resolve({
            success: true,
            data: {
              total_products: 5,
              total_customers: 2,
              total_orders: 1,
              total_revenue: 1500.0,
              low_stock_count: 0,
              recent_orders: []
            }
          });
        }
        if (url === '/inventory/low-stock') {
          return Promise.resolve({
            success: true,
            data: []
          });
        }
        if (url === '/products') {
          return Promise.resolve({
            success: true,
            data: [
              {
                id: 'prod-1',
                name: 'Mock Product',
                sku: 'MOCK-SKU',
                description: 'Mock product description',
                price: 99.99,
                category: 'Mock Category',
                quantity: 10,
                low_stock_threshold: 3,
                is_low_stock: false
              }
            ]
          });
        }
        if (url === '/customers') {
          return Promise.resolve({
            success: true,
            data: []
          });
        }
        if (url === '/orders') {
          return Promise.resolve({
            success: true,
            data: []
          });
        }
        if (url === '/inventory') {
          return Promise.resolve({
            success: true,
            data: []
          });
        }
        return Promise.resolve({ success: true, data: [] });
      }),
      post: vi.fn(() => Promise.resolve({ success: true, data: {} })),
      patch: vi.fn(() => Promise.resolve({ success: true, data: {} })),
      put: vi.fn(() => Promise.resolve({ success: true, data: {} })),
      delete: vi.fn(() => Promise.resolve({ success: true, data: {} }))
    }
  };
});

describe('StockPulse App Layout and Routing Shell', () => {
  it('renders side bar branding and dashboard tab initially', async () => {
    render(<App />);
    
    // Check that branding is visible
    expect(screen.getAllByText('StockPulse')[0]).toBeInTheDocument();
    expect(screen.getByText('Inventory Suite')).toBeInTheDocument();
    
    // Wait for dashboard stats to render
    await waitFor(() => {
      expect(screen.getByText('Total Products')).toBeInTheDocument();
    });
    expect(screen.getByText('Total Customers')).toBeInTheDocument();
  });

  it('can navigate to Products tab', async () => {
    render(<App />);
    
    // Find Products navigation button and click it
    const productsNavBtn = screen.getAllByRole('button', { name: /Products/i })[0];
    fireEvent.click(productsNavBtn);
    
    // Check that Products header is displayed
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Products' })).toBeInTheDocument();
    });
    
    // Verify it lists the mock product from the API mock
    expect(await screen.findByText('Mock Product')).toBeInTheDocument();
    expect(screen.getByText('MOCK-SKU')).toBeInTheDocument();
  });
});
