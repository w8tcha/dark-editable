import { describe, expect, it, vi } from 'vitest';
import DarkEditable from '../src/dark-editable.ts';
import InlineMode from '../src/Modes/InlineMode.ts';
import PopupMode from '../src/Modes/PopupMode.ts';
import DateTimeType from '../src/Types/DateTimeType.ts';
import DateType from '../src/Types/DateType.ts';
import InputType from '../src/Types/InputType.ts';
import SelectType from '../src/Types/SelectType.ts';
import TextAreaType from '../src/Types/TextAreaType.ts';
import { inline, mount } from './helpers.ts';

describe('options', () => {
    it('applies the defaults', () => {
        const editable = new DarkEditable(mount('<a id="username">superuser</a>'));

        expect(editable.options).toMatchObject({
            value: 'superuser',
            name: 'username',
            id: null,
            type: 'text',
            mode: 'popup',
            emptytext: 'Empty',
            url: null,
            send: true,
            disabled: false,
            required: false,
            showbuttons: true
        });
        expect(editable.options.ajaxOptions?.method).toBe('POST');
    });

    it('prefers data attributes over javascript options', () => {
        const { editable } = inline('<a data-title="from data">x</a>', { title: 'from js', name: 'js-name' });

        expect(editable.getOption('title')).toBe('from data');
        expect(editable.getOption('name')).toBe('js-name');
    });

    it('prefers data-value, then the value option, over the element text', () => {
        const fromData = inline('<a data-value="data">text</a>', { value: 'option' });
        expect(fromData.editable.getValue()).toBe('data');
        expect(fromData.element.innerHTML).toBe('data');

        expect(inline('<a>text</a>', { value: 'option' }).editable.getValue()).toBe('option');
        expect(inline('<a>text</a>').editable.getValue()).toBe('text');
    });

    it('does not modify the options object passed in', () => {
        const options = { mode: 'inline' as const };
        new DarkEditable(mount('<a>x</a>'), options);

        expect(options).toEqual({ mode: 'inline' });
    });

    it.each([
        ['true', true],
        ['false', false],
        ['nonsense', true]
    ])('parses data-send="%s" as %s', (attribute, expected) => {
        const { editable } = inline(`<a data-send="${attribute}">x</a>`);

        expect(editable.getOption('send')).toBe(expected);
    });

    it('returns null for unknown options', () => {
        expect(inline('<a>x</a>').editable.getOption('unknown')).toBeNull();
    });

    it('adds the anti-forgery token of the page to the request headers', () => {
        document.body.innerHTML = '<a>x</a><input name="__RequestVerificationToken" value="token">';
        const editable = new DarkEditable(document.querySelector('a')!, { mode: 'inline' });

        expect(editable.options.ajaxOptions?.headers).toEqual({ RequestVerificationToken: 'token' });
    });
});

describe('type and mode selection', () => {
    it.each([
        ...['text', 'password', 'email', 'url', 'tel', 'number', 'range', 'time'].map(type => [type, InputType] as const),
        ['textarea', TextAreaType] as const,
        ['select', SelectType] as const,
        ['date', DateType] as const,
        ['datetime', DateTimeType] as const
    ])('uses the matching class for type "%s"', (type, expected) => {
        expect(inline('<a>x</a>', { type }).editable.typeElement.constructor).toBe(expected);
    });

    it('accepts a custom type class', () => {
        class CustomType extends InputType {}
        const { editable } = inline('<a>x</a>', { type: CustomType as any });

        expect(editable.typeElement).toBeInstanceOf(CustomType);
    });

    it('selects the mode', () => {
        expect(new DarkEditable(mount('<a>x</a>'), { mode: 'popup' }).modeElement).toBeInstanceOf(PopupMode);
        expect(new DarkEditable(mount('<a>x</a>'), { mode: 'inline' }).modeElement).toBeInstanceOf(InlineMode);
    });

    it('rejects unknown types and modes', () => {
        expect(() => inline('<a>x</a>', { type: 'nope' })).toThrow('Undefined type');
        expect(() => inline('<a>x</a>', { mode: 'nope' as any })).toThrow('Mode nope not found!');
    });
});

describe('element state', () => {
    it('fires init with the instance', () => {
        const element = mount('<a>x</a>');
        const listener = vi.fn();
        element.addEventListener('init', listener);
        const editable = new DarkEditable(element);

        expect(listener).toHaveBeenCalledOnce();
        expect(listener.mock.calls[0][0].detail.DarkEditable).toBe(editable);
        expect(element.classList).toContain('dark-editable-element');
    });

    it('shows the empty text until a value is set', () => {
        const { element, editable } = inline('<a></a>', { emptytext: 'Nothing here' });

        expect(element.innerHTML).toBe('Nothing here');
        expect(element.classList).toContain('dark-editable-element-empty');
        expect(editable.getValue()).toBe('');

        editable.setValue('something');

        expect(element.innerHTML).toBe('something');
        expect(element.classList).not.toContain('dark-editable-element-empty');
        expect(editable.getValue()).toBe('something');
    });

    it('can be disabled and enabled', () => {
        const { element, editable } = inline('<a>x</a>', { disabled: true });

        expect(element.classList).toContain('dark-editable-element-disabled');
        element.click();
        expect(element.querySelector('form')).toBeNull();

        editable.enable();
        expect(element.classList).not.toContain('dark-editable-element-disabled');
        element.click();
        expect(element.querySelector('form')).not.toBeNull();
    });
});
