import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle2, Clock, XCircle, Search, FileText, Building2, Banknote } from "lucide-react";

type Status = "On Track" | "At Risk" | "Blocked" | "Complete";

interface CP {
  id: string;
  name: string;
  contractor: string;
  value: string;
  milestone: string;
  dueDate: string;
  status: Status;
  missingDocs: string[];
  belfiusCondition: string;
  belfiusStatus: Status;
  notes: string;
}

const CPS: CP[] = [
  { id: "CP-01", name: "Foundation Works", contractor: "Structor NV", value: "€ 2.4M", milestone: "Concrete pour sign-off", dueDate: "2024-07-15", status: "Complete", missingDocs: [], belfiusCondition: "Technical report T1", belfiusStatus: "Complete", notes: "All docs lodged with notary." },
  { id: "CP-02", name: "Steel Structure", contractor: "MetalBuild BV", value: "€ 5.1M", milestone: "Steel erection certificate", dueDate: "2024-09-30", status: "At Risk", missingDocs: ["Insurance certificate", "CE declaration"], belfiusCondition: "Structural engineer sign-off", belfiusStatus: "At Risk", notes: "Engineer delayed — targeting +2 weeks." },
  { id: "CP-03", name: "Façade & Cladding", contractor: "CladdingCo SA", value: "€ 3.7M", milestone: "Watertight inspection", dueDate: "2024-11-01", status: "Blocked", missingDocs: ["Watertight test report", "Subcontractor approval", "Payment guarantee"], belfiusCondition: "Drawdown tranche 3", belfiusStatus: "Blocked", notes: "Belfius drawdown blocked pending watertight docs." },
  { id: "CP-04", name: "MEP Rough-in", contractor: "TechInstall NV", value: "€ 4.2M", milestone: "First fix completion", dueDate: "2024-12-15", status: "On Track", missingDocs: ["Progress photo report"], belfiusCondition: "MEP progress certificate", belfiusStatus: "On Track", notes: "On schedule. Photo report pending upload." },
  { id: "CP-05", name: "Interior Fit-Out", contractor: "FitOut Partners", value: "€ 6.8M", milestone: "Provisional acceptance", dueDate: "2025-02-28", status: "On Track", missingDocs: [], belfiusCondition: "Provisional acceptance certificate", belfiusStatus: "On Track", notes: "Not yet started — design frozen." },
  { id: "CP-06", name: "External Works", contractor: "LandCraft BV", value: "€ 1.1M", milestone: "Landscaping handover", dueDate: "2025-03-31", status: "At Risk", missingDocs: ["Municipality permit annex"], belfiusCondition: "Final site inspection", belfiusStatus: "At Risk", notes: "Permit annex delayed at municipality." },
];

