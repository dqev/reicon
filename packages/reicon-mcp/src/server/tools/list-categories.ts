import { loadSearchIndex } from '../../core/load-index.js';
import { listCategories } from '../../core/search.js';

export function handleListCategories() {
  const index = loadSearchIndex();
  return { categories: listCategories(index) };
}
