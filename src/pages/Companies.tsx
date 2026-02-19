import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { mockCompanies, SECTORS, STAGES, LOCATIONS } from '@/data/companies';
import { saveSearch } from '@/lib/store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Search, ArrowUpDown, ChevronLeft, ChevronRight, Bookmark, Filter, X,
} from 'lucide-react';
import { toast } from 'sonner';

const PAGE_SIZE = 8;

type SortKey = 'name' | 'score' | 'founded' | 'sector' | 'stage';
type SortDir = 'asc' | 'desc';

export default function Companies() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  
  // Sync query state when URL search params change (e.g. from global search)
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    setQuery(urlQuery);
    setPage(1);
  }, [searchParams]);
  const [sector, setSector] = useState('all');
  const [stage, setStage] = useState('all');
  const [location, setLocation] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let results = [...mockCompanies];
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    if (sector !== 'all') results = results.filter(c => c.sector === sector);
    if (stage !== 'all') results = results.filter(c => c.stage === stage);
    if (location !== 'all') results = results.filter(c => c.location === location);

    results.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      const cmp = typeof aVal === 'string' ? aVal.localeCompare(bVal as string) : (aVal as number) - (bVal as number);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return results;
  }, [query, sector, stage, location, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const handleSaveSearch = () => {
    const name = prompt('Name this search:');
    if (name) {
      saveSearch(name, query, { sector, stage, location });
      toast.success('Search saved');
    }
  };

  const clearFilters = () => {
    setSector('all'); setStage('all'); setLocation('all');
  };
  const hasFilters = sector !== 'all' || stage !== 'all' || location !== 'all';

  const scoreColor = (score: number) => {
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-warning';
    return 'text-muted-foreground';
  };

  return (
    <div className="p-6 space-y-4 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Companies</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} companies found</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-3.5 h-3.5 mr-1.5" />
            Filters
            {hasFilters && <Badge variant="secondary" className="ml-1.5 px-1.5 py-0 text-[10px]">{[sector, stage, location].filter(v => v !== 'all').length}</Badge>}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSaveSearch}>
            <Bookmark className="w-3.5 h-3.5 mr-1.5" />
            Save Search
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={e => { setQuery(e.target.value); setPage(1); }}
          placeholder="Search by name, description, or tags..."
          className="pl-9 bg-secondary border-none"
        />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-3 items-center p-4 bg-card rounded-lg border border-border animate-slide-in">
          <Select value={sector} onValueChange={v => { setSector(v); setPage(1); }}>
            <SelectTrigger className="w-40 bg-secondary border-none"><SelectValue placeholder="Sector" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sectors</SelectItem>
              {SECTORS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={stage} onValueChange={v => { setStage(v); setPage(1); }}>
            <SelectTrigger className="w-40 bg-secondary border-none"><SelectValue placeholder="Stage" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {STAGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={location} onValueChange={v => { setLocation(v); setPage(1); }}>
            <SelectTrigger className="w-48 bg-secondary border-none"><SelectValue placeholder="Location" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {LOCATIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-3.5 h-3.5 mr-1" /> Clear
            </Button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-card hover:bg-card border-border">
              <TableHead className="cursor-pointer select-none" onClick={() => toggleSort('name')}>
                <span className="flex items-center gap-1">Company <ArrowUpDown className="w-3 h-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => toggleSort('sector')}>
                <span className="flex items-center gap-1">Sector <ArrowUpDown className="w-3 h-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => toggleSort('stage')}>
                <span className="flex items-center gap-1">Stage <ArrowUpDown className="w-3 h-3" /></span>
              </TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Funding</TableHead>
              <TableHead className="cursor-pointer select-none text-right" onClick={() => toggleSort('score')}>
                <span className="flex items-center justify-end gap-1">Score <ArrowUpDown className="w-3 h-3" /></span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map(company => (
              <TableRow
                key={company.id}
                className="cursor-pointer hover:bg-secondary/50 transition-colors border-border"
                onClick={() => navigate(`/companies/${company.id}`)}
              >
                <TableCell>
                  <div>
                    <p className="font-medium text-foreground">{company.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{company.domain}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">{company.sector}</Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-secondary-foreground">{company.stage}</span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{company.location}</TableCell>
                <TableCell className="text-sm font-mono text-foreground">{company.funding}</TableCell>
                <TableCell className="text-right">
                  <span className={`font-mono font-semibold ${scoreColor(company.score)}`}>{company.score}</span>
                </TableCell>
              </TableRow>
            ))}
            {paged.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  No companies match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i}
                variant={page === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => setPage(i + 1)}
                className="w-8"
              >
                {i + 1}
              </Button>
            ))}
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
