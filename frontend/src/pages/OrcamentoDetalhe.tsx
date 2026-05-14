import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Orcamento, STATUS_LABELS, STATUS_COLORS, StatusOrcamento } from "@/types";
import { ArrowLeft, Printer } from "lucide-react";

const TRANSICOES: Record<StatusOrcamento, { label: string; next: StatusOrcamento }[]> = {
  em_aprovacao: [{ label: "Aprovar", next: "aprovado" }, { label: "Rejeitar", next: "rejeitado" }, { label: "Cancelar", next: "cancelado" }],
  aprovado: [{ label: "Iniciar Execução", next: "em_execucao" }, { label: "Cancelar", next: "cancelado" }],
  em_execucao: [{ label: "Marcar como Executado", next: "executado" }, { label: "Cancelar", next: "cancelado" }],
  executado: [{ label: "Confirmar Pagamento", next: "pagamento_recebido" }],
  pagamento_recebido: [], rejeitado: [], cancelado: [],
};

const BTN_COLORS: Partial<Record<StatusOrcamento, string>> = {
  aprovado: "bg-blue-600 hover:bg-blue-700 text-white",
  em_execucao: "bg-purple-600 hover:bg-purple-700 text-white",
  executado: "bg-emerald-600 hover:bg-emerald-700 text-white",
  pagamento_recebido: "bg-green-600 hover:bg-green-700 text-white",
  rejeitado: "bg-red-100 hover:bg-red-200 text-red-700",
  cancelado: "bg-slate-100 hover:bg-slate-200 text-slate-600",
};

export default function OrcamentoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const [orc, setOrc] = useState<Orcamento | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => api.get<Orcamento>(`/orcamentos/${id}`).then((r) => setOrc(r.data));
  useEffect(() => { load(); }, [id]);

  const transicionar = async (next: StatusOrcamento) => {
    let forma_pagamento: string | undefined;
    if (next === "pagamento_recebido") {
      forma_pagamento = prompt("Forma de pagamento (Dinheiro, Cartão, PIX...)") ?? undefined;
      if (!forma_pagamento) return;
    }
    if (!confirm(`Confirmar: ${STATUS_LABELS[next]}?`)) return;
    setLoading(true);
    try {
      await api.post(`/orcamentos/${id}/transicao`, { novo_status: next, forma_pagamento });
      await load();
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  if (!orc) return <div className="p-6 text-slate-400 text-sm">Carregando...</div>;

  const fmt = (v: number) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const status = orc.status as StatusOrcamento;
  const acoes = TRANSICOES[status] ?? [];

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3 print:hidden">
        <Link to="/orcamentos" className="text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold text-slate-800 flex-1">{orc.numero}</h1>
        <button onClick={handlePrint} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm border border-slate-300 px-3 py-1.5 rounded-lg">
          <Printer size={14} /> Imprimir
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[status]}`}>
            {STATUS_LABELS[status]}
          </span>
          <span className="text-xs text-slate-500">
            Criado em {new Date(orc.criado_em).toLocaleDateString("pt-BR")}
          </span>
        </div>

        {acoes.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {acoes.map(({ label, next }) => (
              <button key={next} disabled={loading} onClick={() => transicionar(next)}
                className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors disabled:opacity-50 ${BTN_COLORS[next] ?? "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <h2 className="font-semibold text-slate-700 mb-3 text-sm">Itens</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-slate-400 border-b border-slate-100">
              <th className="text-left py-1 font-medium">Descrição</th>
              <th className="text-right py-1 font-medium">Qtd</th>
              <th className="text-right py-1 font-medium">Unit.</th>
              <th className="text-right py-1 font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {orc.itens.map((item) => (
              <tr key={item.id}>
                <td className="py-2">
                  <span className={`text-xs mr-2 px-1.5 py-0.5 rounded ${item.tipo === "servico" ? "bg-blue-50 text-blue-600" : "bg-orange-50 text-orange-600"}`}>
                    {item.tipo === "servico" ? "Serv." : "Peça"}
                  </span>
                  {item.descricao}
                </td>
                <td className="text-right py-2 text-slate-500">{item.quantidade}</td>
                <td className="text-right py-2 text-slate-500">{fmt(item.valor_unitario)}</td>
                <td className="text-right py-2 font-medium">{fmt(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-slate-200 text-sm">
            <tr><td colSpan={3} className="py-1 text-slate-500 text-right pr-4">Serviços</td><td className="text-right py-1 text-slate-700">{fmt(orc.total_servicos)}</td></tr>
            <tr><td colSpan={3} className="py-1 text-slate-500 text-right pr-4">Peças</td><td className="text-right py-1 text-slate-700">{fmt(orc.total_pecas)}</td></tr>
            <tr className="font-bold"><td colSpan={3} className="py-2 text-right pr-4">Total</td><td className="text-right py-2">{fmt(orc.total)}</td></tr>
          </tfoot>
        </table>
      </div>

      {orc.historico.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm">Histórico</h2>
          <div className="space-y-2">
            {orc.historico.map((h) => (
              <div key={h.id} className="flex items-start gap-3 text-xs text-slate-600">
                <div className="mt-0.5 w-2 h-2 rounded-full bg-slate-300 flex-shrink-0" />
                <div>
                  <span>{h.status_anterior ? `${STATUS_LABELS[h.status_anterior as StatusOrcamento]} → ` : "Criado → "}
                    <strong>{STATUS_LABELS[h.novo_status as StatusOrcamento]}</strong>
                  </span>
                  {h.forma_pagamento && <span className="ml-1 text-slate-400">({h.forma_pagamento})</span>}
                  <p className="text-slate-400">{new Date(h.criado_em).toLocaleString("pt-BR")} · {h.usuario_email}</p>
                  {h.observacao && <p className="italic text-slate-400">{h.observacao}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
