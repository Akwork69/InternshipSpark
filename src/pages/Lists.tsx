import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLists, createList, deleteList, removeCompanyFromList } from '@/lib/store';
import { mockCompanies, type CompanyList } from '@/data/companies';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Download, X, List } from 'lucide-react';
import { toast } from 'sonner';

export default function Lists() {
  const [lists, setLists] = useState<CompanyList[]>([]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { setLists(getLists()); }, []);

  const refresh = () => setLists(getLists());

  const handleCreate = () => {
    if (!newName.trim()) return;
    createList(newName.trim(), newDesc.trim());
    setNewName(''); setNewDesc(''); setShowCreate(false);
    refresh();
    toast.success('List created');
  };

  const handleDelete = (id: string) => {
    deleteList(id);
    refresh();
    toast.success('List deleted');
  };

  const handleRemove = (listId: string, companyId: string) => {
    removeCompanyFromList(listId, companyId);
    refresh();
  };

  const exportList = (list: CompanyList, format: 'csv' | 'json') => {
    const companies = list.companyIds.map(id => mockCompanies.find(c => c.id === id)).filter(Boolean);
    let content: string, mime: string, ext: string;

    if (format === 'json') {
      content = JSON.stringify(companies, null, 2);
      mime = 'application/json'; ext = 'json';
    } else {
      const headers = ['name', 'domain', 'sector', 'stage', 'location', 'funding', 'score'];
      const rows = companies.map(c => headers.map(h => (c as any)[h]).join(','));
      content = [headers.join(','), ...rows].join('\n');
      mime = 'text/csv'; ext = 'csv';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${list.name}.${ext}`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported as ${ext.toUpperCase()}`);
  };

  return (
    <div className="p-6 space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Lists</h2>
          <p className="text-sm text-muted-foreground">{lists.length} lists</p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(!showCreate)}>
          <Plus className="w-3.5 h-3.5 mr-1.5" /> New List
        </Button>
      </div>

      {showCreate && (
        <div className="bg-card border border-border rounded-lg p-4 space-y-3 animate-slide-in">
          <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="List name" className="bg-secondary border-none" />
          <Input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description (optional)" className="bg-secondary border-none" />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>Create</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {lists.length === 0 && !showCreate && (
        <div className="text-center py-16">
          <List className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No lists yet. Create one to start organizing companies.</p>
        </div>
      )}

      <div className="space-y-4">
        {lists.map(list => {
          const companies = list.companyIds.map(id => mockCompanies.find(c => c.id === id)).filter(Boolean);
          return (
            <div key={list.id} className="bg-card border border-border rounded-lg p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-foreground font-semibold">{list.name}</h3>
                  {list.description && <p className="text-sm text-muted-foreground">{list.description}</p>}
                  <p className="text-xs text-muted-foreground font-mono mt-1">{companies.length} companies</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => exportList(list, 'csv')} title="Export CSV">
                    <Download className="w-3.5 h-3.5" />
                    <span className="ml-1 text-xs">CSV</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => exportList(list, 'json')} title="Export JSON">
                    <Download className="w-3.5 h-3.5" />
                    <span className="ml-1 text-xs">JSON</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(list.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
              {companies.length > 0 && (
                <div className="space-y-1.5">
                  {companies.map(c => c && (
                    <div key={c.id} className="flex items-center justify-between py-1.5 px-3 bg-secondary/50 rounded-md">
                      <button onClick={() => navigate(`/companies/${c.id}`)} className="text-sm text-foreground hover:text-primary transition-colors text-left">
                        {c.name} <span className="text-muted-foreground font-mono">· {c.domain}</span>
                      </button>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">{c.sector}</Badge>
                        <Button variant="ghost" size="sm" onClick={() => handleRemove(list.id, c.id)}>
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
