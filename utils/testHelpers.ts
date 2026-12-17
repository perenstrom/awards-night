import { auth0 } from '@/lib/auth0';

export const logInAs = (claims: Record<string, unknown> | null) => {
  vi.mocked(auth0.getSession).mockResolvedValue(
    claims && ({ user: { sub: 'auth0|1', ...claims } } as never)
  );
};

export const form = (fields: Record<string, string>) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => formData.set(key, value));
  return formData;
};
