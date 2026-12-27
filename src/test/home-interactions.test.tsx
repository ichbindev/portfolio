import { describe, it, expect } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt } from './utils';

const isOpen = () => document.querySelector('.page.is-open') !== null;
const panel = () => document.querySelector('#panel');
const navButton = (name: string) => screen.getByRole('button', { name });

const openWork = async () => {
  const user = userEvent.setup();
  renderAt('/');
  await user.click(navButton('Work'));
  return user;
};

describe('home page card', () => {
  it('starts folded, with the panel out of reach', () => {
    renderAt('/');
    expect(isOpen()).toBe(false);
    expect(panel()).toHaveAttribute('inert');
    expect(document.body).toHaveFocus();
  });

  it('opens a section from the nav and moves focus to its title', async () => {
    await openWork();
    expect(isOpen()).toBe(true);
    expect(panel()).not.toHaveAttribute('inert');
    expect(navButton('Work')).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('#work')).toBeVisible();
    expect(document.querySelector('#work-title')).toHaveFocus();
  });

  it('switches sections without closing first', async () => {
    const user = await openWork();
    await user.click(navButton('About'));

    expect(isOpen()).toBe(true);
    expect(document.querySelector('#about')).toBeVisible();
    expect(document.querySelector('#work')).not.toBeVisible();
    expect(document.querySelector('#about-title')).toHaveFocus();
  });

  it('closes with the close button and returns focus to the nav', async () => {
    const user = await openWork();
    await user.click(navButton('Close section'));

    expect(isOpen()).toBe(false);
    expect(navButton('Work')).toHaveFocus();
  });

  it('closes when the open section is selected again', async () => {
    const user = await openWork();
    await user.click(navButton('Work'));
    expect(isOpen()).toBe(false);
  });

  it('closes when Escape is pressed', async () => {
    const user = await openWork();
    await user.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
  });

  it('closes on a click around the card, but not inside it', async () => {
    const user = await openWork();

    await user.click(document.querySelector('#work-title') as Element);
    expect(isOpen()).toBe(true);

    await user.click(document.querySelector('.page') as Element);
    expect(isOpen()).toBe(false);
    expect(navButton('Work')).toHaveFocus();
  });

  it('stays open when a drag starts inside and ends outside', async () => {
    await openWork();
    const page = document.querySelector('.page') as Element;

    // The browser sends the click to the closest shared ancestor.
    fireEvent.pointerDown(document.querySelector('#work-title') as Element);
    fireEvent.pointerUp(page);
    fireEvent.click(page);

    expect(isOpen()).toBe(true);
  });

  it('stays open after a double click on the nav', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.dblClick(navButton('Work'));
    expect(isOpen()).toBe(true);
  });

  it('starts from the top each time a section opens', async () => {
    const user = await openWork();
    const scroller = document.querySelector('.panel__scroll') as Element;
    scroller.scrollTop = 200;

    await user.keyboard('{Escape}');
    await user.click(navButton('Work'));

    expect(scroller.scrollTop).toBe(0);
  });

  it('keeps a half-written message while visiting another section', async () => {
    const user = userEvent.setup();
    renderAt('/contact');
    await user.type(screen.getByLabelText('Message'), 'Hello');
    await user.click(navButton('Work'));
    await user.click(navButton('Contact'));

    expect(screen.getByLabelText('Message')).toHaveValue('Hello');
  });

  it('opens straight to contact on /contact without taking focus', () => {
    renderAt('/contact');
    expect(isOpen()).toBe(true);
    expect(document.querySelector('#contact')).toBeVisible();
    expect(document.body).toHaveFocus();
  });
});
