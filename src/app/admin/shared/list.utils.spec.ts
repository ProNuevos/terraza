import { move } from './list.utils';

describe('move', () => {
  it('reorders and ignores moves past the edges', () => {
    const list = ['a', 'b', 'c'];
    move(list, 0, -1);
    move(list, 2, 1);
    move(list, 5, -1);
    expect(list).toEqual(['a', 'b', 'c']);
    move(list, 2, -1);
    expect(list).toEqual(['a', 'c', 'b']);
  });
});
