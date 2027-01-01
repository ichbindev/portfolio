import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

/**
 * Contact form backed by Netlify Forms.
 *
 * Netlify has no client SDK and no API key: the browser POSTs form-encoded
 * data to any path on the site and Netlify intercepts it, matching on the
 * `form-name` field. The form it matches against is the static stub in
 * index.html, which Netlify's build-time scanner picks up — field names here
 * must stay in step with it.
 *
 * Netlify rejects JSON, so the body is URL-encoded.
 */
const FORM_NAME = 'contact';
const ENDPOINT = '/';

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Deliberately permissive. The browser's own `type="email"` check and the
 * server are the real gates; this only catches obvious typos without
 * rejecting addresses that are valid but unusual.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (name: string, email: string, message: string): Errors => {
  const errors: Errors = {};
  if (!name.trim()) errors.name = 'Please enter your name.';
  if (!email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'That does not look like an email address.';
  }
  if (!message.trim()) errors.message = 'Please enter a message.';
  return errors;
};

const ContactForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});

  /**
   * Honeypot. Bots fill every field they find; people never see this one, so
   * anything in it means the submission is automated. Netlify drops these
   * server-side too (netlify-honeypot on the stub form), but checking here
   * saves the round trip.
   */
  const [botField, setBotField] = useState('');

  // Ids must be unique per instance and stable across server and client
  // render, or hydration mismatches the label/input pairs.
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;
  const messageId = `${id}-message`;

  // One ref per field. The inputs are always mounted, so the first invalid
  // one can be focused synchronously without waiting for a re-render.
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const successRef = useRef<HTMLDivElement>(null);
  const shouldFocusName = useRef(false);

  // The form and its confirmation replace each other, taking the focused
  // button with them, so focus has to be carried across by hand.
  useEffect(() => {
    if (status === 'success') {
      successRef.current?.focus();
    } else if (shouldFocusName.current) {
      shouldFocusName.current = false;
      nameRef.current?.focus();
    }
  }, [status]);

  const reset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    if (botField) {
      // Pretend it worked rather than telling a bot what gave it away.
      setStatus('success');
      reset();
      return;
    }

    const nextErrors = validate(name, email, message);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      // Move focus to the first problem so keyboard and screen reader users
      // are not left guessing why nothing was sent.
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else messageRef.current?.focus();
      return;
    }

    setErrors({});
    setStatus('submitting');

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          'form-name': FORM_NAME,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }).toString(),
      });

      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}`);
      }

      setStatus('success');
      reset();
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div
        ref={successRef}
        className="form__success"
        role="status"
        tabIndex={-1}
      >
        <p>Thank you for reaching out. I will be in touch as soon as I can.</p>
        <button
          type="button"
          className="button"
          onClick={() => {
            shouldFocusName.current = true;
            setStatus('idle');
          }}
        >
          Send another
        </button>
      </div>
    );
  }

  const submitting = status === 'submitting';

  return (
    <form
      className="form"
      name={FORM_NAME}
      method="post"
      onSubmit={onSubmit}
      noValidate
    >
      {/* Netlify matches the submission to the stub form by this field. */}
      <input type="hidden" name="form-name" value={FORM_NAME} />

      <p hidden>
        <label>
          Leave this field empty
          <input
            type="text"
            name="bot-field"
            tabIndex={-1}
            autoComplete="off"
            value={botField}
            onChange={(event) => setBotField(event.target.value)}
          />
        </label>
      </p>

      {/* Fields are read-only while sending, not `disabled`, which would drop
          the focus of whoever sent the form with Enter. */}
      <div className="field field--half">
        <label htmlFor={nameId}>Name</label>
        <input
          type="text"
          name="name"
          id={nameId}
          autoComplete="name"
          value={name}
          readOnly={submitting}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          ref={nameRef}
          onChange={(event) => setName(event.target.value)}
        />
        {errors.name && (
          <small id={`${nameId}-error`} className="form-error">
            {errors.name}
          </small>
        )}
      </div>

      <div className="field field--half">
        <label htmlFor={emailId}>Email</label>
        <input
          type="email"
          name="email"
          id={emailId}
          autoComplete="email"
          value={email}
          readOnly={submitting}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
          ref={emailRef}
          onChange={(event) => setEmail(event.target.value)}
        />
        {errors.email && (
          <small id={`${emailId}-error`} className="form-error">
            {errors.email}
          </small>
        )}
      </div>

      <div className="field">
        <label htmlFor={messageId}>Message</label>
        <textarea
          name="message"
          id={messageId}
          rows={4}
          value={message}
          readOnly={submitting}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${messageId}-error` : undefined}
          ref={messageRef}
          onChange={(event) => setMessage(event.target.value)}
        />
        {errors.message && (
          <small id={`${messageId}-error`} className="form-error">
            {errors.message}
          </small>
        )}
      </div>

      {/* Announced to screen readers without stealing focus. */}
      <p role="alert" className="form-error">
        {status === 'error' &&
          'Something went wrong sending your message. Please try again, or email me directly.'}
      </p>

      <div className="form__actions">
        <button
          type="submit"
          className="button"
          // Not `disabled`, which would drop focus. onSubmit ignores repeats.
          aria-disabled={submitting}
        >
          {submitting ? 'Sending…' : 'Send Message'}
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            reset();
            setStatus('idle');
          }}
          disabled={submitting}
        >
          Reset
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
