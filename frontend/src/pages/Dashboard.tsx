import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Orcamento, STATUS_LABELS, STATUS_COLORS, StatusOrcamento } from "@/types";
import { Plus, Search } from "lucide-react";

const ATIVOS: StatusOrcamento[] = ["em_aprovacao", "aprovado", "em_execucao", "executado"];

export default function Dashboard() {
  const [contadores, setContadores] = useState<Record<string, number>>({});
  const [recentes, setRecentes] = useState<Orcamento[]>([]);
  const [totalMes, setTotalMes] = useState(0);
  const [totalAberto, setTotalAberto] = useState(0);
  const [busca, setBusca] = useState("");

  const load = useCallback(async () => {
    const [resRecentes, resAbertos] = await Promise.all([
      api.get<{ items: Orcamento[] }>("/orcamentos?per_page=10"),
      api.get<{ items: Orcamento[] }>("/orcamentos?per_page=200"),
    ]);

    const todos: Orcamento[] = resAbertos.data.items;
    const now = new Date();
    const mesAtual = todos.filter((o) => {
      const d = new Date(o.criado_em);
      return o.status === "pagamento_recebido" && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const abertos = todos.filter((o) => ATIVOS.includes(o.status));

    const cnt: Record<string, number> = {};
    ATIVOS.forEach((s) => { cnt[s] = todos.filter((o) => o.status === s).length; });

    setContadores(cnt);
    setRecentes(resRecentes.data.items);
    setTotalMes(mesAtual.reduce((sum, o) => sum + Number(o.total), 0));
    setTotalAberto(abertos.reduce((sum, o) => sum + Number(o.total), 0));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60_000);
    return () => clearInterval(interval);
  }, [load]);

  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <Link to="/orcamentos/novo"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> Novo Orçamento
        </Link>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar cliente ou placa..."
          className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ATIVOS.map((s) => (
          <Link key={s} to={`/orcamentos?status=${s}`}
            className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:border-blue-300 transition-colors"
          >
            <p className="text-xs text-slate-500 mb-1">{STATUS_LABELS[s]}</p>
            <p className="text-3xl font-bold text-slate-800">{contadores[s] ?? 0}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Recebido este mês</p>
          <p className="text-2xl font-bold text-green-600">{fmt(totalMes)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Em aberto</p>
          <p className="text-2xl font-bold text-blue-600">{fmt(totalAberto)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="px-4 py-3 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700 text-sm">Orçamentos Recentes</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {recentes.map((o) => (
            <Link key={o.id} to={`/orcamentos/${o.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-slate-800">{o.numero}</p>
                <p className="text-xs text-slate-500">{new Date(o.criado_em).toLocaleDateString("pt-BR")}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[o.status]}`}>
                  {STATUS_LABELS[o.status]}
                </span>
                <span className="text-sm font-semibold text-slate-700">{fmt(Number(o.total))}</span>
              </div>
            </Link>
          ))}
          {recentes.length === 0 && (
            <p className="text-center text-slate-400 text-sm py-8">Nenhum orçamento encontrado</p>
          )}
        </div>
      </div>
    </div>
  );
}
