import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Cliente } from "@/types";
import { Plus, Search, ChevronRight } from "lucide-react";

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "", cpf_cnpj: "", endereco: "" });
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    const res = await api.get(`/clientes?q=${q}&page=${page}`);
    setClientes(res.data.items);
    setTotal(res.data.total);
    setLoading(false);
  };

  useEffect(() => { load(); }, [q, page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    try {
      const res = await api.post("/clientes", form);
      navigate(`/clientes/${res.data.id}`);
    } catch (err: any) {
      setFormError(err.response?.data?.detail ?? "Erro ao cadastrar cliente");
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Clientes</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          <Plus size={16} /> Novo Cliente
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="Buscar por nome ou telefone..."
          className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-800">Novo Cliente</h2>
          {formError && <p className="text-sm text-red-600 bg-red-50 rounded p-2">{formError}</p>}
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              { label: "Nome*", key: "nome", type: "text", required: true },
              { label: "Telefone*", key: "telefone", type: "tel", required: true },
              { label: "E-mail", key: "email", type: "email", required: false },
              { label: "CPF/CNPJ", key: "cpf_cnpj", type: "text", required: false },
            ].map(({ label, key, type, required }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                <input type={type} required={required} value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Endereço</label>
              <input type="text" value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
              >Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        {loading ? (
          <p className="text-center text-slate-400 text-sm py-8">Carregando...</p>
        ) : clientes.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-8">Nenhum cliente encontrado</p>
        ) : (
          <div className="divide-y divide-slate-50">
            {clientes.map((c) => (
              <Link key={c.id} to={`/clientes/${c.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.nome}</p>
                  <p className="text-xs text-slate-500">{c.telefone}{c.email ? ` · ${c.email}` : ""}</p>
                </div>
                <ChevronRight size={16} className="text-slate-400" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {total > 20 && (
        <div className="flex justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="px-3 py-1 text-sm border rounded disabled:opacity-40">Anterior</button>
          <span className="px-3 py-1 text-sm text-slate-600">Pág. {page}</span>
          <button disabled={clientes.length < 20} onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 text-sm border rounded disabled:opacity-40">Próxima</button>
        </div>
      )}
    </div>
  );
}
