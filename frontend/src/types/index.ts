export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  cpf_cnpj?: string;
  endereco?: string;
  criado_em: string;
}

export interface Veiculo {
  id: string;
  cliente_id: string;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  cor?: string;
  combustivel?: string;
  observacoes?: string;
  criado_em: string;
}

export interface ItemOrcamento {
  id: string;
  tipo: "servico" | "peca";
  descricao: string;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
}

export interface HistoricoStatus {
  id: string;
  status_anterior?: string;
  novo_status: string;
  usuario_email?: string;
  observacao?: string;
  forma_pagamento?: string;
  criado_em: string;
}

export type StatusOrcamento =
  | "em_aprovacao" | "aprovado" | "em_execucao"
  | "executado" | "pagamento_recebido" | "rejeitado" | "cancelado";

export interface Orcamento {
  id: string;
  numero: string;
  cliente_id: string;
  veiculo_id: string;
  status: StatusOrcamento;
  observacoes?: string;
  criado_em: string;
  atualizado_em: string;
  itens: ItemOrcamento[];
  historico: HistoricoStatus[];
  total_servicos: number;
  total_pecas: number;
  total: number;
}

export const STATUS_LABELS: Record<StatusOrcamento, string> = {
  em_aprovacao: "Em Aprovação",
  aprovado: "Aprovado",
  em_execucao: "Em Execução",
  executado: "Executado",
  pagamento_recebido: "Pagamento Recebido",
  rejeitado: "Rejeitado",
  cancelado: "Cancelado",
};

export const STATUS_COLORS: Record<StatusOrcamento, string> = {
  em_aprovacao: "bg-amber-100 text-amber-800",
  aprovado: "bg-blue-100 text-blue-800",
  em_execucao: "bg-purple-100 text-purple-800",
  executado: "bg-emerald-100 text-emerald-800",
  pagamento_recebido: "bg-green-100 text-green-800",
  rejeitado: "bg-red-100 text-red-800",
  cancelado: "bg-slate-100 text-slate-600",
};
