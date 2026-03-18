'use client';

import { useState, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Anchor, Search, Target, MessageSquare, Database, Plus, Star, 
  MapPin, Building2, Phone, Mail, TrendingUp, Users, DollarSign,
  BarChart3, Send, Copy, Check, ChevronRight, AlertCircle, 
  Sparkles, Clock, Calendar, Filter, RefreshCw, Trash2, Edit
} from 'lucide-react';
import { 
  Lead, Message, DiscoveredLead, ScoringResult, 
  COUNTRIES, INDUSTRY_TYPES, CATEGORIES, PROJECT_SCALES, 
  DISCOVERY_SOURCES, STAGES, MESSAGE_TYPES, BUDGET_LEVELS, 
  TIMELINE_TYPES, PAIN_POINTS,
  getScoreColor, getScoreCategory, formatCurrency, formatDate, formatDateTime
} from '@/lib/types';

export default function Dashboard() {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [discoveredLeads, setDiscoveredLeads] = useState<DiscoveredLead[]>([]);
  const [generatedMessage, setGeneratedMessage] = useState<string>('');
  const [scoringResult, setScoringResult] = useState<ScoringResult | null>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  // Form states
  const [newLeadForm, setNewLeadForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    location: '',
    country: 'Bahrain',
    industryType: 'Developer',
    category: 'Private/Residential',
    projectScale: 'Medium',
    discoverySource: 'Manual',
    notes: '',
    estimatedValue: '',
  });

  const [discoveryFilters, setDiscoveryFilters] = useState({
    country: 'All',
    industryType: 'All',
    discoverySource: 'All',
  });

  const [scoringForm, setScoringForm] = useState({
    budget: 'Medium',
    timeline: 'Short-term',
    projectSize: 'Medium',
    painPoints: [] as string[],
  });

  const [messageForm, setMessageForm] = useState({
    messageType: 'Initial Outreach',
    projectType: '',
    specificPainPoint: '',
  });

  // Fetch leads
  const fetchLeads = useCallback(async () => {
    setLoading((prev) => ({ ...prev, leads: true }));
    try {
      const response = await fetch('/api/leads');
      const data = await response.json();
      setLeads(data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading((prev) => ({ ...prev, leads: false }));
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Dashboard metrics
  const metrics = {
    totalLeads: leads.length,
    newLeads: leads.filter((l) => l.stage === 'New Lead').length,
    qualified: leads.filter((l) => l.stage === 'Qualified').length,
    proposalsSent: leads.filter((l) => l.stage === 'Proposal Sent').length,
    negotiation: leads.filter((l) => l.stage === 'Negotiation').length,
    won: leads.filter((l) => l.stage === 'Won').length,
    lost: leads.filter((l) => l.stage === 'Lost').length,
    highValuePipeline: leads
      .filter((l) => l.score >= 70 && !['Won', 'Lost'].includes(l.stage))
      .reduce((sum, l) => sum + (l.estimatedValue || 0), 0),
    totalPipelineValue: leads
      .filter((l) => !['Won', 'Lost'].includes(l.stage))
      .reduce((sum, l) => sum + (l.estimatedValue || 0), 0),
    conversionRate: leads.length > 0 
      ? ((leads.filter((l) => l.stage === 'Won').length / leads.length) * 100).toFixed(1)
      : '0.0',
  };

  // Lead Discovery
  const handleDiscoverLeads = async () => {
    setLoading((prev) => ({ ...prev, discover: true }));
    try {
      const response = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discoveryFilters),
      });
      const data = await response.json();
      setDiscoveredLeads(data.leads);
    } catch (error) {
      console.error('Error discovering leads:', error);
    } finally {
      setLoading((prev) => ({ ...prev, discover: false }));
    }
  };

  const handleAddDiscoveredLead = async (discoveredLead: DiscoveredLead) => {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: discoveredLead.companyName,
          contactName: discoveredLead.contactName,
          email: discoveredLead.email,
          phone: discoveredLead.phone,
          location: discoveredLead.location,
          country: discoveredLead.country,
          industryType: discoveredLead.industryType,
          category: discoveredLead.category,
          projectScale: discoveredLead.projectScale,
          discoverySource: discoveredLead.discoverySource,
          estimatedValue: discoveredLead.estimatedValue,
        }),
      });
      if (response.ok) {
        fetchLeads();
        setDiscoveredLeads((prev) => prev.filter((l) => l.companyName !== discoveredLead.companyName));
      }
    } catch (error) {
      console.error('Error adding lead:', error);
    }
  };

  // Create Lead
  const handleCreateLead = async () => {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newLeadForm,
          estimatedValue: newLeadForm.estimatedValue ? parseFloat(newLeadForm.estimatedValue) : null,
        }),
      });
      if (response.ok) {
        fetchLeads();
        setNewLeadForm({
          companyName: '',
          contactName: '',
          email: '',
          phone: '',
          location: '',
          country: 'Bahrain',
          industryType: 'Developer',
          category: 'Private/Residential',
          projectScale: 'Medium',
          discoverySource: 'Manual',
          notes: '',
          estimatedValue: '',
        });
      }
    } catch (error) {
      console.error('Error creating lead:', error);
    }
  };

  // Score Lead
  const handleScoreLead = async (leadId: string) => {
    setLoading((prev) => ({ ...prev, [`score-${leadId}`]: true }));
    try {
      const response = await fetch(`/api/leads/${leadId}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scoringForm),
      });
      const data = await response.json();
      setScoringResult(data);
      fetchLeads();
    } catch (error) {
      console.error('Error scoring lead:', error);
    } finally {
      setLoading((prev) => ({ ...prev, [`score-${leadId}`]: false }));
    }
  };

  // Generate Message
  const handleGenerateMessage = async (leadId: string) => {
    setLoading((prev) => ({ ...prev, message: true }));
    try {
      const response = await fetch('/api/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          messageType: messageForm.messageType,
          customizations: {
            projectType: messageForm.projectType,
            specificPainPoint: messageForm.specificPainPoint,
          },
        }),
      });
      const data = await response.json();
      setGeneratedMessage(data.message);
    } catch (error) {
      console.error('Error generating message:', error);
    } finally {
      setLoading((prev) => ({ ...prev, message: false }));
    }
  };

  // Copy to clipboard
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Update lead stage
  const handleUpdateStage = async (leadId: string, stage: string) => {
    try {
      await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      });
      fetchLeads();
    } catch (error) {
      console.error('Error updating stage:', error);
    }
  };

  // Delete lead
  const handleDeleteLead = async (leadId: string) => {
    try {
      await fetch(`/api/leads/${leadId}`, { method: 'DELETE' });
      fetchLeads();
      setSelectedLead(null);
    } catch (error) {
      console.error('Error deleting lead:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/95 dark:bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-slate-900/80">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 shadow-lg">
                <Anchor className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">BrightStar Technologies</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Marine Engineering Sales Agent Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <MapPin className="h-4 w-4" />
              <span>Askar, Bahrain</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid bg-slate-200 dark:bg-slate-800">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="discover" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Navigator</span>
            </TabsTrigger>
            <TabsTrigger value="scoring" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Scoring</span>
            </TabsTrigger>
            <TabsTrigger value="outreach" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Outreach</span>
            </TabsTrigger>
            <TabsTrigger value="crm" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              <span className="hidden sm:inline">CRM</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-l-4 border-l-slate-700">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <Users className="h-4 w-4" /> Total Leads
                  </CardDescription>
                  <CardTitle className="text-3xl">{metrics.totalLeads}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-l-4 border-l-amber-500">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <Star className="h-4 w-4" /> High-Value Pipeline
                  </CardDescription>
                  <CardTitle className="text-2xl">{formatCurrency(metrics.highValuePipeline)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" /> Conversion Rate
                  </CardDescription>
                  <CardTitle className="text-3xl">{metrics.conversionRate}%</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" /> Total Pipeline
                  </CardDescription>
                  <CardTitle className="text-2xl">{formatCurrency(metrics.totalPipelineValue)}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Pipeline Stages */}
            <Card>
              <CardHeader>
                <CardTitle>Sales Pipeline</CardTitle>
                <CardDescription>Leads by stage across all categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {STAGES.map((stage, index) => {
                    const count = leads.filter((l) => l.stage === stage).length;
                    const stageColors: Record<string, string> = {
                      'New Lead': 'bg-slate-100 text-slate-700 border-slate-300',
                      'Qualified': 'bg-blue-100 text-blue-700 border-blue-300',
                      'Proposal Sent': 'bg-amber-100 text-amber-700 border-amber-300',
                      'Negotiation': 'bg-purple-100 text-purple-700 border-purple-300',
                      'Won': 'bg-green-100 text-green-700 border-green-300',
                      'Lost': 'bg-red-100 text-red-700 border-red-300',
                    };
                    return (
                      <div key={stage} className="flex items-center">
                        <Badge className={`${stageColors[stage]} border px-3 py-1 text-sm font-medium`}>
                          {stage}: {count}
                        </Badge>
                        {index < STAGES.length - 1 && (
                          <ChevronRight className="h-4 w-4 mx-1 text-slate-400" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Recent Leads */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>Latest added leads requiring attention</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-slate-800 hover:bg-slate-700">
                      <Plus className="h-4 w-4 mr-2" /> Add Lead
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Add New Lead</DialogTitle>
                      <DialogDescription>Enter lead details manually</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="companyName">Company Name *</Label>
                          <Input
                            id="companyName"
                            value={newLeadForm.companyName}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, companyName: e.target.value })}
                            placeholder="Company name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contactName">Contact Name *</Label>
                          <Input
                            id="contactName"
                            value={newLeadForm.contactName}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, contactName: e.target.value })}
                            placeholder="Contact person"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newLeadForm.email}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                            placeholder="email@example.com"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            value={newLeadForm.phone}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                            placeholder="+973 xxxx xxxx"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="location">Location *</Label>
                          <Input
                            id="location"
                            value={newLeadForm.location}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, location: e.target.value })}
                            placeholder="City/Area"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="country">Country *</Label>
                          <Select
                            value={newLeadForm.country}
                            onValueChange={(v) => setNewLeadForm({ ...newLeadForm, country: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {COUNTRIES.map((c) => (
                                <SelectItem key={c} value={c}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="industryType">Industry Type *</Label>
                          <Select
                            value={newLeadForm.industryType}
                            onValueChange={(v) => setNewLeadForm({ ...newLeadForm, industryType: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {INDUSTRY_TYPES.map((t) => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="category">Category</Label>
                          <Select
                            value={newLeadForm.category}
                            onValueChange={(v) => setNewLeadForm({ ...newLeadForm, category: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="projectScale">Project Scale</Label>
                          <Select
                            value={newLeadForm.projectScale}
                            onValueChange={(v) => setNewLeadForm({ ...newLeadForm, projectScale: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {PROJECT_SCALES.map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="estimatedValue">Estimated Value ($)</Label>
                          <Input
                            id="estimatedValue"
                            type="number"
                            value={newLeadForm.estimatedValue}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, estimatedValue: e.target.value })}
                            placeholder="100000"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                          id="notes"
                          value={newLeadForm.notes}
                          onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                          placeholder="Additional notes..."
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateLead} className="bg-slate-800 hover:bg-slate-700">
                        Create Lead
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Industry</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leads.slice(0, 10).map((lead) => (
                        <TableRow 
                          key={lead.id} 
                          className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                          onClick={() => {
                            setSelectedLead(lead);
                            setActiveTab('crm');
                          }}
                        >
                          <TableCell className="font-medium">{lead.companyName}</TableCell>
                          <TableCell>{lead.location}, {lead.country}</TableCell>
                          <TableCell>{lead.industryType}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{lead.stage}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getScoreColor(lead.score)}>{lead.score}</Badge>
                          </TableCell>
                          <TableCell>{formatCurrency(lead.estimatedValue)}</TableCell>
                        </TableRow>
                      ))}
                      {leads.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                            No leads yet. Add your first lead or discover new leads.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Lead Discovery Tab (The Navigator) */}
          <TabsContent value="discover" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-amber-500" />
                  The Navigator - Lead Discovery
                </CardTitle>
                <CardDescription>
                  Discover potential leads across GCC countries with marine construction projects
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Select
                      value={discoveryFilters.country}
                      onValueChange={(v) => setDiscoveryFilters({ ...discoveryFilters, country: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Countries</SelectItem>
                        {COUNTRIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Industry Type</Label>
                    <Select
                      value={discoveryFilters.industryType}
                      onValueChange={(v) => setDiscoveryFilters({ ...discoveryFilters, industryType: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Industries</SelectItem>
                        {INDUSTRY_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Discovery Source</Label>
                    <Select
                      value={discoveryFilters.discoverySource}
                      onValueChange={(v) => setDiscoveryFilters({ ...discoveryFilters, discoverySource: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Sources</SelectItem>
                        {DISCOVERY_SOURCES.filter((s) => s !== 'Manual').map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button 
                      onClick={handleDiscoverLeads}
                      disabled={loading.discover}
                      className="w-full bg-slate-800 hover:bg-slate-700"
                    >
                      {loading.discover ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4 mr-2" />
                      )}
                      Discover Leads
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Discovered Leads */}
            {discoveredLeads.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Discovered Leads ({discoveredLeads.length})
                  </CardTitle>
                  <CardDescription>
                    Potential leads matching your criteria. Click "Add to Pipeline" to include them in your CRM.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[500px] overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Company</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Industry</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Est. Value</TableHead>
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {discoveredLeads.map((lead, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{lead.companyName}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span>{lead.contactName}</span>
                                <span className="text-xs text-slate-500">{lead.email}</span>
                              </div>
                            </TableCell>
                            <TableCell>{lead.location}, {lead.country}</TableCell>
                            <TableCell>{lead.industryType}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{lead.discoverySource}</Badge>
                            </TableCell>
                            <TableCell>{formatCurrency(lead.estimatedValue)}</TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                onClick={() => handleAddDiscoveredLead(lead)}
                                className="bg-amber-500 hover:bg-amber-600 text-white"
                              >
                                <Plus className="h-3 w-3 mr-1" /> Add
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {discoveredLeads.length === 0 && !loading.discover && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Search className="h-12 w-12 text-slate-300 mb-4" />
                  <h3 className="text-lg font-medium text-slate-600">No Leads Discovered Yet</h3>
                  <p className="text-sm text-slate-500 text-center max-w-md mt-2">
                    Set your filters and click &quot;Discover Leads&quot; to find potential clients across the GCC region.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Lead Scoring Tab */}
          <TabsContent value="scoring" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-amber-500" />
                  Technical Lead Scoring
                </CardTitle>
                <CardDescription>
                  Evaluate and score leads based on project scale, budget, timeline, and maintenance pain indicators
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Lead Selection & Scoring Form */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Lead to Score</Label>
                      <Select
                        value={selectedLead?.id || ''}
                        onValueChange={(v) => {
                          const lead = leads.find((l) => l.id === v);
                          setSelectedLead(lead || null);
                          setScoringResult(null);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a lead..." />
                        </SelectTrigger>
                        <SelectContent>
                          {leads.map((lead) => (
                            <SelectItem key={lead.id} value={lead.id}>
                              {lead.companyName} - {lead.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedLead && (
                      <>
                        <Separator />
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 space-y-2">
                          <h4 className="font-medium">{selectedLead.companyName}</h4>
                          <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                            <p><strong>Contact:</strong> {selectedLead.contactName}</p>
                            <p><strong>Location:</strong> {selectedLead.location}, {selectedLead.country}</p>
                            <p><strong>Industry:</strong> {selectedLead.industryType}</p>
                            <p><strong>Category:</strong> {selectedLead.category}</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="font-medium">Scoring Factors</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Budget Level</Label>
                              <Select
                                value={scoringForm.budget}
                                onValueChange={(v) => setScoringForm({ ...scoringForm, budget: v })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {BUDGET_LEVELS.map((b) => (
                                    <SelectItem key={b} value={b}>{b}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Timeline</Label>
                              <Select
                                value={scoringForm.timeline}
                                onValueChange={(v) => setScoringForm({ ...scoringForm, timeline: v })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {TIMELINE_TYPES.map((t) => (
                                    <SelectItem key={t} value={t}>{t}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Project Size</Label>
                            <Select
                              value={scoringForm.projectSize}
                              onValueChange={(v) => setScoringForm({ ...scoringForm, projectSize: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {PROJECT_SCALES.map((s) => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Maintenance Pain Indicators</Label>
                            <div className="grid grid-cols-2 gap-2">
                              {PAIN_POINTS.map((pain) => (
                                <label
                                  key={pain}
                                  className="flex items-center gap-2 p-2 rounded border cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  <input
                                    type="checkbox"
                                    checked={scoringForm.painPoints.includes(pain)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setScoringForm({
                                          ...scoringForm,
                                          painPoints: [...scoringForm.painPoints, pain],
                                        });
                                      } else {
                                        setScoringForm({
                                          ...scoringForm,
                                          painPoints: scoringForm.painPoints.filter((p) => p !== pain),
                                        });
                                      }
                                    }}
                                    className="rounded"
                                  />
                                  <span className="text-sm">{pain}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <Button
                            onClick={() => handleScoreLead(selectedLead.id)}
                            disabled={loading[`score-${selectedLead.id}`]}
                            className="w-full bg-slate-800 hover:bg-slate-700"
                          >
                            {loading[`score-${selectedLead.id}`] ? (
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Target className="h-4 w-4 mr-2" />
                            )}
                            Calculate Score
                          </Button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Scoring Result */}
                  <div className="space-y-4">
                    {scoringResult ? (
                      <>
                        <Card className="border-2">
                          <CardHeader className="text-center pb-2">
                            <CardTitle className="text-4xl font-bold">{scoringResult.score}</CardTitle>
                            <Badge className={`mx-auto ${getScoreColor(scoringResult.score)} text-base px-4 py-1`}>
                              {scoringResult.category}
                            </Badge>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="space-y-3">
                              {Object.entries(scoringResult.breakdown).map(([key, value]) => (
                                <div key={key} className="space-y-1">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-slate-600 dark:text-slate-300">{key}</span>
                                    <span className="font-medium">{typeof value === 'number' ? value : value}</span>
                                  </div>
                                  {typeof value === 'number' && !key.includes('Identified') && (
                                    <Progress value={(value / 25) * 100} className="h-2" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        {scoringForm.painPoints.length > 0 && (
                          <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-amber-600" />
                                Pain Points Identified
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="flex flex-wrap gap-2">
                                {scoringForm.painPoints.map((pain) => (
                                  <Badge key={pain} variant="outline" className="border-amber-300 text-amber-700">
                                    {pain}
                                  </Badge>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </>
                    ) : (
                      <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                          <Target className="h-12 w-12 text-slate-300 mb-4" />
                          <h3 className="text-lg font-medium text-slate-600">Select a Lead to Score</h3>
                          <p className="text-sm text-slate-500 text-center max-w-md mt-2">
                            Choose a lead and fill in the scoring factors to calculate their potential value score.
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Outreach Generator Tab */}
          <TabsContent value="outreach" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-amber-500" />
                  Engineering-Led Outreach Generator
                </CardTitle>
                <CardDescription>
                  Generate personalized outreach messages focusing on Technical Integrity and Longevity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Lead Selection & Message Form */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Lead</Label>
                      <Select
                        value={selectedLead?.id || ''}
                        onValueChange={(v) => {
                          const lead = leads.find((l) => l.id === v);
                          setSelectedLead(lead || null);
                          setGeneratedMessage('');
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a lead..." />
                        </SelectTrigger>
                        <SelectContent>
                          {leads.map((lead) => (
                            <SelectItem key={lead.id} value={lead.id}>
                              {lead.companyName} - {lead.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedLead && (
                      <>
                        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 space-y-2">
                          <h4 className="font-medium">{selectedLead.companyName}</h4>
                          <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                            <p><strong>Contact:</strong> {selectedLead.contactName}</p>
                            <p><strong>Location:</strong> {selectedLead.location}, {selectedLead.country}</p>
                            <p><strong>Industry:</strong> {selectedLead.industryType}</p>
                            <p><strong>Score:</strong> <Badge className={getScoreColor(selectedLead.score)}>{selectedLead.score}</Badge></p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Message Type</Label>
                            <Select
                              value={messageForm.messageType}
                              onValueChange={(v) => setMessageForm({ ...messageForm, messageType: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {MESSAGE_TYPES.map((t) => (
                                  <SelectItem key={t} value={t}>{t}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Specific Project Type (Optional)</Label>
                            <Input
                              value={messageForm.projectType}
                              onChange={(e) => setMessageForm({ ...messageForm, projectType: e.target.value })}
                              placeholder="e.g., Private Marina, Commercial Dock, Port Facility"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Specific Pain Point to Address (Optional)</Label>
                            <Select
                              value={messageForm.specificPainPoint}
                              onValueChange={(v) => setMessageForm({ ...messageForm, specificPainPoint: v })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select if applicable..." />
                              </SelectTrigger>
                              <SelectContent>
                                {PAIN_POINTS.map((p) => (
                                  <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            onClick={() => handleGenerateMessage(selectedLead.id)}
                            disabled={loading.message}
                            className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                          >
                            {loading.message ? (
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Sparkles className="h-4 w-4 mr-2" />
                            )}
                            Generate Message
                          </Button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Generated Message */}
                  <div className="space-y-4">
                    {generatedMessage ? (
                      <Card className="border-2 border-amber-200">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">Generated Message</CardTitle>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCopy(generatedMessage)}
                            >
                              {copied ? (
                                <Check className="h-4 w-4 mr-1 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4 mr-1" />
                              )}
                              {copied ? 'Copied!' : 'Copy'}
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="whitespace-pre-wrap text-sm bg-white dark:bg-slate-900 p-4 rounded-lg border">
                            {generatedMessage}
                          </div>
                        </CardContent>
                        <CardFooter className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleGenerateMessage(selectedLead?.id || '')}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" /> Regenerate
                          </Button>
                          <Button
                            size="sm"
                            className="flex-1 bg-slate-800 hover:bg-slate-700"
                          >
                            <Send className="h-4 w-4 mr-1" /> Send Email
                          </Button>
                        </CardFooter>
                      </Card>
                    ) : (
                      <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                          <MessageSquare className="h-12 w-12 text-slate-300 mb-4" />
                          <h3 className="text-lg font-medium text-slate-600">Generate an Outreach Message</h3>
                          <p className="text-sm text-slate-500 text-center max-w-md mt-2">
                            Select a lead and customize your message settings to generate a personalized outreach email.
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Message History */}
                    {selectedLead && selectedLead.messages && selectedLead.messages.length > 0 && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Message History
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-48">
                            <div className="space-y-3">
                              {selectedLead.messages.map((msg) => (
                                <div key={msg.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm">
                                  <div className="flex items-center justify-between mb-2">
                                    <Badge variant="outline">{msg.messageType}</Badge>
                                    <span className="text-xs text-slate-500">{formatDateTime(msg.createdAt)}</span>
                                  </div>
                                  <p className="text-slate-600 dark:text-slate-300 line-clamp-3">{msg.content}</p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CRM Tab */}
          <TabsContent value="crm" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Lead List */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-amber-500" />
                    Lead Database
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Select
                      value={discoveryFilters.country}
                      onValueChange={(v) => setDiscoveryFilters({ ...discoveryFilters, country: v })}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Filter by country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Countries</SelectItem>
                        {COUNTRIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-2">
                      {leads
                        .filter((l) => discoveryFilters.country === 'All' || l.country === discoveryFilters.country)
                        .map((lead) => (
                          <div
                            key={lead.id}
                            onClick={() => setSelectedLead(lead)}
                            className={`p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedLead?.id === lead.id
                                ? 'bg-slate-800 text-white'
                                : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-sm">{lead.companyName}</span>
                              <Badge className={getScoreColor(lead.score)}>{lead.score}</Badge>
                            </div>
                            <div className="text-xs opacity-70 mt-1">
                              {lead.location}, {lead.country}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">{lead.stage}</Badge>
                              <Badge variant="outline" className="text-xs">{lead.category}</Badge>
                            </div>
                          </div>
                        ))}
                      {leads.length === 0 && (
                        <div className="text-center py-8 text-slate-500">
                          No leads in database
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Lead Detail */}
              <Card className="lg:col-span-2">
                {selectedLead ? (
                  <>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl">{selectedLead.companyName}</CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <MapPin className="h-3 w-3" />
                            {selectedLead.location}, {selectedLead.country}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`${getScoreColor(selectedLead.score)} text-base px-3 py-1`}>
                            Score: {selectedLead.score}
                          </Badge>
                          <Badge variant="outline" className="text-base px-3 py-1">
                            {selectedLead.stage}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Contact Info */}
                      <div className="grid grid-cols-2 gap-4">
                        <Card className="bg-slate-50 dark:bg-slate-800">
                          <CardContent className="p-4 space-y-3">
                            <h4 className="font-medium text-sm text-slate-600 dark:text-slate-300">Contact Information</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-slate-400" />
                                <span>{selectedLead.contactName}</span>
                              </div>
                              {selectedLead.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="h-4 w-4 text-slate-400" />
                                  <span>{selectedLead.email}</span>
                                </div>
                              )}
                              {selectedLead.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="h-4 w-4 text-slate-400" />
                                  <span>{selectedLead.phone}</span>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="bg-slate-50 dark:bg-slate-800">
                          <CardContent className="p-4 space-y-3">
                            <h4 className="font-medium text-sm text-slate-600 dark:text-slate-300">Project Details</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Category:</span>
                                <span className="font-medium">{selectedLead.category}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Scale:</span>
                                <span className="font-medium">{selectedLead.projectScale}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Est. Value:</span>
                                <span className="font-medium">{formatCurrency(selectedLead.estimatedValue)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Industry:</span>
                                <span className="font-medium">{selectedLead.industryType}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Pipeline Stage Management */}
                      <div className="space-y-2">
                        <Label>Pipeline Stage</Label>
                        <div className="flex flex-wrap gap-2">
                          {STAGES.map((stage) => (
                            <Button
                              key={stage}
                              size="sm"
                              variant={selectedLead.stage === stage ? 'default' : 'outline'}
                              className={selectedLead.stage === stage ? 'bg-slate-800' : ''}
                              onClick={() => handleUpdateStage(selectedLead.id, stage)}
                            >
                              {stage}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      {selectedLead.notes && (
                        <div className="space-y-2">
                          <Label>Notes</Label>
                          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm">
                            {selectedLead.notes}
                          </div>
                        </div>
                      )}

                      {/* Pain Points */}
                      {selectedLead.painPoints && (
                        <div className="space-y-2">
                          <Label>Identified Pain Points</Label>
                          <div className="flex flex-wrap gap-2">
                            {JSON.parse(selectedLead.painPoints).map((pain: string) => (
                              <Badge key={pain} variant="outline" className="border-amber-300 text-amber-700">
                                {pain}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Communication History */}
                      {selectedLead.messages && selectedLead.messages.length > 0 && (
                        <div className="space-y-2">
                          <Label>Communication History</Label>
                          <ScrollArea className="h-40 rounded-lg border p-2">
                            <div className="space-y-3">
                              {selectedLead.messages.map((msg) => (
                                <div key={msg.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                                  <div className="flex items-center justify-between mb-2">
                                    <Badge variant="outline">{msg.messageType}</Badge>
                                    <span className="text-xs text-slate-500">{formatDateTime(msg.createdAt)}</span>
                                  </div>
                                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                                    {msg.content}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      )}

                      {/* Created/Updated */}
                      <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Created: {formatDate(selectedLead.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Updated: {formatDate(selectedLead.updatedAt)}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteLead(selectedLead.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" /> Delete Lead
                      </Button>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveTab('scoring');
                          }}
                        >
                          <Target className="h-4 w-4 mr-1" /> Score Lead
                        </Button>
                        <Button
                          size="sm"
                          className="bg-amber-500 hover:bg-amber-600 text-white"
                          onClick={() => {
                            setActiveTab('outreach');
                          }}
                        >
                          <MessageSquare className="h-4 w-4 mr-1" /> Generate Message
                        </Button>
                      </div>
                    </CardFooter>
                  </>
                ) : (
                  <CardContent className="flex flex-col items-center justify-center py-24">
                    <Database className="h-12 w-12 text-slate-300 mb-4" />
                    <h3 className="text-lg font-medium text-slate-600">Select a Lead</h3>
                    <p className="text-sm text-slate-500 text-center max-w-md mt-2">
                      Choose a lead from the list to view their details, manage their pipeline stage, and track communications.
                    </p>
                  </CardContent>
                )}
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-900/50 mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-slate-500">
          <p>BrightStar Technologies - Marine Engineering Sales Agent Dashboard</p>
          <p className="text-xs mt-1">Turnkey Marina Docking Solutions | Floating/Fixed Jetties | Barge As A Service</p>
        </div>
      </footer>
    </div>
  );
}
