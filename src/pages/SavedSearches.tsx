import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSavedSearches, deleteSavedSearch } from '@/lib/store';
import type { SavedSearch } from '@/data/companies';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bookmark, Trash2, Play } from 'lucide-react';
import { toast } from 'sonner';

export default function SavedSearches() {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const navigate = useNavigate();

  useEffect(() => { setSearches(getSavedSearches()); }, []);

  const handleDelete = (id: string) => {
    deleteSavedSearch(id);
    setSearches(getSavedSearches());
    toast.success('Search deleted');
  };

  const handleRerun = (search: SavedSearch) => {
    const params = new URLSearchParams();
    if (search.query) params.set('q', search.query);
    navigate(`/companies?${params.toString()}`);
  };

  return (
    <div className="p-6 space-y-6 animate-slide-in">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Saved Searches</h2>
        <p className="text-sm text-muted-foreground">{searches.length} saved searches</p>
      </div>

      {searches.length === 0 && (
        <div className="text-center py-16">
          <Bookmark className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No saved searches. Save a search from the Companies page.</p>
        </div>
      )}

      <div className="space-y-3">
        {searches.map(s => (
          <div key={s.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
            <div>
              <h3 className="text-foreground font-medium">{s.name}</h3>
              <div className="flex gap-2 mt-1.5">
                {s.query && <Badge variant="secondary" className="text-xs font-mono">q: {s.query}</Badge>}
                {Object.entries(s.filters).filter(([_, v]) => v !== 'all').map(([k, v]) => (
                  <Badge key={k} variant="outline" className="text-xs">{k}: {String(v)}</Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground font-mono mt-1.5">{new Date(s.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => handleRerun(s)}>
                <Play className="w-3.5 h-3.5 mr-1" /> Re-run
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}>
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
