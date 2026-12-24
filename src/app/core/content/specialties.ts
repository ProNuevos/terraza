import { Category, MenuItem, SiteContent } from './content.model';

export interface Specialty {
  item: MenuItem;
  category: Category;
}

export function specialties(menu: SiteContent['menu']): Specialty[] {
  const rank = (id: string) => {
    const index = menu.specialOrder.indexOf(id);
    return index < 0 ? menu.specialOrder.length : index;
  };
  return menu.categories
    .flatMap(category => category.items.filter(item => item.special).map(item => ({ item, category })))
    .sort((a, b) => rank(a.item.id) - rank(b.item.id));
}
