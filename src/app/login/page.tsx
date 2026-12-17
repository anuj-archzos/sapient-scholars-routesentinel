import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Sign In — The Schrute Logistics',
};

export default function LoginPage() {
  return <LoginForm />;
}