const statusConfig: Record<Status, { color: string; icon: React.ReactNode; badge: string }> = {
  "Complete":  { color: "text-green-500",  icon: <CheckCircle2 size={16} />, badge: "bg-green-100 text-green-700 border-green-200" },
  "On Track":  { color: "text-blue-500",   icon: <Clock size={16} />,         badge: "bg-blue-100 text-blue-700 border-blue-200" },
  "At Risk":   { color: "text-yellow-500", icon: <AlertTriangle size={16} />, badge: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  "Blocked":   { color: "text-red-500",    icon: <XCircle size={16} />,       badge: "bg-red-100 text-red-700 border-red-200" },
};

function StatusBadge({ status }: { status: Status }) {
  const cfg = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.badge}`}>
      {cfg.icon}{status}
    </span>
  );
}

export default function ConstructionPackageTracker() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState<CP | null>(null);

  const filtered = useMemo(() => {
    return CPS.filter(cp => {
      const matchSearch = cp.name.toLowerCase().includes(search.toLowerCase()) ||
        cp.contractor.toLowerCase().includes(search.toLowerCase()) ||
        cp.id.toLowerCase().includes(search.toLowerCase());
      const matchTab = tab === "all" ? true :
        tab === "blocked" ? cp.status === "Blocked" :
        tab === "at-risk" ? cp.status === "At Risk" :
        tab === "complete" ? cp.status === "Complete" : true;
      return matchSearch && matchTab;
    });
  }, [search, tab]);

  const counts = useMemo(() => ({
    blocked: CPS.filter(c => c.status === "Blocked").length,
    atRisk: CPS.filter(c => c.status === "At Risk").length,
    onTrack: CPS.filter(c => c.status === "On Track").length,
    complete: CPS.filter(c => c.status === "Complete").length,
    missingDocs: CPS.reduce((a, c) => a + c.missingDocs.length, 0),
  }), []);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2"><Building2 size={24} className="text-primary" /> Construction Package Tracker</h1>
        <p className="text-muted-foreground mt-1">Single view of CP milestones, Belfius financing conditions, and contractor deliverables.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><XCircle size={14} className="text-red-500" /> Blocked CPs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-red-500">{counts.blocked}</p><p className="text-xs text-muted-foreground">Drawdown at risk</p></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><AlertTriangle size={14} className="text-yellow-500" /> At Risk</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-yellow-500">{counts.atRisk}</p><p className="text-xs text-muted-foreground">Needs attention</p></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><FileText size={14} className="text-orange-500" /> Missing Docs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-orange-500">{counts.missingDocs}</p><p className="text-xs text-muted-foreground">Across all CPs</p></CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-sm text-muted-foreground flex items-center gap-1"><CheckCircle2 size={14} className="text-green-500" /> Complete</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-green-500">{counts.complete}</p><p className="text-xs text-muted-foreground">of {CPS.length} packages</p></CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader className="px-4 pt-4 pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <CardTitle className="text-base">Package Overview</CardTitle>
            <div className="relative w-full md:w-64">
              <Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input placeholder="Search by CP, contractor…" className="pl-8 h-8 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <Tabs value={tab} onValueChange={setTab} className="mt-2">
            <TabsList className="h-8">
              <TabsTrigger value="all" className="text-xs">All ({CPS.length})</TabsTrigger>
              <TabsTrigger value="blocked" className="text-xs">Blocked ({counts.blocked})</TabsTrigger>
              <TabsTrigger value="at-risk" className="text-xs">At Risk ({counts.atRisk})</TabsTrigger>
              <TabsTrigger value="complete" className="text-xs">Complete ({counts.complete})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4 w-16">CP ID</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Contractor</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>CP Status</TableHead>
                <TableHead>Belfius Condition</TableHead>
                <TableHead>Missing Docs</TableHead>
                <TableHead className="pr-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">No packages match your filter.</TableCell></TableRow>
              )}
              {filtered.map(cp => (
                <TableRow key={cp.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelected(cp)}>
                  <TableCell className="pl-4 font-mono text-xs font-medium text-primary">{cp.id}</TableCell>
                  <TableCell className="font-medium">{cp.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{cp.contractor}</TableCell>
                  <TableCell className="text-sm">{cp.value}</TableCell>
                  <TableCell className="text-sm">{cp.dueDate}</TableCell>
                  <TableCell><StatusBadge status={cp.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">{cp.belfiusCondition}</TableCell>
                  <TableCell>
                    {cp.missingDocs.length > 0
                      ? <span className="text-xs font-medium text-orange-600 bg-orange-50 border border-orange-200 rounded-full px-2 py-0.5">{cp.missingDocs.length} missing</span>
                      : <span className="text-xs text-green-600">✓ All docs</span>}
                  </TableCell>
                  <TableCell className="pr-4"><Button variant="ghost" size="sm" className="text-xs h-7">Details</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="font-mono text-sm text-primary">{selected.id}</span> {selected.name}
                </DialogTitle>
                <DialogDescription>{selected.contractor} · {selected.value}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">CP Status</p>
                    <StatusBadge status={selected.status} />
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Belfius Status</p>
                    <StatusBadge status={selected.belfiusStatus} />
                  </div>
                </div>
                <div className="bg-muted/40 rounded-lg p-3 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Banknote size={12} /> Belfius Financing Condition</p>
                  <p className="text-sm">{selected.belfiusCondition}</p>
                </div>
                <div className="bg-muted/40 rounded-lg p-3 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Current Milestone</p>
                  <p className="text-sm">{selected.milestone}</p>
                  <p className="text-xs text-muted-foreground">Due: {selected.dueDate}</p>
                </div>
                {selected.missingDocs.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs font-medium text-red-700 mb-2 flex items-center gap-1"><FileText size={12} /> Missing Documents ({selected.missingDocs.length})</p>
                    <ul className="space-y-1">
                      {selected.missingDocs.map(doc => (
                        <li key={doc} className="text-xs text-red-600 flex items-center gap-1"><XCircle size={10} /> {doc}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="bg-muted/40 rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm text-foreground">{selected.notes}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
