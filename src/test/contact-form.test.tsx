import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from '../components/ContactForm';
import template from '../../index.html?raw';

const fill = async (
  user: ReturnType<typeof userEvent.setup>,
  { name = 'Ada', email = 'ada@example.com', message = 'Hello' } = {}
) => {
  if (name) await user.type(screen.getByLabelText('Name'), name);
  if (email) await user.type(screen.getByLabelText('Email'), email);
  if (message) await user.type(screen.getByLabelText('Message'), message);
};

const lastRequest = () => {
  const mock = vi.mocked(globalThis.fetch);
  const [url, init] = mock.mock.calls[0] as [string, RequestInit];
  return { url, init, body: new URLSearchParams(init.body as string) };
};

describe('ContactForm', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('posts form-encoded data Netlify can match to the stub form', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(1));

    const { url, init, body } = lastRequest();
    expect(url).toBe('/');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe(
      'application/x-www-form-urlencoded'
    );
    // Netlify routes the submission by this field; without it the POST 404s.
    expect(body.get('form-name')).toBe('contact');
    expect(body.get('name')).toBe('Ada');
    expect(body.get('email')).toBe('ada@example.com');
    expect(body.get('message')).toBe('Hello');
  });

  // A disabled field would lose the focus of whoever sent the form with Enter.
  it('locks the fields while sending without disabling them', async () => {
    globalThis.fetch = vi.fn(() => new Promise<Response>(() => {}));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.type(screen.getByLabelText('Name'), '{Enter}');
    for (const label of ['Name', 'Email', 'Message']) {
      expect(screen.getByLabelText(label)).toBeEnabled();
      expect(screen.getByLabelText(label)).toHaveAttribute('readonly');
    }
  });

  // Netlify drops any field its static copy of the form does not declare.
  it('has the same visible fields as the stub Netlify scans', () => {
    const { container } = render(<ContactForm />);
    const names = (root: ParentNode) =>
      [...root.querySelectorAll('form [name]')]
        .map((field) => field.getAttribute('name'))
        .filter((name) => name !== 'form-name')
        .sort();

    const stub = new DOMParser().parseFromString(template, 'text/html');
    expect(names(stub)).toEqual(names(container));
    expect(names(stub)).toContain('message');
  });

  it('confirms success and lets the visitor send another', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /thank you for reaching out/i
    );
    expect(screen.getByRole('status')).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Send another' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('reports a failed submission instead of claiming success', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /something went wrong/i
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    // The visitor's text must survive a failure so they can retry.
    expect(screen.getByLabelText('Message')).toHaveValue('Hello');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('reports a network error instead of claiming success', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('offline'));
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /something went wrong/i
    );
  });

  it('blocks empty submissions and sends nothing', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    expect(
      screen.getByText('Please enter your email address.')
    ).toBeInTheDocument();
    expect(screen.getByText('Please enter a message.')).toBeInTheDocument();
    // Focus lands on the first problem.
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('rejects a malformed email address', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user, { email: 'not-an-email' });
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(
      screen.getByText('That does not look like an email address.')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('links each error to its field for assistive technology', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    const nameInput = screen.getByLabelText('Name');
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    const describedBy = nameInput.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy as string)).toHaveTextContent(
      'Please enter your name.'
    );
  });

  it('silently drops a submission that filled the honeypot', async () => {
    const user = userEvent.setup();
    const { container } = render(<ContactForm />);
    await fill(user);

    const honeypot = container.querySelector<HTMLInputElement>(
      'input[name="bot-field"]'
    );
    expect(honeypot).not.toBeNull();

    // The honeypot lives inside a `hidden` subtree, so a real person cannot
    // reach it -- that is the whole point, and user-event rightly refuses to
    // type into it. Drive it the way an actual bot does: set the value and let
    // React see the change. `fireEvent` skips the visibility checks that
    // `user.type` enforces.
    fireEvent.change(honeypot as HTMLInputElement, {
      target: { value: 'i am a bot' },
    });
    expect(honeypot).toHaveValue('i am a bot');

    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    // Looks like success to the bot, but nothing was sent.
    expect(await screen.findByRole('status')).toBeInTheDocument();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('clears the form on reset without sending', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveValue('');
    expect(screen.getByLabelText('Message')).toHaveValue('');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('trims whitespace before sending', async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await fill(user, { name: '  Ada  ', email: '  ada@example.com  ' });
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
    const { body } = lastRequest();
    expect(body.get('name')).toBe('Ada');
    expect(body.get('email')).toBe('ada@example.com');
  });
});
