import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PrivateRoute } from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Clientes from "@/pages/Clientes";
import ClienteDetalhe from "@/pages/ClienteDetalhe";
import Veiculos from "@/pages/Veiculos";
import Orcamentos from "@/pages/Orcamentos";
import OrcamentoDetalhe from "@/pages/OrcamentoDetalhe";
import OrcamentoNovo from "@/pages/OrcamentoNovo";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/clientes/:id" element={<ClienteDetalhe />} />
          <Route path="/veiculos" element={<Veiculos />} />
          <Route path="/orcamentos" element={<Orcamentos />} />
          <Route path="/orcamentos/novo" element={<OrcamentoNovo />} />
          <Route path="/orcamentos/:id" element={<OrcamentoDetalhe />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
