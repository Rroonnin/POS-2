"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, AlertTriangle, RefreshCw, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DEMO_TENANTS } from "@/lib/mock-data";

export default function TenantConfigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const tenant = DEMO_TENANTS.find((t) => t.id === id) ?? DEMO_TENANTS[0];

  const [config, setConfig] = useState(JSON.stringify(tenant.config, null, 2));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const validateAndSave = async () => {
    try {
      JSON.parse(config);
      setError(null);
    } catch (e) {
      setError(`JSON tidak valid: ${(e as Error).message}`);
      return;
    }
    setSaving(true);
    await new Promise((r) => setTimeout(r, 900));
    setSaving(false);
    toast.success("Konfigurasi tenant disimpan");
  };

  const handleReset = () => {
    setConfig(JSON.stringify(tenant.config, null, 2));
    setError(null);
    toast.info("Config direset ke nilai asli");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(config);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Config disalin ke clipboard");
  };

  const handleChange = (val: string) => {
    setConfig(val);
    try {
      JSON.parse(val);
      setError(null);
    } catch (e) {
      setError(`JSON tidak valid: ${(e as Error).message}`);
    }
  };

  // Count lines
  const lineCount = config.split("\n").length;

  return (
    <div className="p-6 space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">Edit Konfigurasi JSON</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-sm text-muted-foreground">{tenant.name}</p>
            <Badge variant="outline" className="text-[10px] font-mono">{tenant.id}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={handleCopy}>
            {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Tersalin!" : "Salin"}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={handleReset}>
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </Button>
          <Button size="sm" className="gap-1.5 text-xs h-8" onClick={validateAndSave} disabled={saving || !!error}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Simpan
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm">tenant.config (JSONB)</CardTitle>
              <CardDescription className="text-xs mt-0.5">{lineCount} baris</CardDescription>
            </div>
            <Badge variant={error ? "destructive" : "secondary"} className="text-[10px]">
              {error ? "Invalid JSON" : "Valid JSON"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative flex">
            {/* Line numbers */}
            <div className="py-4 px-3 bg-muted/30 border-r border-border select-none text-right min-w-[3rem]">
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i} className="text-[11px] text-muted-foreground/50 leading-5 font-mono">
                  {i + 1}
                </div>
              ))}
            </div>
            {/* Editor */}
            <textarea
              value={config}
              onChange={(e) => handleChange(e.target.value)}
              className="flex-1 p-4 font-mono text-[12px] leading-5 bg-transparent resize-none outline-none text-foreground min-h-[600px] whitespace-pre"
              spellCheck={false}
              style={{ fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace" }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Schema reference */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Referensi Kunci Konfigurasi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              { key: "theme.*", desc: "Warna & branding" },
              { key: "business.*", desc: "Info & jam operasional" },
              { key: "pos.*", desc: "Pengaturan kasir" },
              { key: "features.*", desc: "Toggle fitur" },
              { key: "payment_methods.*", desc: "Metode pembayaran" },
              { key: "printer.*", desc: "Konfigurasi printer" },
              { key: "loyalty.*", desc: "Program poin" },
            ].map(({ key, desc }) => (
              <div key={key} className="flex flex-col gap-0.5 p-2 rounded bg-muted/40">
                <code className="text-[10px] font-mono text-primary">{key}</code>
                <span className="text-[10px] text-muted-foreground">{desc}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
