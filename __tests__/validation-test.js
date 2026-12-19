import { hasErrors, validateCheckout, validateLogin, validateRegister } from '../src/utils/validation';

describe('validateLogin', () => {
  it('requires email and password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Email is required.',
      password: 'Password is required.',
    });
  });

  it('rejects an invalid email', () => {
    expect(validateLogin({ email: 'juan@', password: 'x' }).email).toBe('Enter a valid email address.');
  });

  it('accepts valid input', () => {
    expect(hasErrors(validateLogin({ email: 'juan@mail.com', password: 'secret1' }))).toBe(false);
  });
});

describe('validateRegister', () => {
  const valid = { name: 'Juan', email: 'juan@mail.com', password: 'secret1', confirmPassword: 'secret1' };

  it('accepts valid input', () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it('checks password length, content and confirmation', () => {
    expect(validateRegister({ ...valid, password: 'abc', confirmPassword: 'abc' }).password).toMatch(/at least 6/);
    expect(validateRegister({ ...valid, password: 'abcdefg', confirmPassword: 'abcdefg' }).password).toMatch(/letters and numbers/);
    expect(validateRegister({ ...valid, confirmPassword: 'other1' }).confirmPassword).toBe('Passwords do not match.');
  });

  it('requires a name', () => {
    expect(validateRegister({ ...valid, name: ' ' }).name).toBeDefined();
  });
});

describe('validateCheckout', () => {
  const valid = { name: 'Juan', phone: '09171234567', address: '123 Rizal St, Cebu City' };

  it('accepts valid PH mobile numbers', () => {
    expect(validateCheckout(valid)).toEqual({});
    expect(validateCheckout({ ...valid, phone: '+639171234567' })).toEqual({});
    expect(validateCheckout({ ...valid, phone: '0917-123-4567' })).toEqual({});
  });

  it('rejects bad phone numbers and short addresses', () => {
    const errors = validateCheckout({ name: 'J', phone: '12345', address: 'Cebu' });
    expect(Object.keys(errors).sort()).toEqual(['address', 'name', 'phone']);
  });
});
