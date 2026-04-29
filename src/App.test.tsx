import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { MOCK_JOURNEY_GRAPH } from './data/fixtures';
import { fetchJourneyGraph } from './services/api';

vi.mock('./services/api', () => {
  return {
    fetchJourneyGraph: vi.fn(),
  };
});

describe('App', () => {
  const mockedFetchJourneyGraph = vi.mocked(fetchJourneyGraph);

  beforeEach(() => {
    mockedFetchJourneyGraph.mockReset();
    mockedFetchJourneyGraph.mockResolvedValue({
      data: MOCK_JOURNEY_GRAPH,
      source: 'mock',
      notice: undefined,
    });
  });

  it('maps a field from the modal and updates the selected form state', async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Form D' })).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: 'Map field' })[1]!);

    await user.click(screen.getByRole('button', { name: 'Pick Form B.dynamic_object' }));
    await user.click(screen.getByRole('button', { name: 'Use source' }));

    expect(await screen.findByText('Form B.dynamic_object')).toBeInTheDocument();
  });

  it('clears an existing mapping', async () => {
    const user = userEvent.setup();

    render(<App />);

    const clearButton = await screen.findByLabelText('Clear mapping for email');
    const emailCard = clearButton.closest('.card') as HTMLElement | null;

    expect(emailCard).not.toBeNull();
    await user.click(clearButton);

    expect(screen.queryByText('Form A.email')).not.toBeInTheDocument();
    expect(within(emailCard!).getByText('No mapping selected.')).toBeInTheDocument();
    expect(within(emailCard!).getByRole('button', { name: 'Map field' })).toBeInTheDocument();
  });

  it('toggles prefill off and disables field actions', async () => {
    const user = userEvent.setup();

    render(<App />);

    const toggle = await screen.findByLabelText('Toggle prefill for Form D');
    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveTextContent('Prefill off');
    expect(screen.getAllByRole('button', { name: 'Map field' })[0]).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Edit mapping' })).toBeDisabled();
  });

  it('filters modal options from the search input', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click((await screen.findAllByRole('button', { name: 'Map field' }))[1]!);
    await user.type(screen.getByPlaceholderText('Search fields'), 'dynamic_object');

    expect(screen.getByRole('button', { name: 'Pick Form B.dynamic_object' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pick Form B.button' })).not.toBeInTheDocument();
  });

  it('shows an empty state when modal search has no matches', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click((await screen.findAllByRole('button', { name: 'Map field' }))[0]!);
    await user.type(screen.getByPlaceholderText('Search fields'), 'no-such-field');

    expect(screen.getByText('No matching fields.')).toBeInTheDocument();
  });

  it('shows an empty app state when no forms are returned', async () => {
    mockedFetchJourneyGraph.mockResolvedValueOnce({
      data: {
        forms: [],
        edges: [],
        globalGroups: [],
        sourceProviderIds: ['dependency', 'global'],
      },
      source: 'mock',
      notice: undefined,
    });

    render(<App />);

    expect(await screen.findByText('Unable to load data.')).toBeInTheDocument();
  });

  it('shows an error state when loading fails', async () => {
    mockedFetchJourneyGraph.mockRejectedValueOnce(new Error('Network failed'));

    render(<App />);

    expect(await screen.findByText('Network failed')).toBeInTheDocument();
  });
});
