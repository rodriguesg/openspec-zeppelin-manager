import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Cliente, Veiculo, Orcamento, STATUS_LABELS, STATUS_COLORS } from "@/types";
import { ArrowLeft, Trash2, Plus } from "lucide-react";

interface ClienteDetalhe extends Cliente {
  veiculos: Veiculo[];
  orcamentos: Orcamento[];
}

export default function ClienteDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cliente, setCliente] = useState<ClienteDetalhe | null>(null);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "", cpf_cnpj: "", endereco: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<ClienteDetalhe>(`/clientes/${id}`).then((r) => {
      setCliente(r.data);
      setForm({ nome: r.data.nome, telefone: r.data.telefone, email: r.data.email ?? "", cpf_cnpj: r.data.cpf_cnpj ?? "", endereco: r.data.endereco ?? "" });
    });
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put<ClienteDetalhe>(`/clientes/${id}`, form);
      setCliente(res.data);
      setEditando(false);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Erro ao salvar");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Deseja remover este cliente?")) return;
    try {
      await api.delete(`/clientes/${id}`);
      navigate("/clientes");
    } catch (err: any) {
      alert(err.response?.data?.detail ?? "Não foi possível remover");
    }
  };

  if (!cliente) return <div className="p-6 text-slate-400 text-sm">Carregando...</div>;

  const fmt = (v: number) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link to="/clientes" className="text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold text-slate-800 flex-1">{cliente.nome}</h1>
        <button onClick={handleDelete} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={16} /></button>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-5">
        {!editando ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-600"><span className="font-medium">Telefone:</span> {cliente.telefone}</p>
            {cliente.email && <p className="text-sm text-slate-600"><span className="font-medium">E-mail:</span> {cliente.email}</p>}
            {cliente.cpf_cnpj && <p className="text-sm text-slate-600"><span className="font-medium">CPF/CNPJ:</span> {cliente.cpf_cnpj}</p>}
            {cliente.endereco && <p className="text-sm text-slate-600"><span className="font-medium">Endereço:</span> {cliente.endereco}</p>}
            <button onClick={() => setEditando(true)} className="mt-2 text-sm text-blue-600 hover:underline">Editar</button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            {error && <p className="text-sm text-red-600">{error}</p>}
            {[
              { label: "Nome", key: "nome" }, { label: "Telefone", key: "telefone" },
              { label: "E-mail", key: "email" }, { label: "CPF/CNPJ", key: "cpf_cnpj" }, { label: "Endereço", key: "endereco" },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                <input value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditando(false)} className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Salvar</button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-100">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-700 text-sm">Veículos</h2>
          <Link to={`/veiculos?novo=1&cliente_id=${id}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
            <Plus size={12} /> Adicionar
          </Link>
        </div>
        {cliente.veiculos.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Nenhum veículo cadastrado</p>
        ) : (
          <div className="divide-y divide-slate-50">
            {cliente.veiculos.map((v) => (
              <div key={v.id} className="px-4 py-3">
                <p className="text-sm font-medium text-slate-800">{v.placa} — {v.marca} {v.modelo} ({v.ano})</p>
                {v.cor && <p className="text-xs text-slate-500">{v.cor}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-100">
        <div className="px-4 py-3 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700 text-sm">Histórico de Orçamentos</h2>
        </div>
        {cliente.orcamentos.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Nenhum orçamento</p>
        ) : (
          <div className="divide-y divide-slate-50">
            {cliente.orcamentos.map((o) => (
              <Link key={o.id} to={`/orcamentos/${o.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{o.numero}</p>
                  <p className="text-xs text-slate-500">{new Date(o.criado_em).toLocaleDateString("pt-BR")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                  <span className="text-sm font-semibold">{fmt(Number(o.total))}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
