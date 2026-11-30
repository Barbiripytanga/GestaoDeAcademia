package service;

import estrutura.ListaMensalidades;
import estrutura.NoMensalidade;
import model.Aluno;
import model.Mensalidade;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Locale;

public class MensalidadeService {

    private static final double VALOR_PADRAO = 99.90;
    private static final Locale BRASIL = Locale.forLanguageTag("pt-BR");

    private ListaMensalidades mensalidades;
    private Clock relogio;
    private int proximoId;

    public MensalidadeService(Clock relogio) {
        this.mensalidades = new ListaMensalidades();
        this.relogio = relogio;
        this.proximoId = 1;
    }

    public Mensalidade gerarMensalidade(Aluno aluno) {
        return gerarMensalidade(aluno, hoje().plusMonths(1));
    }

    public Mensalidade gerarMensalidade(Aluno aluno, LocalDate vencimento) {
        return gerarMensalidade(aluno, VALOR_PADRAO, vencimento);
    }

    public Mensalidade gerarMensalidade(Aluno aluno, double valor, LocalDate vencimento) {

        if (aluno == null) {
            System.out.println("Aluno inválido.");
            return null;
        }

        if (valor <= 0 || vencimento == null) {
            System.out.println("Valor ou vencimento inválido.");
            return null;
        }

        Mensalidade mensalidade = new Mensalidade(proximoId, aluno, valor, vencimento);
        mensalidades.adicionar(mensalidade);
        proximoId++;

        System.out.println("Mensalidade " + mensalidade.getId() + " gerada para "
                + aluno.getNome() + ".");
        return mensalidade;
    }

    public ListaMensalidades listarAtrasadas() {

        LocalDate hoje = hoje();
        ListaMensalidades atrasadas = mensalidades.filtrarAtrasadas(hoje);
        atrasadas.ordenarPorVencimento();

        System.out.println("\n===== MENSALIDADES EM ATRASO =====");

        if (atrasadas.estaVazia()) {
            System.out.println("Nenhuma mensalidade em atraso.");
            return atrasadas;
        }

        NoMensalidade atual = atrasadas.getInicio();

        while (atual != null) {

            Mensalidade m = atual.getMensalidade();
            long dias = m.diasDeAtraso(hoje);

            System.out.println(m.getId() + " | " + m.getAluno().getNome()
                    + " | " + String.format(BRASIL, "R$ %.2f", m.getValor())
                    + " | " + dias + (dias == 1 ? " dia" : " dias") + " de atraso");

            atual = atual.getProximo();
        }

        return atrasadas;
    }

    public boolean registrarPagamento(int id) {

        Mensalidade mensalidade = mensalidades.buscarPorId(id);

        if (mensalidade == null) {
            System.out.println("Mensalidade não encontrada.");
            return false;
        }

        if (mensalidade.isPaga()) {
            System.out.println("Mensalidade já está paga.");
            return false;
        }

        mensalidade.setPaga(true);
        System.out.println("Pagamento registrado para " + mensalidade.getAluno().getNome() + "!");
        return true;
    }

    private LocalDate hoje() {
        return LocalDate.now(relogio);
    }
}
