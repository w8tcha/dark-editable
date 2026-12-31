import { vi } from 'vitest';
import DarkEditable from '../src/dark-editable.ts';
import type Options from '../src/Interfaces/Options.ts';

/** Adds the markup to the page and returns its first element. */
export function mount(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

export function inline(html: string, options: Options = {}) {
    const element = mount(html);
    const editable = new DarkEditable(element, { mode: 'inline', ...options });
    return { element, editable };
}

export function input(editable: DarkEditable): HTMLInputElement {
    return editable.typeElement.element!;
}

/** Enters a value and submits the form that is currently open. */
export function submit(editable: DarkEditable, value: string): void {
    input(editable).value = value;
    editable.typeElement.form!.dispatchEvent(new Event('submit', { cancelable: true }));
}

/** Resolves the next time the element fires the event. */
export function once(element: HTMLElement, name: string): Promise<Event> {
    return new Promise(resolve => element.addEventListener(name, resolve, { once: true }));
}

export function stubFetch(response: Response | Error) {
    const fetchMock = vi.fn((_url: string, _init: RequestInit) =>
        response instanceof Error ? Promise.reject(response) : Promise.resolve(response));
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
}
