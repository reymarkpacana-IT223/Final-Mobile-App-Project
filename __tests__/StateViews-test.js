import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptyView, ErrorView, LoadingView } from '../src/components/StateViews';

it('LoadingView shows its message', async () => {
  await render(<LoadingView message="Loading menu…" />);
  expect(screen.getByText('Loading menu…')).toBeTruthy();
});

it('EmptyView runs its action', async () => {
  const onAction = jest.fn();
  await render(<EmptyView title="Your cart is empty" actionLabel="Browse menu" onAction={onAction} />);
  await fireEvent.press(screen.getByText('Browse menu'));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it('ErrorView shows the error and retries', async () => {
  const onRetry = jest.fn();
  await render(<ErrorView message="No internet connection." onRetry={onRetry} />);
  expect(screen.getByText('No internet connection.')).toBeTruthy();
  await fireEvent.press(screen.getByText('Try again'));
  expect(onRetry).toHaveBeenCalledTimes(1);
});
