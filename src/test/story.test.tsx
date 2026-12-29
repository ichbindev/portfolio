import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Story from '../components/Story';
import story from '../content/story';

const setUp = () => {
  const onEnd = vi.fn();
  const { container } = render(<Story onEnd={onEnd} />);
  const current = () =>
    [...container.querySelectorAll<HTMLElement>('.scene.is-on')].map(
      (scene) => scene.dataset.scene
    );
  const swipe = (x: number, y: number) => {
    const target = container.querySelector('.story') as Element;
    const touch = { pointerType: 'touch', isPrimary: true };
    fireEvent.pointerDown(target, { ...touch, clientX: 200, clientY: 200 });
    fireEvent.pointerUp(target, {
      ...touch,
      clientX: 200 + x,
      clientY: 200 + y,
    });
  };
  const key = (name: RegExp) => screen.getByRole('button', { name });
  return { onEnd, current, swipe, key };
};

describe('Story', () => {
  it('goes through every scene and then on to the calculator', async () => {
    const { onEnd, current, key } = setUp();
    expect(current()).toEqual(['hero']);
    await userEvent.click(key(/Start/));
    for (const { scene, headline } of story) {
      expect(current()).toEqual([scene]);
      expect(screen.getByRole('status')).toHaveTextContent(
        headline.replace('\u2060', '').split(' ')[0]
      );
      expect(onEnd).not.toHaveBeenCalled();
      await userEvent.click(key(/Next|Zoom out/));
    }
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it('goes back, and keeps the focus on a key at the start', async () => {
    const { current, key } = setUp();
    await userEvent.click(key(/Start/));
    await userEvent.click(key(/Back/));
    expect(current()).toEqual(['hero']);
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(key(/Start/)).toHaveFocus();
  });

  it('keeps the focus on a key when the focused one goes away', async () => {
    const { current, key } = setUp();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await userEvent.click(key(/Combine them/));
    await userEvent.keyboard('{ArrowLeft}');
    expect(current()).toEqual(['tanso']);
    expect(key(/Next/)).toHaveFocus();
  });

  it('leaves the focus alone when it is elsewhere', async () => {
    const { current } = setUp();
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    expect(current()).toEqual(['hero']);
    expect(document.body).toHaveFocus();
  });

  it('leaves Shift and the arrow keys to text selection', async () => {
    const { current } = setUp();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(current()).toEqual(['hero']);
  });

  it('offers to play a scene again, but starts the next one fresh', async () => {
    const { key } = setUp();
    await userEvent.click(key(/Start/));
    await userEvent.click(key(/Next/));
    await userEvent.click(key(/Combine them/));
    expect(key(/Play again/)).toBeInTheDocument();
    await userEvent.click(key(/Next/));
    expect(key(/Move them all/)).toBeInTheDocument();
  });

  it('turns the page on a sideways swipe, and not on a scroll', () => {
    const { current, swipe } = setUp();
    swipe(-120, 10);
    expect(current()).toEqual(['tanso']);
    swipe(-60, 200);
    swipe(-10, 0);
    expect(current()).toEqual(['tanso']);
    swipe(120, 10);
    swipe(120, 10);
    expect(current()).toEqual(['hero']);
  });

  it('follows the arrow keys', async () => {
    const { current } = setUp();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}');
    expect(current()).toEqual(['tanso']);
  });
});
