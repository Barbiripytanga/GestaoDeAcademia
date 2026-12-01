package service;

import estrutura.ListaMensalidades;
import estrutura.NoMensalidade;
import model.Aluno;
import model.Mensalidade;

import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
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

        // Aluno inativo não recebe novas mensalidades.
        if (!aluno.isAtivo()) {
            System.out.println("Aluno inativo.");
            return null;
        }

        // Um aluno só pode ter uma mensalidade por mês.
        if (existeNoMes(aluno, vencimento)) {
            System.out.println("Já existe mensalidade deste mês para " + aluno.getNome() + ".");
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

    // Diz se o aluno tem alguma mensalidade em atraso (usada no aviso da presença).
    public boolean temAtraso(Aluno aluno) {

        if (aluno == null) {
            return false;
        }

        LocalDate hoje = hoje();
        NoMensalidade atual = mensalidades.getInicio();

        while (atual != null) {

            Mensalidade m = atual.getMensalidade();

            if (m.getAluno().getCpf().equals(aluno.getCpf()) && m.estaAtrasada(hoje)) {
                return true;
            }

            atual = atual.getProximo();
        }

        return false;
    }

    // Procura, na lista, uma mensalidade do aluno no mesmo mês e ano do vencimento.
    private boolean existeNoMes(Aluno aluno, LocalDate vencimento) {

        YearMonth mes = YearMonth.from(vencimento);
        NoMensalidade atual = mensalidades.getInicio();

        while (atual != null) {

            Mensalidade m = atual.getMensalidade();

            if (m.getAluno().getCpf().equals(aluno.getCpf())
                    && YearMonth.from(m.getVencimento()).equals(mes)) {
                return true;
            }

            atual = atual.getProximo();
        }

        return false;
    }

    private LocalDate hoje() {
        return LocalDate.now(relogio);
    }
}
