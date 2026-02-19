import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockCompanies } from '@/data/companies';
import { getNotes, addNote, deleteNote, getLists, addCompanyToList, getCachedEnrichment, cacheEnrichment } from '@/lib/store';
import { enrichCompany } from '@/lib/api/enrichment';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft, Globe, MapPin, Users, Calendar, DollarSign, Zap,
  Plus, Trash2, ExternalLink, Loader2, RefreshCw, Clock, Tag,
  AlertCircle, CheckCircle2, Briefcase,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Note, EnrichmentData } from '@/data/companies';

export default function CompanyProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const company = mockCompanies.find(c => c.id === id);

  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [enrichment, setEnrichment] = useState<EnrichmentData | null>(null);
  const [enriching, setEnriching] = useState(false);
  const [selectedList, setSelectedList] = useState('');

  useEffect(() => {
    if (id) {
      setNotes(getNotes(id));
      setEnrichment(getCachedEnrichment(id));
    }
  }, [id]);

  if (!company) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p>Company not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/companies')}>Back to Companies</Button>
      </div>
    );
  }

  const lists = getLists();

  const handleAddNote = () => {
    if (!newNote.trim() || !id) return;
    const note = addNote(id, newNote.trim());
    setNotes(prev => [...prev, note]);
    setNewNote('');
    toast.success('Note added');
  };

  const handleDeleteNote = (noteId: string) => {
    deleteNote(noteId);
    setNotes(prev => prev.filter(n => n.id !== noteId));
    toast.success('Note deleted');
  };

  const handleAddToList = () => {
    if (!selectedList || !id) return;
    addCompanyToList(selectedList, id);
    toast.success('Added to list');
    setSelectedList('');
  };

  const handleEnrich = async () => {
    setEnriching(true);
    try {
      const data = await enrichCompany(company.domain, company.name);
      setEnrichment(data);
      cacheEnrichment(company.id, data);
      toast.success('Enrichment complete');
    } catch (err: any) {
      toast.error(err.message || 'Enrichment failed');
    } finally {
      setEnriching(false);
    }
  };

  const signalIcon = (type: string) => {
    switch (type) {
      case 'hiring': return <Users className="w-3.5 h-3.5 text-info" />;
      case 'funding': return <DollarSign className="w-3.5 h-3.5 text-success" />;
      case 'product': return <Zap className="w-3.5 h-3.5 text-warning" />;
      case 'press': return <Globe className="w-3.5 h-3.5 text-primary" />;
      case 'partnership': return <Briefcase className="w-3.5 h-3.5 text-accent" />;
      default: return <AlertCircle className="w-3.5 h-3.5" />;
    }
  };

  const scoreColor = company.score >= 85 ? 'text-success' : company.score >= 70 ? 'text-warning' : 'text-muted-foreground';

  return (
    <div className="p-6 space-y-6 max-w-5xl animate-slide-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/companies')} className="mt-1">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{company.name}</h1>
            <span className={`font-mono text-xl font-bold ${scoreColor}`}>{company.score}</span>
          </div>
          <p className="text-muted-foreground mt-1">{company.description}</p>
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /><span className="font-mono">{company.domain}</span></span>
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{company.location}</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Founded {company.founded}</span>
            <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{company.employees}</span>
            <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" />{company.funding} ({company.lastRound})</span>
          </div>
          <div className="flex gap-1.5 mt-3">
            <Badge variant="secondary">{company.sector}</Badge>
            <Badge variant="outline">{company.stage}</Badge>
            {company.tags.map(t => <Badge key={t} variant="outline" className="text-xs text-muted-foreground">{t}</Badge>)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Signals + Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Signals */}
          <section className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Signals Timeline</h3>
            <div className="space-y-3">
              {company.signals.map((s, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-md bg-secondary/50">
                  <div className="mt-0.5">{signalIcon(s.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{s.title}</p>
                      <span className="text-xs font-mono text-muted-foreground">{s.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Enrichment */}
          <section className="bg-card rounded-lg border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Live Enrichment</h3>
              <Button
                size="sm"
                onClick={handleEnrich}
                disabled={enriching}
                className={enrichment ? 'variant-outline' : ''}
                variant={enrichment ? 'outline' : 'default'}
              >
                {enriching ? (
                  <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Enriching...</>
                ) : enrichment ? (
                  <><RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Re-enrich</>
                ) : (
                  <><Zap className="w-3.5 h-3.5 mr-1.5" /> Enrich</>
                )}
              </Button>
            </div>

            {!enrichment && !enriching && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Click "Enrich" to fetch and analyze public website data.
              </p>
            )}

            {enriching && (
              <div className="flex flex-col items-center py-8 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Scraping and analyzing {company.domain}...</p>
              </div>
            )}

            {enrichment && !enriching && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">Summary</h4>
                  <p className="text-sm text-foreground">{enrichment.summary}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">What They Do</h4>
                  <ul className="space-y-1">
                    {enrichment.whatTheyDo.map((item, i) => (
                      <li key={i} className="text-sm text-secondary-foreground flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">Keywords</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {enrichment.keywords.map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-xs"><Tag className="w-2.5 h-2.5 mr-1" />{kw}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">Derived Signals</h4>
                  <div className="space-y-1.5">
                    {enrichment.derivedSignals.map((sig, i) => (
                      <div key={i} className="text-sm text-secondary-foreground flex items-start gap-2">
                        <Zap className="w-3.5 h-3.5 text-warning mt-0.5 shrink-0" />
                        {sig}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">Sources</h4>
                  <div className="space-y-1">
                    {enrichment.sources.map((src, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <ExternalLink className="w-3 h-3 text-muted-foreground" />
                        <a href={src.url} target="_blank" rel="noopener" className="text-primary hover:underline font-mono truncate">{src.url}</a>
                        <span className="text-muted-foreground flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{new Date(src.scrapedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Notes */}
          <section className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wider">Notes</h3>
            <div className="space-y-3 mb-4">
              {notes.map(n => (
                <div key={n.id} className="flex items-start justify-between gap-3 p-3 rounded-md bg-secondary/50">
                  <div>
                    <p className="text-sm text-foreground">{n.content}</p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteNote(n.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
              {notes.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No notes yet.</p>}
            </div>
            <div className="flex gap-2">
              <Textarea
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                placeholder="Add a note..."
                className="bg-secondary border-none min-h-[60px]"
              />
              <Button size="sm" onClick={handleAddNote} disabled={!newNote.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </section>
        </div>

        {/* Right sidebar: Save to list */}
        <div className="space-y-4">
          <section className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Save to List</h3>
            {lists.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No lists yet. <button onClick={() => navigate('/lists')} className="text-primary hover:underline">Create one</button>.
              </p>
            ) : (
              <div className="flex gap-2">
                <Select value={selectedList} onValueChange={setSelectedList}>
                  <SelectTrigger className="bg-secondary border-none flex-1"><SelectValue placeholder="Select list" /></SelectTrigger>
                  <SelectContent>
                    {lists.map(l => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={handleAddToList} disabled={!selectedList}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            )}
          </section>

          <section className="bg-card rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">Quick Facts</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Sector</span><span className="text-foreground">{company.sector}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Stage</span><span className="text-foreground">{company.stage}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Founded</span><span className="text-foreground font-mono">{company.founded}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Employees</span><span className="text-foreground">{company.employees}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total Funding</span><span className="text-foreground font-mono">{company.funding}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Last Round</span><span className="text-foreground">{company.lastRound}</span></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
