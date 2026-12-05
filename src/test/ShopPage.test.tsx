import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShopPage } from '../pages/ShopPage';
import { renderWithProviders } from './test-utils';
import { DEMO_PRODUCTS, CATEGORIES } from '../data/products';

describe('ShopPage Expandable Category Filter Accordion', () => {
  it('renders all 6 main categories in collapsed state with chevrons and names only', () => {
    renderWithProviders(<ShopPage />);

    expect(screen.getByRole('heading', { level: 2, name: /Categories/i })).toBeInTheDocument();

    // Verify all 6 category buttons are present
    CATEGORIES.forEach((cat) => {
      const catButton = screen.getByRole('button', { name: new RegExp(cat.name, 'i') });
      expect(catButton).toBeInTheDocument();
      expect(catButton).toHaveAttribute('aria-expanded', 'false');
    });

    // Subcategories should NOT be visible when collapsed
    expect(screen.queryByText('Pillows & Cushions')).not.toBeInTheDocument();
    expect(screen.queryByText('Bedsheets & Bedding Sets')).not.toBeInTheDocument();

    // Clear filters button should not be present initially
    expect(screen.queryByRole('button', { name: /Clear filters/i })).not.toBeInTheDocument();
  });

  it('expands subcategories when category heading is clicked and collapses when clicked again', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);

    const beddingBtn = screen.getByRole('button', { name: /Bedding & Comfort/i });
    expect(beddingBtn).toHaveAttribute('aria-expanded', 'false');

    // Click to expand
    await user.click(beddingBtn);
    expect(beddingBtn).toHaveAttribute('aria-expanded', 'true');

    // Subcategories should now be visible with circular checkboxes
    expect(screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Pillows & Cushions/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Blankets & Comforters/i })).toBeInTheDocument();

    // Click again to collapse
    await user.click(beddingBtn);
    expect(beddingBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Bedsheets & Bedding Sets')).not.toBeInTheDocument();
  });

  it('supports selecting multiple subcategories with circular checkboxes and filters products dynamically', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);

    // Expand Bedding & Comfort
    await user.click(screen.getByRole('button', { name: /Bedding & Comfort/i }));

    // Select two subcategories
    const bedsheetsCheckbox = screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i });
    const pillowsCheckbox = screen.getByRole('checkbox', { name: /Pillows & Cushions/i });

    expect(bedsheetsCheckbox).toHaveAttribute('aria-checked', 'false');
    await user.click(bedsheetsCheckbox);
    expect(bedsheetsCheckbox).toHaveAttribute('aria-checked', 'true');

    expect(pillowsCheckbox).toHaveAttribute('aria-checked', 'false');
    await user.click(pillowsCheckbox);
    expect(pillowsCheckbox).toHaveAttribute('aria-checked', 'true');

    // Active filter chips should appear above products
    const activeChips = screen.getByTestId('active-filter-chips');
    expect(within(activeChips).getByText('Bedsheets & Bedding Sets')).toBeInTheDocument();
    expect(within(activeChips).getByText('Pillows & Cushions')).toBeInTheDocument();

    // Catalog should only show products matching those subcategories
    const matchingCount = DEMO_PRODUCTS.filter(
      (p) => p.subcategory === 'Bedsheets & Bedding Sets' || p.subcategory === 'Pillows & Cushions'
    ).length;
    expect(screen.getByTestId('shop-results-count')).toHaveTextContent(new RegExp(`Showing\\s+${matchingCount}\\s+items`));
    expect(screen.getByTestId('shop-filtered-subcategories')).toHaveTextContent(/filtered by\s+2\s+subcategories/i);

    // Unobtrusive Clear filters button appears in the sidebar
    expect(screen.getByRole('button', { name: /Clear filters/i })).toBeInTheDocument();
  });

  it('retains selected subcategories when an accordion row is collapsed and reopened', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);

    // Expand and select
    const beddingBtn = screen.getByRole('button', { name: /Bedding & Comfort/i });
    await user.click(beddingBtn);
    const bedsheetsCheckbox = screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i });
    await user.click(bedsheetsCheckbox);
    expect(bedsheetsCheckbox).toHaveAttribute('aria-checked', 'true');

    // Collapse category
    await user.click(beddingBtn);
    expect(beddingBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('checkbox', { name: /Bedsheets & Bedding Sets/i })).not.toBeInTheDocument();

    // Filtering should still be active in chips
    const activeChips = screen.getByTestId('active-filter-chips');
    expect(within(activeChips).getByText('Bedsheets & Bedding Sets')).toBeInTheDocument();

    // Reopen category
    await user.click(beddingBtn);
    expect(beddingBtn).toHaveAttribute('aria-expanded', 'true');
    const reopenedCheckbox = screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i });
    expect(reopenedCheckbox).toHaveAttribute('aria-checked', 'true');
  });

  it('supports selecting subcategories across multiple categories simultaneously and clears all', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);

    // Expand and select from Bedding
    await user.click(screen.getByRole('button', { name: /Bedding & Comfort/i }));
    await user.click(screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i }));

    // Expand and select from Bath
    await user.click(screen.getByRole('button', { name: /Bath & Personal Care/i }));
    await user.click(screen.getByRole('checkbox', { name: /Oral Care/i }));

    // Both categories remain expanded simultaneously
    expect(screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Oral Care/i })).toBeInTheDocument();

    // Active filters display both
    const activeChips = screen.getByTestId('active-filter-chips');
    expect(within(activeChips).getByText('Bedsheets & Bedding Sets')).toBeInTheDocument();
    expect(within(activeChips).getByText('Oral Care')).toBeInTheDocument();

    // Click Clear filters button in sidebar
    const clearFiltersBtn = screen.getByRole('button', { name: /Clear filters/i });
    await user.click(clearFiltersBtn);

    // Filters should be cleared and full product count restored
    expect(screen.queryByTestId('active-filter-chips')).not.toBeInTheDocument();
    expect(screen.getByTestId('shop-results-count')).toHaveTextContent(new RegExp(`Showing\\s+${DEMO_PRODUCTS.length}\\s+items`));
    expect(screen.queryByRole('button', { name: /Clear filters/i })).not.toBeInTheDocument();
  });

  it('allows deselecting a subcategory by clicking it again or removing its chip', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShopPage />);

    // Expand Bedding & Comfort and select
    await user.click(screen.getByRole('button', { name: /Bedding & Comfort/i }));
    const bedsheetsCheckbox = screen.getByRole('checkbox', { name: /Bedsheets & Bedding Sets/i });
    await user.click(bedsheetsCheckbox);

    // Active chip is present
    const chipRemoveBtn = screen.getByRole('button', { name: /Remove Bedsheets & Bedding Sets filter/i });
    expect(chipRemoveBtn).toBeInTheDocument();

    // Click chip remove button
    await user.click(chipRemoveBtn);

    // Checkbox should now be unchecked
    expect(bedsheetsCheckbox).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('button', { name: /Remove Bedsheets & Bedding Sets filter/i })).not.toBeInTheDocument();
    expect(screen.getByTestId('shop-results-count')).toHaveTextContent(new RegExp(`Showing\\s+${DEMO_PRODUCTS.length}\\s+items`));
  });
});
