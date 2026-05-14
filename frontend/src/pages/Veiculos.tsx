import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Veiculo, Cliente } from "@/types";
import { Search } from "lucide-react";

export default function Veiculos() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [placa, setPlaca] = useState("");
  const [resultado, setResultado] = useState<Veiculo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showForm, setShowForm] = useState(searchParams.get("novo") === "1");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [form, setForm] = useState({
    cliente_id: searchParams.get("cliente_id") ?? "",
    placa: "", marca: "", modelo: "", ano: new Date().getFullYear(), cor: "", combustivel: "", observacoes: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ items: Cliente[] }>("/clientes?per_page=200")
      .then((r) => setClientes(r.data.items))
      .catch(() => setError("Erro ao carregar clientes"));
  }, []);

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    setResultado(null);
    setNotFound(false);
    try {
      const res = await api.get<Veiculo[]>(`/veiculos?placa=${placa}`);
      setResultado(res.data[0]);
    } catch {
      setNotFound(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post<Veiculo>("/veiculos", { ...form, ano: Number(form.ano) });
      navigate(`/clientes/${res.data.cliente_id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Erro ao cadastrar veículo");
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Veículos</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          {showForm ? "Fechar" : "Cadastrar Veículo"}
        </button>
      </div>

      <form onSubmit={buscar} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={placa} onChange={(e) => setPlaca(e.target.value)} placeholder="Buscar por placa (ex: ABC1234)"
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Buscar</button>
      </form>

      {resultado && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <p className="font-semibold text-slate-800">{resultado.placa} — {resultado.marca} {resultado.modelo} ({resultado.ano})</p>
          {resultado.cor && <p className="text-sm text-slate-600">Cor: {resultado.cor}</p>}
          {resultado.combustivel && <p className="text-sm text-slate-600">Combustível: {resultado.combustivel}</p>}
        </div>
      )}
      {notFound && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Veículo não encontrado. <button onClick={() => setShowForm(true)} className="underline">Cadastrar agora</button>
        </div>
      )}

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-slate-800">Novo Veículo</h2>
          {error && <p className="text-sm text-red-600 bg-red-50 rounded p-2">{error}</p>}
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Cliente*</label>
              <select required value={form.cliente_id} onChange={(e) => setForm({ ...form, cliente_id: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            {[
              { label: "Placa*", key: "placa", required: true }, { label: "Marca*", key: "marca", required: true },
              { label: "Modelo*", key: "modelo", required: true }, { label: "Ano*", key: "ano", required: true },
              { label: "Cor", key: "cor", required: false }, { label: "Combustível", key: "combustivel", required: false },
            ].map(({ label, key, required }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                <input type={key === "ano" ? "number" : "text"} required={required} value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-slate-300 rounded-lg">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
