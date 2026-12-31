import { describe, expect, it, vi } from 'vitest';
import type Options from '../src/Interfaces/Options.ts';
import { inline, input, once, stubFetch, submit } from './helpers.ts';

function open(options: Options = {}) {
    const result = inline('<a id="username">superuser</a>', { id: '1', url: '/post', ...options });
    result.element.click();
    return result;
}

describe('saving locally', () => {
    it.each<[string, Options]>([
        ['there is no url', { url: null }],
        ['there is no id', { id: undefined }],
        ['send is false', { send: false }]
    ])('sends no request when %s', async (_name, options) => {
        const fetchMock = stubFetch(new Response());
        const { element, editable } = open(options);
        const saved = once(element, 'save');
        submit(editable, 'changed');
        await saved;

        expect(fetchMock).not.toHaveBeenCalled();
        expect(editable.getValue()).toBe('changed');
        expect(element.innerHTML).toBe('changed');
    });

    it('sends no request when the value did not change', async () => {
        const fetchMock = stubFetch(new Response());
        const { element, editable } = open();
        const saved = once(element, 'save');
        submit(editable, 'superuser');
        await saved;

        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('submits on change when there are no buttons', async () => {
        const { element, editable } = open({ url: null, showbuttons: false });
        const saved = once(element, 'save');
        input(editable).value = 'changed';
        input(editable).dispatchEvent(new Event('change'));
        await saved;

        expect(editable.getValue()).toBe('changed');
    });
});

describe('saving to the server', () => {
    it('posts id, name and value, and shows the loader meanwhile', async () => {
        const fetchMock = stubFetch(new Response());
        const { element, editable } = open();
        const saved = once(element, 'save');
        submit(editable, 'changed');
        expect(editable.typeElement.load!.style.display).toBe('block');
        await saved;

        expect(fetchMock).toHaveBeenCalledOnce();
        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe('/post');
        expect(init.method).toBe('POST');
        expect(Object.fromEntries(init.body as FormData)).toEqual({ id: '1', name: 'username', value: 'changed' });
        expect(editable.typeElement.load!.style.display).toBe('none');
        expect(element.innerHTML).toBe('changed');
        expect(editable.getValue()).toBe('changed');
    });

    it.each([
        ['GET', '/post', '/post?'],
        ['get', '/post?lang=en', '/post?lang=en&']
    ])('sends the data in the query string for %s %s', async (method, url, prefix) => {
        const fetchMock = stubFetch(new Response());
        const { element, editable } = open({ url, ajaxOptions: { method } });
        const saved = once(element, 'save');
        submit(editable, 'a&b=c d');
        await saved;

        const [requestUrl, init] = fetchMock.mock.calls[0];
        expect(requestUrl).toBe(`${prefix}id=1&name=username&value=a%26b%3Dc+d`);
        expect(init).not.toHaveProperty('body');
        // Throws if the browser would refuse the request
        new Request(new URL(requestUrl, 'http://localhost'), init);
        expect(editable.getValue()).toBe('a&b=c d');
    });

    async function expectRejected(options: Options, message: string) {
        const { element, editable } = open(options);
        const saved = once(element, 'save');
        submit(editable, 'changed');
        await saved;

        expect(editable.typeElement.error!.innerHTML).toBe(message);
        expect(editable.typeElement.error!.style.display).toBe('block');
        expect(editable.getValue()).toBe('superuser');
        expect(element.querySelector('form')).not.toBeNull();
    }

    it('shows the HTTP status when the request fails', async () => {
        stubFetch(new Response('', { status: 400, statusText: 'Bad Request' }));
        await expectRejected({}, '400 Bad Request');
    });

    it('shows the message returned by the error handler', async () => {
        stubFetch(new Response('Name taken', { status: 400 }));
        await expectRejected({ error: response => response.text() }, 'Name taken');
    });

    it('shows the message returned by the success handler', async () => {
        stubFetch(new Response('{"msg":"Too short"}'));
        const success = vi.fn(async (response: Response) => (await response.json()).msg);
        await expectRejected({ success }, 'Too short');

        expect(success).toHaveBeenCalledWith(expect.any(Response), 'changed');
    });

    it('shows network errors', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        stubFetch(new Error('offline'));
        await expectRejected({}, 'Error: offline');
    });

    it.each<[string, Options]>([
        ['URL is required!', { url: null }],
        ['pk is required!', { id: undefined }],
        ['Name is required!', { name: '' }]
    ])('refuses to send: %s', (message, options) => {
        const element = '<a>superuser</a>';
        const { editable } = inline(element, { id: '1', url: '/post', name: 'username', ...options });

        expect(() => editable.typeElement.ajax('x')).toThrow(message);
    });
});
