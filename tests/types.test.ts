import { describe, expect, it } from 'vitest';
import BaseType from '../src/Types/BaseType.ts';
import { inline, input } from './helpers.ts';

const source = [{ value: '1', text: 'PHP' }, { value: '2', text: 'JavaScript' }] as any;

describe('BaseType', () => {
    it('is abstract', () => {
        const { editable } = inline('<a>x</a>');
        class Incomplete extends BaseType {}

        expect(() => new BaseType(editable)).toThrow(`It's abstract class`);
        expect(() => new Incomplete(editable).create()).toThrow('Method `create` not define!');
        expect(new Incomplete(editable).getValue()).toBe('');
    });

    it('applies placeholder and required', () => {
        const { element, editable } = inline('<a>x</a>', { placeholder: 'Enter name', required: true });
        element.click();

        expect(input(editable).placeholder).toBe('Enter name');
        expect(input(editable).required).toBe(true);
    });

    it('leaves out the buttons when showbuttons is false', () => {
        const { element } = inline('<a>x</a>', { showbuttons: false });
        element.click();

        expect(element.querySelector('form')).not.toBeNull();
        expect(element.querySelector('button')).toBeNull();
    });
});

describe('InputType', () => {
    it('uses the type option as input type', () => {
        const { element, editable } = inline('<a>5</a>', { type: 'number' });
        element.click();

        expect(input(editable).type).toBe('number');
    });

    it('only applies allowed attributes that have a value', () => {
        const { element, editable } = inline('<a>5</a>', {
            type: 'number',
            attributes: { min: 0, max: 120, step: undefined, onclick: 'alert(1)' }
        });
        element.click();

        expect(input(editable).getAttribute('min')).toBe('0');
        expect(input(editable).getAttribute('max')).toBe('120');
        expect(input(editable).hasAttribute('step')).toBe(false);
        expect(input(editable).hasAttribute('onclick')).toBe(false);
    });
});

describe('other types', () => {
    it.each([
        ['textarea', 'some text', 'textarea'],
        ['date', '2026-01-02', 'date'],
        ['datetime', '2026-01-02T10:30', 'datetime-local']
    ])('%s edits the current value', (type, value, inputType) => {
        const { element, editable } = inline(`<a>${value}</a>`, { type });
        expect(element.innerHTML).toBe(value);
        element.click();

        expect(input(editable).type).toBe(inputType);
        expect(input(editable).value).toBe(value);
    });

    it.each(['date', 'datetime'])('%s without a value is empty', type => {
        const { element, editable } = inline('<a></a>', { type });

        expect(editable.getValue()).toBe('');
        expect(element.innerHTML).toBe('Empty');
        expect(element.classList).toContain('dark-editable-element-empty');
    });

    it('date shows the empty text after the value is cleared', () => {
        const { element, editable } = inline('<a>2026-01-02</a>', { type: 'date' });
        editable.setValue('');

        expect(element.innerHTML).toBe('Empty');
        expect(element.classList).toContain('dark-editable-element-empty');
    });
});

describe('SelectType', () => {
    it('renders an option for each source item', () => {
        const { element, editable } = inline('<a></a>', { type: 'select', source });
        editable.setValue('2');
        element.click();

        const options = [...element.querySelectorAll('option')];
        expect(options.map(o => [o.value, o.text])).toEqual([['1', 'PHP'], ['2', 'JavaScript']]);
        expect(input(editable).value).toBe('2');
    });

    it('reads the source from a JSON data attribute', () => {
        const { editable } = inline(`<a data-type="select" data-source='${JSON.stringify(source)}'></a>`);

        expect(editable.options.source).toEqual(source);
    });

    it('takes the initial value from data-value', () => {
        const { element, editable } = inline('<a data-value="1">PHP</a>', { type: 'select', source });

        expect(editable.getValue()).toBe('1');
        expect(element.innerHTML).toBe('PHP');
        expect(element.classList).not.toContain('dark-editable-element-empty');

        element.click();
        expect(input(editable).value).toBe('1');
    });

    it('shows the text of the selected value', () => {
        const { element, editable } = inline('<a></a>', { type: 'select', source });
        editable.setValue('2');
        expect(element.innerHTML).toBe('JavaScript');

        editable.setValue('99');
        expect(element.innerHTML).toBe('Empty');
        expect(element.classList).toContain('dark-editable-element-empty');
    });

    it('works without a source', () => {
        const { element } = inline('<a></a>', { type: 'select' });
        element.click();

        expect(element.querySelector('select')!.options).toHaveLength(0);
    });
});
