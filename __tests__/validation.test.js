import { validateLogin, validateSignup, validateEmail, hasErrors } from '../utils/validation';

describe('auth form validation (same rules as before the redesign)', () => {
  it('requires a valid email and a password to log in', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({ email: expect.any(String), password: expect.any(String) });
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toMatch(/valid/);
    expect(hasErrors(validateLogin({ email: ' a@b.co ', password: 'secret' }))).toBe(false);
  });

  it('validates every sign-up field', () => {
    const errors = validateSignup({ name: '', email: '', password: '', confirmPassword: '' });
    expect(Object.keys(errors).sort()).toEqual(['confirmPassword', 'email', 'name', 'password']);
  });

  it('enforces a 6-character password and matching confirmation', () => {
    expect(validateSignup({ name: 'A', email: 'a@b.co', password: '12345', confirmPassword: '12345' }).password).toMatch(/6/);
    expect(validateSignup({ name: 'A', email: 'a@b.co', password: '123456', confirmPassword: '1234567' }).confirmPassword).toMatch(/match/);
    expect(hasErrors(validateSignup({ name: 'A', email: 'a@b.co', password: '123456', confirmPassword: '123456' }))).toBe(false);
  });

  it('checks email presence and format', () => {
    expect(validateEmail('   ')).toMatch(/Enter/);
    expect(validateEmail('a@b')).toBeNull();
  });
});
