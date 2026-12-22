import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomePage } from './HomePage';
import { renderWithProviders } from '../test/renderWithProviders';

// Date inputs: set the value directly (typing into type="date" is unreliable in jsdom)
const setDate = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });

describe('HomePage search', () => {
  it('goes to the results page with city and dates in the URL', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await user.type(screen.getByLabelText('City'), 'London');
    setDate(screen.getByLabelText('From'), '2027-01-10');
    setDate(screen.getByLabelText('To'), '2027-01-12');
    await user.click(screen.getByRole('button', { name: 'Find Matches' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/results?city=London&from=2027-01-10&to=2027-01-12');
  });

  it('stays on the page when the city is empty', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    setDate(screen.getByLabelText('From'), '2027-01-10');
    setDate(screen.getByLabelText('To'), '2027-01-12');
    await user.click(screen.getByRole('button', { name: 'Find Matches' }));

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('the Today chip fills both dates with today', async () => {
    // Pin "today" to Wed 13 Jan 2027; fake only Date so user-event's timers still work
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2027, 0, 13, 12, 0));
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await user.click(screen.getByRole('button', { name: 'Today' }));

    expect(screen.getByLabelText('From')).toHaveValue('2027-01-13');
    expect(screen.getByLabelText('To')).toHaveValue('2027-01-13');
  });

  it('multi-game search puts every stop in the URL, in trip order', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await user.click(screen.getByRole('button', { name: 'Multiple Games' }));
    const cities = screen.getAllByLabelText('City');
    const froms = screen.getAllByLabelText('From');
    const tos = screen.getAllByLabelText('To');

    await user.type(cities[0], 'London');
    setDate(froms[0], '2027-01-10');
    setDate(tos[0], '2027-01-11');
    await user.type(cities[1], 'Paris');
    setDate(froms[1], '2027-01-12');
    setDate(tos[1], '2027-01-13');
    await user.click(screen.getByRole('button', { name: 'Find Matches' }));

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/results?mode=multi&city=London&from=2027-01-10&to=2027-01-11&city=Paris&from=2027-01-12&to=2027-01-13'
    );
  });
});
