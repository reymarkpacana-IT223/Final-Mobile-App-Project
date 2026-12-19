import { fireEvent, render, screen } from '@testing-library/react-native';
import TextField from '../src/components/TextField';

describe('TextField password eye button', () => {
  it('hides the password by default and shows it when the eye is pressed', async () => {
    await render(<TextField label="Password" value="secret1" onChangeText={() => {}} secureTextEntry />);

    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByLabelText('Show Password'));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);

    await fireEvent.press(screen.getByLabelText('Hide Password'));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  });

  it('has no eye button on normal fields', async () => {
    await render(<TextField label="Email" value="" onChangeText={() => {}} />);
    expect(screen.queryByLabelText('Show Email')).toBeNull();
  });
});
