package estrutura;

import model.Mensalidade;

import java.time.LocalDate;

public class ListaMensalidades {

    private NoMensalidade inicio;
    private int tamanho;

    public ListaMensalidades() {
        inicio = null;
        tamanho = 0;
    }

    public void adicionar(Mensalidade mensalidade) {

        NoMensalidade novo = new NoMensalidade(mensalidade);

        if (inicio == null) {
            inicio = novo;
            tamanho++;
            return;
        }

        NoMensalidade atual = inicio;

        while (atual.getProximo() != null) {
            atual = atual.getProximo();
        }

        atual.setProximo(novo);
        tamanho++;
    }

    public Mensalidade buscarPorId(int id) {

        NoMensalidade atual = inicio;

        while (atual != null) {

            if (atual.getMensalidade().getId() == id) {
                return atual.getMensalidade();
            }

            atual = atual.getProximo();
        }

        return null;
    }

    public ListaMensalidades filtrarAtrasadas(LocalDate hoje) {

        ListaMensalidades atrasadas = new ListaMensalidades();
        NoMensalidade atual = inicio;

        while (atual != null) {

            if (atual.getMensalidade().estaAtrasada(hoje)) {
                atrasadas.adicionar(atual.getMensalidade());
            }

            atual = atual.getProximo();
        }

        return atrasadas;
    }

    public void ordenarPorVencimento() {

        NoMensalidade ordenada = null;
        NoMensalidade atual = inicio;

        while (atual != null) {

            NoMensalidade proximo = atual.getProximo();
            LocalDate vencimento = atual.getMensalidade().getVencimento();

            if (ordenada == null
                    || vencimento.isBefore(ordenada.getMensalidade().getVencimento())) {

                atual.setProximo(ordenada);
                ordenada = atual;

            } else {

                NoMensalidade anterior = ordenada;

                while (anterior.getProximo() != null
                        && !vencimento.isBefore(anterior.getProximo().getMensalidade().getVencimento())) {
                    anterior = anterior.getProximo();
                }

                atual.setProximo(anterior.getProximo());
                anterior.setProximo(atual);
            }

            atual = proximo;
        }

        inicio = ordenada;
    }

    public NoMensalidade getInicio() {
        return inicio;
    }

    public int getTamanho() {
        return tamanho;
    }

    public boolean estaVazia() {
        return inicio == null;
    }
}
