import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileSpreadsheet, ArrowRight, Check, AlertTriangle, X } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { supabase } from '@/lib/supabase';
import { parseCSV, sanitizeValue, parseAmount, parseDate, type ParsedCSV } from '@/lib/csv-parser';
import { ACCOUNT_TYPE_LABELS } from '@/lib/constants';

type Step = 'upload' | 'mapping' | 'preview' | 'done';
type MappingField = 'date' | 'description' | 'amount' | 'skip';

const FIELD_LABELS: Record<MappingField, string> = {
  date: 'Fecha',
  description: 'Descripcion',
  amount: 'Monto',
  skip: 'Ignorar',
};

export default function ImportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { accounts } = useAccounts();
  const { categories } = useCategories();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>('upload');
  const [parsed, setParsed] = useState<ParsedCSV | null>(null);
  const [mappings, setMappings] = useState<MappingField[]>([]);
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [importing, setImporting] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast('Solo se aceptan archivos CSV', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('El archivo es demasiado grande (max 5MB)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = parseCSV(text);
      if (result.headers.length < 2 || result.rows.length === 0) {
        toast('El archivo CSV no tiene el formato esperado', 'error');
        return;
      }
      setParsed(result);
      setMappings(result.headers.map(h => autoDetectMapping(h)));
      setStep('mapping');
    };
    reader.readAsText(file);
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleImport = async () => {
    if (!user || !parsed || !accountId || !categoryId) return;

    const dateIdx = mappings.indexOf('date');
    const descIdx = mappings.indexOf('description');
    const amountIdx = mappings.indexOf('amount');

    if (dateIdx === -1 || amountIdx === -1) {
      toast('Debes mapear al menos Fecha y Monto', 'error');
      return;
    }

    setImporting(true);
    const rows = [];
    const errors: number[] = [];

    for (let i = 0; i < parsed.rows.length; i++) {
      const row = parsed.rows[i];
      const dateVal = parseDate(sanitizeValue(row[dateIdx] || ''));
      const amountVal = parseAmount(sanitizeValue(row[amountIdx] || ''));
      const descVal = descIdx !== -1 ? sanitizeValue(row[descIdx] || '') : '';

      if (!dateVal || amountVal === null) {
        errors.push(i + 1);
        continue;
      }

      rows.push({
        user_id: user.id,
        account_id: accountId,
        category_id: categoryId,
        amount: amountVal,
        description: descVal,
        transaction_date: dateVal,
      });
    }

    if (rows.length === 0) {
      toast('No se pudieron procesar las filas. Verifica el formato.', 'error');
      setImporting(false);
      return;
    }

    const batchSize = 50;
    let imported = 0;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const { error } = await supabase.from('transactions').insert(batch);
      if (error) {
        toast(`Error en lote ${Math.floor(i / batchSize) + 1}: ${error.message}`, 'error');
        break;
      }
      imported += batch.length;
    }

    setImportedCount(imported);
    if (errors.length > 0) {
      toast(`${imported} transacciones importadas. ${errors.length} filas con errores fueron omitidas.`, 'info');
    } else {
      toast(`${imported} transacciones importadas correctamente`, 'success');
    }
    setStep('done');
    setImporting(false);
  };

  const reset = () => {
    setParsed(null);
    setMappings([]);
    setAccountId('');
    setCategoryId('');
    setImportedCount(0);
    setStep('upload');
  };

  const validMappingCount = mappings.filter(m => m !== 'skip').length;
  const hasDate = mappings.includes('date');
  const hasAmount = mappings.includes('amount');

  return (
    <div className="max-w-4xl mx-auto">
      <Header title="Importar CSV" />

      <div className="flex items-center gap-3 mb-6">
        {(['upload', 'mapping', 'preview', 'done'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              step === s ? 'bg-brand-500 text-white' :
              (['upload', 'mapping', 'preview', 'done'].indexOf(step) > i) ? 'bg-emerald-500 text-white' :
              'bg-white/5 text-surface-500'
            }`}>
              {(['upload', 'mapping', 'preview', 'done'].indexOf(step) > i) ? <Check size={14} /> : i + 1}
            </div>
            {i < 3 && <div className="w-8 h-0.5 bg-white/5" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div
              onDragOver={e => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`card border-2 border-dashed p-16 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-white/10 hover:border-brand-500'
              }`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
                dragActive ? 'bg-brand-500/10' : 'bg-white/5'
              }`}>
                <Upload size={28} className={dragActive ? 'text-brand-500' : 'text-surface-400'} />
              </div>
              <p className="text-lg font-semibold text-white mb-1">
                Arrastra tu archivo CSV aqui
              </p>
              <p className="text-sm text-slate-400 mb-4">
                o haz clic para seleccionar un archivo
              </p>
              <p className="text-xs text-surface-400">
                Formatos: CSV (separado por comas, punto y coma o tabulaciones) - Max 5MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
                className="hidden"
              />
            </div>
          </motion.div>
        )}

        {step === 'mapping' && parsed && (
          <motion.div
            key="mapping"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <FileSpreadsheet size={20} className="text-brand-500" />
                <h3 className="text-lg font-semibold text-white">Mapeo de Columnas</h3>
              </div>
              <p className="text-sm text-slate-400 mb-6">
                {parsed.rows.length} filas detectadas. Asigna cada columna del CSV a un campo.
              </p>

              <div className="space-y-3">
                {parsed.headers.map((header, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.03]">
                    <span className="text-sm font-medium text-slate-300 min-w-[140px] truncate">
                      {header}
                    </span>
                    <ArrowRight size={16} className="text-surface-400 shrink-0" />
                    <select
                      value={mappings[i]}
                      onChange={e => {
                        const newMappings = [...mappings];
                        newMappings[i] = e.target.value as MappingField;
                        setMappings(newMappings);
                      }}
                      className="input-base flex-1"
                    >
                      {Object.entries(FIELD_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                    <span className="text-xs text-surface-400 min-w-[120px] truncate">
                      ej: {parsed.rows[0]?.[i] || '---'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-base font-semibold text-white mb-4">Asignar cuenta y categoria</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Cuenta destino</label>
                  <select value={accountId} onChange={e => setAccountId(e.target.value)} className="input-base">
                    <option value="">Seleccionar</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({ACCOUNT_TYPE_LABELS[a.type]})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Categoria por defecto</label>
                  <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="input-base">
                    <option value="">Seleccionar</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={reset} className="btn-secondary">Cancelar</button>
              <button
                onClick={() => setStep('preview')}
                disabled={!hasDate || !hasAmount || !accountId || !categoryId}
                className="btn-primary flex-1"
              >
                Vista previa ({parsed.rows.length} filas)
              </button>
            </div>

            {(!hasDate || !hasAmount) && validMappingCount > 0 && (
              <div className="flex items-center gap-2 text-amber-400 text-sm">
                <AlertTriangle size={16} />
                <span>Necesitas mapear al menos las columnas de Fecha y Monto</span>
              </div>
            )}
          </motion.div>
        )}

        {step === 'preview' && parsed && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5">
                <h3 className="text-lg font-semibold text-white">Vista Previa</h3>
                <p className="text-sm text-surface-500">Primeras 10 filas del archivo</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/[0.03]">
                      {mappings.map((m, i) => m !== 'skip' && (
                        <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                          {FIELD_LABELS[m]}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {parsed.rows.slice(0, 10).map((row, ri) => {
                      const dateIdx = mappings.indexOf('date');
                      const amountIdx = mappings.indexOf('amount');
                      const dateOk = dateIdx !== -1 && parseDate(row[dateIdx] || '');
                      const amountOk = amountIdx !== -1 && parseAmount(row[amountIdx] || '') !== null;
                      const valid = dateOk && amountOk;

                      return (
                        <tr key={ri} className={valid ? '' : 'bg-danger-500/5'}>
                          {mappings.map((m, ci) => m !== 'skip' && (
                            <td key={ci} className="px-4 py-3 text-slate-300">{row[ci]}</td>
                          ))}
                          <td className="px-4 py-3">
                            {valid ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-medium">
                                <Check size={14} /> OK
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-danger-400 text-xs font-medium">
                                <X size={14} /> Error
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep('mapping')} className="btn-secondary">Atras</button>
              <button onClick={handleImport} disabled={importing} className="btn-primary flex-1">
                {importing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Importando...
                  </div>
                ) : `Importar ${parsed.rows.length} transacciones`}
              </button>
            </div>
          </motion.div>
        )}

        {step === 'done' && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-12 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <Check size={32} className="text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Importacion completada</h3>
            <p className="text-slate-400 mb-6">
              Se importaron {importedCount} transacciones correctamente.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={reset} className="btn-secondary">Importar otro archivo</button>
              <a href="/transactions" className="btn-primary">Ver transacciones</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function autoDetectMapping(header: string): MappingField {
  const h = header.toLowerCase();
  if (h.includes('fecha') || h.includes('date') || h.includes('dia')) return 'date';
  if (h.includes('desc') || h.includes('concepto') || h.includes('detalle') || h.includes('nota')) return 'description';
  if (h.includes('monto') || h.includes('amount') || h.includes('valor') || h.includes('importe') || h.includes('total')) return 'amount';
  return 'skip';
}
