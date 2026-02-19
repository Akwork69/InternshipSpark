import { useNavigate } from 'react-router-dom';
import { mockCompanies } from '@/data/companies';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Zap, TrendingUp, ArrowRight } from 'lucide-react';

export default function Index() {
  const navigate = useNavigate();
  const topCompanies = [...mockCompanies].sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <div className="p-6 space-y-8 animate-slide-in">
      {/* Hero */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">VCScout</h1>
            <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">Intelligence Platform</p>
          </div>
        </div>
        <p className="text-muted-foreground max-w-lg">
          Discover, enrich, and track high-signal companies. AI-powered live enrichment turns public web data into actionable insights.
        </p>
        <Button onClick={() => navigate('/companies')} className="mt-2">
          <Building2 className="w-4 h-4 mr-2" /> Browse Companies <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 max-w-lg">
        {[
          { label: 'Companies', value: mockCompanies.length, icon: Building2 },
          { label: 'Avg Score', value: Math.round(mockCompanies.reduce((s, c) => s + c.score, 0) / mockCompanies.length), icon: TrendingUp },
          { label: 'Sectors', value: new Set(mockCompanies.map(c => c.sector)).size, icon: Zap },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
            <stat.icon className="w-4 h-4 text-primary mb-2" />
            <p className="text-2xl font-bold font-mono text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Top Companies */}
      <div>
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">Top Scored Companies</h3>
        <div className="space-y-2">
          {topCompanies.map(c => (
            <button
              key={c.id}
              onClick={() => navigate(`/companies/${c.id}`)}
              className="w-full flex items-center justify-between p-3 bg-card border border-border rounded-lg hover:bg-secondary/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-success w-8">{c.score}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.sector} · {c.stage}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">{c.location.split(',')[0]}</Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
