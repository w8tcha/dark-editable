import { afterEach, describe, expect, it, vi } from 'vitest';
import DarkEditable from '../src/dark-editable.ts';
import BaseMode from '../src/Modes/BaseMode.ts';
import { inline, input, mount, once, submit } from './helpers.ts';

function recordEvents(element: HTMLElement): string[] {
    const events: string[] = [];
    for (const name of ['show', 'shown', 'hide', 'hidden']) {
        element.addEventListener(name, () => events.push(name));
    }
    return events;
}

afterEach(() => {
    vi.useRealTimers();
});

describe('BaseMode', () => {
    it('is abstract', () => {
        const { editable } = inline('<a>x</a>');
        class Incomplete extends BaseMode {}
        const mode = new Incomplete(editable);

        expect(() => new BaseMode(editable)).toThrow(`It's abstract class`);
        for (const method of ['init', 'enable', 'disable', 'hide'] as const) {
            expect(() => mode[method]()).toThrow(`Method \`${method}\` not define!`);
        }
    });

    it('cannot be shown before the input was created', () => {
        expect(() => inline('<a>x</a>').editable.modeElement.event_show()).toThrow('Element is missing!');
    });
});

describe('InlineMode', () => {
    it('replaces the element content with a focused form', () => {
        const { element, editable } = inline('<a>superuser</a>');
        const events = recordEvents(element);
        element.click();

        expect(element.querySelector('form')).not.toBeNull();
        expect(input(editable).value).toBe('superuser');
        expect(document.activeElement).toBe(input(editable));
        expect(events).toEqual(['show', 'shown']);
    });

    it('restores the value on cancel and can be opened again', () => {
        vi.useFakeTimers();
        const { element, editable } = inline('<a>superuser</a>');
        const events = recordEvents(element);
        element.click();
        input(editable).value = 'changed';
        editable.typeElement.buttons.cancel!.click();

        expect(element.innerHTML).toBe('superuser');
        expect(editable.getValue()).toBe('superuser');

        vi.runAllTimers();
        expect(events).toEqual(['show', 'shown', 'hide', 'hidden']);

        element.click();
        expect(input(editable).value).toBe('superuser');
        expect(element.querySelector('form')).not.toBeNull();
    });
});

describe('PopupMode', () => {
    function popup() {
        const element = mount('<a>superuser</a><p>outside</p>');
        const editable = new DarkEditable(element, {
            title: 'Enter username',
            popoverOptions: { animation: false } as any
        });
        return { element, editable, events: recordEvents(element) };
    }

    // Bootstrap reacts to the click in a timeout
    async function open(element: HTMLElement) {
        const shown = once(element, 'shown');
        element.click();
        await shown;
    }

    const tip = () => document.querySelector<HTMLElement>('.popover.dark-editable');

    it('opens a popover with the form', async () => {
        const { element, editable, events } = popup();
        await open(element);

        expect(tip()!.querySelector('form')).not.toBeNull();
        expect(tip()!.textContent).toContain('Enter username');
        expect(input(editable).value).toBe('superuser');
        expect(element.innerHTML).toBe('superuser');
        expect(events).toEqual(['show', 'shown']);
    });

    it('stays open on clicks inside and closes on clicks outside', async () => {
        const { element, events } = popup();
        await open(element);
        tip()!.querySelector('input')!.click();
        tip()!.click();
        expect(tip()).not.toBeNull();

        document.querySelector('p')!.click();
        expect(tip()).toBeNull();
        expect(events).toEqual(['show', 'shown', 'hide', 'hidden']);
    });

    it('closes and updates the element on submit', async () => {
        const { element, editable } = popup();
        await open(element);
        submit(editable, 'changed');

        expect(tip()).toBeNull();
        expect(element.innerHTML).toBe('changed');
    });

    it('does not open while disabled', async () => {
        const { element, editable } = popup();
        editable.disable();
        element.click();
        await new Promise(resolve => setTimeout(resolve, 20));
        expect(tip()).toBeNull();

        editable.enable();
        await open(element);
        expect(tip()).not.toBeNull();
    });
});
