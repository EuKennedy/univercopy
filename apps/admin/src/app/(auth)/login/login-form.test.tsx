import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'

import messages from '../../../../messages/pt-BR.json'
import { LoginForm } from './login-form'

const oauth2 = vi.fn()
const nav = vi.hoisted(() => ({ query: '' }))

vi.mock('@/lib/auth-client', () => ({
  authClient: { signIn: { email: vi.fn(), magicLink: vi.fn(), oauth2: (b: unknown) => oauth2(b) } },
}))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.query),
}))

const show = (query = '') => {
  nav.query = query
  render(
    <NextIntlClientProvider locale="pt-BR" messages={messages}>
      <LoginForm />
    </NextIntlClientProvider>,
  )
}

describe('Entrar com o univerhub', () => {
  afterEach(() => {
    cleanup()
    oauth2.mockReset()
  })

  it('starts at the hub and comes back to the page the person wanted', async () => {
    oauth2.mockResolvedValue({ error: null })
    show('next=/lizzon/blog')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com o univerhub' }))
    await waitFor(() =>
      expect(oauth2).toHaveBeenCalledWith({
        providerId: 'univerhub',
        callbackURL: '/lizzon/blog',
        errorCallbackURL: '/login',
      }),
    )
  })

  it('explains why the hub did not sign in', () => {
    show('error=signup_disabled')
    expect(screen.getByRole('alert').textContent).toContain('ainda não tem conta no UniverCopy')
  })

  it('says so when the hub cannot be reached', async () => {
    oauth2.mockResolvedValue({ error: { message: 'x' } })
    show()
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com o univerhub' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível entrar')
  })
})
