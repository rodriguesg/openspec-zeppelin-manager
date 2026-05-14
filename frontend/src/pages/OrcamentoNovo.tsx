import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Cliente, Veiculo } from "@/types";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

interface Item { tipo: "servico" | "peca"; descricao: string; quantidade: number; valor_unitario: number; }

export default function OrcamentoNovo() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [clienteId, setClienteId] = useState("");
  const [veiculoId, setVeiculoId] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [itens, setItens] = useState<Item[]>([{ tipo: "servico", descricao: "", quantidade: 1, valor_unitario: 0 }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get<{ items: Cliente[] }>("/clientes?per_page=200")
      .then((r) => setClientes(r.data.items))
      .catch(() => setError("Erro ao carregar clientes"));
  }, []);

  useEffect(() => {
    if (!clienteId) { setVeiculos([]); setVeiculoId(""); return; }
    api.get<Veiculo[]>(`/veiculos/cliente/${clienteId}`).then((r) => setVeiculos(r.data));
  }, [clienteId]);

  const addItem = () => setItens([...itens, { tipo: "servico", descricao: "", quantidade: 1, valor_unitario: 0 }]);
  const removeItem = (i: number) => setItens(itens.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: keyof Item, value: any) => {
    const next = [...itens];
    next[i] = { ...next[i], [field]: value };
    setItens(next);
  };

  const totalServicos = itens.filter(i => i.tipo === "servico").reduce((s, i) => s + i.quantidade * i.valor_unitario, 0);
  const totalPecas = itens.filter(i => i.tipo === "peca").reduce((s, i) => s + i.quantidade * i.valor_unitario, 0);
  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itens.length === 0) { setError("Adicione pelo menos um item"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/orcamentos", { cliente_id: clienteId, veiculo_id: veiculoId, observacoes, itens });
      navigate(`/orcamentos/${res.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Erro ao criar orçamento");
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link to="/orcamentos" className="text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold text-slate-800">Novo Orçamento</h1>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded p-3">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-100 p-5 space-y-4">
          <h2 className="font-semibold text-slate-700">Cliente e Veículo</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Cliente*</label>
              <select required value={clienteId} onChange={(e) => setClienteId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Veículo*</label>
              <select required value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)} disabled={!clienteId}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
              >
                <option value="">Selecione...</option>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Observações</label>
            <textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} rows={2}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-700">Itens</h2>
            <button type="button" onClick={addItem} className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
              <Plus size={14} /> Adicionar
            </button>
          </div>
          {itens.map((item, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Tipo</label>
                <select value={item.tipo} onChange={(e) => updateItem(i, "tipo", e.target.value as any)}
                  className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="servico">Serviço</option>
                  <option value="peca">Peça</option>
                </select>
              </div>
              <div className="col-span-4">
                <label className="block text-xs text-slate-500 mb-1">Descrição</label>
                <input required value={item.descricao} onChange={(e) => updateItem(i, "descricao", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Qtd</label>
                <input type="number" min="0.01" step="0.01" required value={item.quantidade}
                  onChange={(e) => updateItem(i, "quantidade", Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-3">
                <label className="block text-xs text-slate-500 mb-1">Valor unit.</label>
                <input type="number" min="0" step="0.01" required value={item.valor_unitario}
                  onChange={(e) => updateItem(i, "valor_unitario", Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-1 flex justify-end">
                <button type="button" onClick={() => removeItem(i)} disabled={itens.length === 1}
                  className="text-red-400 hover:text-red-600 disabled:opacity-30 p-1"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          <div className="border-t border-slate-100 pt-3 space-y-1 text-sm text-right">
            <p className="text-slate-500">Serviços: <span className="font-medium text-slate-700">{fmt(totalServicos)}</span></p>
            <p className="text-slate-500">Peças: <span className="font-medium text-slate-700">{fmt(totalPecas)}</span></p>
            <p className="font-semibold text-slate-800">Total: {fmt(totalServicos + totalPecas)}</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Link to="/orcamentos" className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">Cancelar</Link>
          <button type="submit" disabled={loading} className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? "Criando..." : "Criar Orçamento"}
          </button>
        </div>
      </form>
    </div>
  );
}
