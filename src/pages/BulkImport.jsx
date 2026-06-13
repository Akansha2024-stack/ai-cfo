import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, CheckCircle, AlertCircle, Download, Trash2, ChevronRight, Receipt, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── CSV parser ──────────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase().replace(/\s+/g, '_'));
  const rows = lines.slice(1).map(line => {
    const vals = [];
    let cur = '', inQ = false;
    for (const ch of line) {
      if (ch === '"') inQ = !inQ;
      else if (ch === ',' && !inQ) { vals.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    vals.push(cur.trim());
    return Object.fromEntries(headers.map((h, i) => [h, vals[i] ?? '']));
  });
  return { headers, rows };
}

// ── Templates ────────────────────────────────────────────────────────────────
const TEMPLATES = {
  transactions: {
    headers: ['description', 'amount', 'type', 'category', 'date', 'payment_method', 'party_name', 'reference_number'],
    sample: [
      ['Office Supplies', '12500', 'expense', 'supplies', '2026-06-01', 'bank_transfer', 'Staples India', 'REF001'],
      ['Client Payment', '85000', 'income', 'services', '2026-06-02', 'upi', 'Acme Corp', 'INV-001'],
      ['Monthly Rent', '45000', 'expense', 'rent', '2026-06-03', 'bank_transfer', 'Landlord', 'REF002'],
    ],
  },
  invoices: {
    headers: ['invoice_number', 'client_name', 'amount', 'gst_rate', 'type', 'date', 'due_date', 'hsn_code'],
    sample: [
      ['INV-2026-001', 'Acme Corporation', '100000', '18', 'sales', '2026-06-01', '2026-06-30', '998314'],
      ['INV-2026-002', 'Beta Pvt Ltd', '50000', '12', 'sales', '2026-06-05', '2026-07-05', '998315'],
      ['PUR-2026-001', 'Supplier Co', '30000', '18', 'purchase', '2026-06-07', '2026-07-07', '110110'],
    ],
  },
};

function downloadTemplate(type) {
  const t = TEMPLATES[type];
  const csv = [t.headers.join(','), ...t.sample.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `${type}_template.csv`; a.click();
}

// ── Row validation ───────────────────────────────────────────────────────────
function validateRow(row, type) {
  const errors = [];
  if (type === 'transactions') {
    if (!row.description) errors.push('Missing description');
    if (!row.amount || isNaN(parseFloat(row.amount))) errors.push('Invalid amount');
    if (!['income', 'expense'].includes(row.type)) errors.push('Type must be income/expense');
    if (!row.date) errors.push('Missing date');
  } else {
    if (!row.invoice_number) errors.push('Missing invoice_number');
    if (!row.client_name) errors.push('Missing client_name');
    if (!row.amount || isNaN(parseFloat(row.amount))) errors.push('Invalid amount');
    if (!row.date) errors.push('Missing date');
    if (!['sales', 'purchase'].includes(row.type)) errors.push('Type must be sales/purchase');
  }
  return errors;
}

function buildRecord(row, type) {
  if (type === 'transactions') {
    return {
      description: row.description,
      amount: parseFloat(row.amount),
      type: row.type,
      category: row.category || 'other',
      date: row.date,
      payment_method: row.payment_method || 'bank_transfer',
      party_name: row.party_name || '',
      reference_number: row.reference_number || '',
      status: 'completed',
    };
  } else {
    const amount = parseFloat(row.amount);
    const gstRate = parseFloat(row.gst_rate) || 18;
    const gstAmount = (amount * gstRate) / 100;
    return {
      invoice_number: row.invoice_number,
      client_name: row.client_name,
      amount,
      gst_rate: gstRate,
      gst_amount: gstAmount,
      total_amount: amount + gstAmount,
      type: row.type,
      date: row.date,
      due_date: row.due_date || '',
      hsn_code: row.hsn_code || '',
      status: 'sent',
    };
  }
}

// ── Status badge ─────────────────────────────────────────────────────────────
function RowStatus({ errors }) {
  if (errors.length === 0)
    return <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200"><CheckCircle className="w-3 h-3" />Valid</span>;
  return <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-200"><AlertCircle className="w-3 h-3" />{errors[0]}</span>;
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function BulkImport() {
  const [importType, setImportType] = useState('transactions');
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null); // { success, failed }
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();
  const queryClient = useQueryClient();

  function handleFile(file) {
    if (!file) return;
    setResult(null);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const { rows: parsed } = parseCSV(e.target.result);
      const annotated = parsed.map((row, i) => ({
        ...row,
        _idx: i,
        _errors: validateRow(row, importType),
      }));
      setRows(annotated);
    };
    reader.readAsText(file);
  }

  function onDrop(e) {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) handleFile(file);
  }

  function reset() {
    setRows([]); setFileName(''); setResult(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function runImport() {
    const valid = rows.filter(r => r._errors.length === 0);
    if (!valid.length) return;
    setImporting(true);
    let success = 0, failed = 0;
    const entity = importType === 'transactions' ? base44.entities.Transaction : base44.entities.Invoice;
    for (const row of valid) {
      try {
        await entity.create(buildRecord(row, importType));
        success++;
      } catch { failed++; }
    }
    queryClient.invalidateQueries({ queryKey: [importType === 'transactions' ? 'transactions' : 'invoices'] });
    setImporting(false);
    setResult({ success, failed });
    setRows([]);
    setFileName('');
  }

  const validCount = rows.filter(r => r._errors.length === 0).length;
  const invalidCount = rows.length - validCount;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-6 lg:p-8"
        style={{ background: 'linear-gradient(135deg, hsl(230,68%,22%) 0%, hsl(250,60%,28%) 50%, hsl(270,55%,25%) 100%)' }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
              <Upload className="w-4 h-4 text-amber-300" />
            </div>
            <span className="text-amber-300/80 text-xs font-bold uppercase tracking-[0.15em]">Data Import</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white tracking-tight">Bulk Import</h1>
          <p className="text-white/50 text-sm mt-1">Upload a CSV file to import transactions or invoices in bulk</p>
        </div>
      </div>

      {/* Type Selector + Template Download */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2 p-1 bg-secondary rounded-xl w-fit">
          {['transactions', 'invoices'].map(t => (
            <button key={t} onClick={() => { setImportType(t); reset(); }}
              className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize",
                importType === t ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"
              )}>
              {t === 'transactions' ? <Receipt className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {t}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" className="gap-2 self-start" onClick={() => downloadTemplate(importType)}>
          <Download className="w-4 h-4" /> Download {importType} template
        </Button>
      </div>

      {/* Result Banner */}
      {result && (
        <div className={cn("flex items-center gap-3 rounded-2xl px-5 py-4 border",
          result.failed === 0 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-amber-50 border-amber-200 text-amber-700"
        )}>
          <CheckCircle className="w-5 h-5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-sm">{result.success} record{result.success !== 1 ? 's' : ''} imported successfully{result.failed > 0 ? `, ${result.failed} failed` : ''}!</p>
            <p className="text-xs mt-0.5 opacity-70">Your {importType} have been saved and are now available.</p>
          </div>
          <button onClick={() => setResult(null)}><X className="w-4 h-4 opacity-50 hover:opacity-100" /></button>
        </div>
      )}

      {/* Drop Zone */}
      {rows.length === 0 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
          className={cn(
            "relative flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed py-16 cursor-pointer transition-all",
            dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20">
            <Upload className="w-7 h-7 text-white" />
          </div>
          <div className="text-center">
            <p className="font-display font-bold text-lg">Drop your CSV file here</p>
            <p className="text-sm text-muted-foreground mt-1">or click to browse · Only <span className="font-semibold">.csv</span> files</p>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />No file size limit</span>
            <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Auto-validates each row</span>
            <span className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Preview before import</span>
          </div>
          <input ref={fileRef} type="file" accept=".csv" className="hidden"
            onChange={(e) => handleFile(e.target.files[0])} />
        </div>
      )}

      {/* Preview Table */}
      {rows.length > 0 && (
        <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
          {/* Table header bar */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/50 gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="font-semibold text-sm">{fileName}</p>
                <p className="text-xs text-muted-foreground">{rows.length} rows detected</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 font-bold px-2.5 py-1 rounded-full">{validCount} valid</span>
              {invalidCount > 0 && <span className="text-xs bg-red-50 text-red-500 border border-red-200 font-bold px-2.5 py-1 rounded-full">{invalidCount} invalid</span>}
              <button onClick={reset} className="ml-2 p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-secondary/60 backdrop-blur-sm">
                <tr>
                  <th className="text-left px-4 py-3 font-bold text-muted-foreground uppercase tracking-wider">#</th>
                  {Object.keys(rows[0]).filter(k => !k.startsWith('_')).map(h => (
                    <th key={h} className="text-left px-4 py-3 font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                  <th className="text-left px-4 py-3 font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {rows.map((row, i) => (
                  <tr key={i} className={cn("transition-colors", row._errors.length > 0 ? "bg-red-50/40" : "hover:bg-secondary/30")}>
                    <td className="px-4 py-2.5 text-muted-foreground font-mono">{i + 1}</td>
                    {Object.entries(row).filter(([k]) => !k.startsWith('_')).map(([k, v]) => (
                      <td key={k} className="px-4 py-2.5 max-w-[160px] truncate text-foreground">{v}</td>
                    ))}
                    <td className="px-4 py-2.5"><RowStatus errors={row._errors} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Import action bar */}
          <div className="flex items-center justify-between px-5 py-4 border-t border-border/50 bg-secondary/20">
            <p className="text-sm text-muted-foreground">
              {validCount > 0 ? <><span className="font-semibold text-foreground">{validCount}</span> valid rows will be imported{invalidCount > 0 ? `, ${invalidCount} will be skipped` : ''}</> : 'No valid rows to import — check your CSV format'}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={reset}>Cancel</Button>
              <Button size="sm" className="gap-2" onClick={runImport} disabled={importing || validCount === 0}>
                {importing ? (
                  <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Importing...</>
                ) : (
                  <><Upload className="w-3.5 h-3.5" />Import {validCount} Records</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Format guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(['transactions', 'invoices'] ).map(type => (
          <div key={type} className="bg-card border border-border/60 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              {type === 'transactions' ? <Receipt className="w-4 h-4 text-indigo-500" /> : <FileText className="w-4 h-4 text-violet-500" />}
              <h3 className="font-display font-bold text-sm capitalize">{type} CSV Format</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES[type].headers.map(h => (
                <code key={h} className="text-[10px] bg-secondary px-2 py-0.5 rounded-md font-mono text-foreground">{h}</code>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">Download the template above for a ready-to-fill sample file.</p>
          </div>
        ))}
      </div>
    </div>
  );
}