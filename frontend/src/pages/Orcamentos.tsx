import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Orcamento, STATUS_LABELS, STATUS_COLORS, StatusOrcamento } from "@/types";
import { Plus } from "lucide-react";

const TODOS_STATUS = Object.keys(STATUS_LABELS) as StatusOrcamento[];

export default function Orcamentos() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const statusFiltro = searchParams.get("status") ?? "";

  const load = async () => {
    const params = new URLSearchParams({ page: String(page), per_page: "20" });
    if (statusFiltro) params.set("status", statusFiltro);
    const res = await api.get<{ items: Orcamento[]; total: number }>(`/orcamentos?${params}`);
    setOrcamentos(res.data.items);
    setTotal(res.data.total);
  };

  useEffect(() => { setPage(1); }, [statusFiltro]);
  useEffect(() => { load(); }, [statusFiltro, page]);

  const fmt = (v: number) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Orçamentos</h1>
        <Link to="/orcamentos/novo" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          <Plus size={16} /> Novo Orçamento
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSearchParams({})}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${!statusFiltro ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
        >
          Todos
        </button>
        {TODOS_STATUS.map((s) => (
          <button key={s}
            onClick={() => setSearchParams({ status: s })}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${statusFiltro === s ? STATUS_COLORS[s] + " ring-1 ring-current" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        {orcamentos.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-8">Nenhum orçamento encontrado</p>
        ) : (
          <div className="divide-y divide-slate-50">
            {orcamentos.map((o) => (
              <Link key={o.id} to={`/orcamentos/${o.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{o.numero}</p>
                  <p className="text-xs text-slate-500">{new Date(o.criado_em).toLocaleDateString("pt-BR")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                  <span className="text-sm font-semibold text-slate-700">{fmt(o.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {total > 20 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 text-sm border rounded disabled:opacity-40">Anterior</button>
          <span className="px-3 py-1 text-sm text-slate-600">Pág. {page} · {total} total</span>
          <button disabled={orcamentos.length < 20} onClick={() => setPage(p => p + 1)} className="px-3 py-1 text-sm border rounded disabled:opacity-40">Próxima</button>
        </div>
      )}
    </div>
  );
}
