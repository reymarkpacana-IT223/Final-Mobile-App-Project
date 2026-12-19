import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import LoginScreen from '../src/app/login';

const mockSignIn = jest.fn();

jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ signIn: mockSignIn, isConfigured: true }),
}));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('expo-router',() => ({ router: { push: jest.fn(), back: jest.fn() } }));

beforeEach(() => mockSignIn.mockReset());

describe('LoginScreen', () => {
  it('shows validation errors and does not call the backend', async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByTestId('login-button'));

    expect(screen.getByText('Email is required.')).toBeTruthy();
    expect(screen.getByText('Password is required.')).toBeTruthy();
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('logs in with valid input', async () => {
    mockSignIn.mockResolvedValue();
    await render(<LoginScreen />);

    await fireEvent.changeText(screen.getByLabelText('Email'), '  juan@mail.com ');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret1');
    await fireEvent.press(screen.getByTestId('login-button'));

    await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('juan@mail.com', 'secret1'));
  });

  it('shows the backend error message', async () => {
    mockSignIn.mockRejectedValue(new Error('Wrong email or password.'));
    await render(<LoginScreen />);

    await fireEvent.changeText(screen.getByLabelText('Email'), 'juan@mail.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'bad');
    await fireEvent.press(screen.getByTestId('login-button'));

    expect(await screen.findByText('Wrong email or password.')).toBeTruthy();
  });
});
