import { CompanyList, Note, SavedSearch, EnrichmentData } from '@/data/companies';

const LISTS_KEY = 'vc-scout-lists';
const NOTES_KEY = 'vc-scout-notes';
const SAVED_SEARCHES_KEY = 'vc-scout-saved-searches';
const ENRICHMENT_KEY = 'vc-scout-enrichments';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Lists
export function getLists(): CompanyList[] { return load(LISTS_KEY, []); }
export function saveLists(lists: CompanyList[]) { save(LISTS_KEY, lists); }
export function createList(name: string, description: string): CompanyList {
  const lists = getLists();
  const newList: CompanyList = {
    id: crypto.randomUUID(), name, description, companyIds: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  lists.push(newList);
  saveLists(lists);
  return newList;
}
export function deleteList(id: string) {
  saveLists(getLists().filter(l => l.id !== id));
}
export function addCompanyToList(listId: string, companyId: string) {
  const lists = getLists();
  const list = lists.find(l => l.id === listId);
  if (list && !list.companyIds.includes(companyId)) {
    list.companyIds.push(companyId);
    list.updatedAt = new Date().toISOString();
    saveLists(lists);
  }
}
export function removeCompanyFromList(listId: string, companyId: string) {
  const lists = getLists();
  const list = lists.find(l => l.id === listId);
  if (list) {
    list.companyIds = list.companyIds.filter(id => id !== companyId);
    list.updatedAt = new Date().toISOString();
    saveLists(lists);
  }
}

// Notes
export function getNotes(companyId: string): Note[] {
  return load<Note[]>(NOTES_KEY, []).filter(n => n.companyId === companyId);
}
export function addNote(companyId: string, content: string): Note {
  const notes = load<Note[]>(NOTES_KEY, []);
  const note: Note = { id: crypto.randomUUID(), companyId, content, createdAt: new Date().toISOString() };
  notes.push(note);
  save(NOTES_KEY, notes);
  return note;
}
export function deleteNote(noteId: string) {
  const notes = load<Note[]>(NOTES_KEY, []);
  save(NOTES_KEY, notes.filter(n => n.id !== noteId));
}

// Saved Searches
export function getSavedSearches(): SavedSearch[] { return load(SAVED_SEARCHES_KEY, []); }
export function saveSearch(name: string, query: string, filters: Record<string, string>): SavedSearch {
  const searches = getSavedSearches();
  const search: SavedSearch = { id: crypto.randomUUID(), name, query, filters, createdAt: new Date().toISOString() };
  searches.push(search);
  save(SAVED_SEARCHES_KEY, searches);
  return search;
}
export function deleteSavedSearch(id: string) {
  save(SAVED_SEARCHES_KEY, getSavedSearches().filter(s => s.id !== id));
}

// Enrichment cache
export function getCachedEnrichment(companyId: string): EnrichmentData | null {
  const cache = load<Record<string, EnrichmentData>>(ENRICHMENT_KEY, {});
  return cache[companyId] || null;
}
export function cacheEnrichment(companyId: string, data: EnrichmentData) {
  const cache = load<Record<string, EnrichmentData>>(ENRICHMENT_KEY, {});
  cache[companyId] = data;
  save(ENRICHMENT_KEY, cache);
}
