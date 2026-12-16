import { uid } from './uid';

describe('uid', () => {
  it('returns prefix-N from a monotonic process-scoped counter', () => {
    const first = uid('ui-tab');
    const second = uid('ui-tab');

    expect(first).toMatch(/^ui-tab-\d+$/);
    expect(second).toMatch(/^ui-tab-\d+$/);

    const firstNumber = Number(first.slice('ui-tab-'.length));
    const secondNumber = Number(second.slice('ui-tab-'.length));
    expect(secondNumber).toBe(firstNumber + 1);
  });

  it('preserves the prefix verbatim, hyphens included', () => {
    expect(uid('ui-expandable-trigger')).toMatch(/^ui-expandable-trigger-\d+$/);
    expect(uid('ui-radiogroup-label')).toMatch(/^ui-radiogroup-label-\d+$/);
  });

  it('never repeats an identifier across prefixes', () => {
    const ids = new Set([uid('a'), uid('b'), uid('c'), uid('a')]);
    expect(ids.size).toBe(4);
  });
});
